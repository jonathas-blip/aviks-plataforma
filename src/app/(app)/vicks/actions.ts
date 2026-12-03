"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getSessionContext } from "@/lib/auth";
import { withUser } from "@/lib/db";
import { readCareReport, readPet, readPotionsToday, savePet } from "@/lib/data/pet";
import type { Tx } from "@/lib/db";
import { AUTO_SLEEP_AT, BAR_INFO, CURED_HEALTH, GAME_COINS_DAILY, gameCoins, DUEL_POINTS, MEMORY_PAIRS, ODD_MAX, PLAY_ENERGY, TAP_MAX, apply, consumableBySlug, duelReward, hurtChance, memoryReward, oddReward, tapReward, type PetState } from "@/lib/gamificacao/pet";

/** `earned`: Vicoins ganhos nesta ação (prêmio do jogo, dentro do limite do dia). */
export type PetResult = { ok: boolean; message: string; pet?: PetState; earned?: number; happy?: boolean };


/** Motivo para não brincar agora (ou null). */
function cannotPlay(pet: PetState): string | null {
  if (pet.sleeping) return "O Vicks está dormindo.";
  if (pet.sick) return "O Vicks está doente. Dê o remédio da farmácia antes de brincar.";
  if (pet.hurt) return "O Vicks está machucado. Um curativo da farmácia e ele volta a brincar.";
  if (pet.energia < PLAY_ENERGY) return "O Vicks está sem energia para brincar. Deixe ele dormir um pouco.";
  return null;
}

/**
 * Conta a partida para as conquistas e paga os Vicoins do resultado, sem passar de GAME_COINS_DAILY no dia
 * (somados na linha do dia em vicks_play_rewards, que já entra no saldo). Devolve o que foi pago agora.
 */
async function countPlay(tx: Tx, userId: string, coins: number): Promise<{ paid: number; won: number }> {
  await tx`update public.vicks_state set play_count = play_count + 1 where user_id = ${userId}`;
  const day = tx`(now() at time zone 'America/Sao_Paulo')::date`;
  const [row] = await tx<{ coins: number }[]>`select coins from public.vicks_play_rewards where user_id = ${userId} and day = ${day} for update`;
  const before = row?.coins ?? 0;
  const paid = Math.max(0, Math.min(coins, GAME_COINS_DAILY - before));
  if (paid > 0)
    await tx`insert into public.vicks_play_rewards (user_id, day, coins) values (${userId}, ${day}, ${paid})
      on conflict (user_id, day) do update set coins = vicks_play_rewards.coins + excluded.coins`;
  return { paid, won: coins };
}

/** Acrescenta à mensagem o prêmio da partida (ou o aviso de que o limite do dia já foi atingido). */
const withCoins = (message: string, r: { paid: number; won: number }) =>
  r.paid
    ? `${message} 🪙 +${r.paid} ${r.paid === 1 ? "Vicoin" : "Vicoins"} pelo resultado!`
    : r.won
      ? `${message} (Você já ganhou os ${GAME_COINS_DAILY} Vicoins de jogos de hoje. Amanhã tem mais!)`
      : message;

/** Resgata o prêmio do cuidado da semana passada (nota calculada no servidor; uma vez por semana). */
export async function claimCareReward(): Promise<{ ok: boolean; message: string }> {
  const ctx = await getSessionContext();
  const r = await withUser(ctx.userId, async (tx) => {
    const report = await readCareReport(tx, ctx.userId);
    if (!report) return { ok: false, message: "O prêmio desta semana já foi resgatado." };
    await tx`insert into public.vicks_care_rewards (user_id, week_start, score, coins)
      values (${ctx.userId}, ${report.weekStart}, ${report.score}, ${report.coins}) on conflict do nothing`;
    return { ok: true, message: report.coins ? `+${report.coins} Vicoins na sua conta!` : "Semana registrada. Bora cuidar melhor nesta!" };
  });
  refresh();
  return r;
}

/** Brincou até cansar (energia abaixo de AUTO_SLEEP_AT): vai dormir sozinho logo depois da partida. */
function tired(next: PetState, message: string): string {
  if (next.sleeping || next.energia >= AUTO_SLEEP_AT) return message;
  next.sleeping = true;
  return `${message} Cansou de tanto brincar e foi tirar um cochilo. 😴`;
}

/** Depois de brincar: a energia de antes decide o risco de se machucar (azar). */
function maybeHurt(next: PetState, energiaAntes: number, message: string): string {
  if (Math.random() >= hurtChance(energiaAntes)) return message;
  next.hurt = true;
  return `${message} Mas… ai! O Vicks se machucou brincando. 🤕 Passa na farmácia para um curativo.`;
}

const refresh = () => {
  for (const p of ["/vicks", "/dashboard", "/loja", "/estrelas", "/conquistas"]) revalidatePath(p);
};

/** Dar comida (mercado) ou remédio (farmácia): custa Vicoins e mexe nas barras. */
export async function giveItem(slug: string): Promise<PetResult> {
  const ctx = await getSessionContext();
  const item = consumableBySlug(z.string().max(40).parse(slug));
  if (!item) return { ok: false, message: "Item não encontrado." };
  const r = await withUser(ctx.userId, async (tx) => {
    const pet = await readPet(tx, ctx.userId);
    if (pet.sleeping) return { ok: false, message: "Shhh… o Vicks está dormindo. Acorde ele primeiro." };
    if (item.tipo === "mercado" && pet.fome >= 98) return { ok: false, message: "O Vicks está de barriga cheia!" };
    if (item.cura === "machucado" && !pet.hurt) return { ok: false, message: "O Vicks não está machucado. O curativo é só para quando ele se machucar." };
    if (item.cura === "doente" && !pet.sick) return { ok: false, message: "O Vicks não está doente. O remédio é só para quando ele ficar dodói." };
    if (item.tipo === "pocao") {
      if ((await readPotionsToday(tx, ctx.userId)).includes(item.slug)) return { ok: false, message: `${item.nome} só uma vez por dia. Amanhã tem mais!` };
      if (item.trata && pet[item.trata] >= 90 && !(item.trata === "saude" && pet.sick))
        return { ok: false, message: `A ${BAR_INFO[item.trata].label.toLowerCase()} do Vicks já está cheia. Guarde a poção para quando ele precisar.` };
    }
    const [b] = await tx<{ balance: number }[]>`select balance from public.star_balance()`;
    if (b.balance < item.preco) return { ok: false, message: `Faltam ${item.preco - b.balance} Vicoins para ${item.nome.toLowerCase()}.` };
    await tx`insert into public.vicks_uses (user_id, item_slug, price) values (${ctx.userId}, ${item.slug}, ${item.preco})`;
    const next: PetState = { ...pet, ...apply(pet, item.efeito) };
    if (item.cura === "machucado") next.hurt = false;
    if (item.cura === "doente" || item.slug === "pocao-vida") {
      next.sick = false;
      next.saude = Math.max(next.saude, CURED_HEALTH);
    }
    await savePet(tx, ctx.userId, next);
    const message =
      item.cura === "machucado"
        ? "🩹 Pronto, sarou! Obrigado pelo curativo."
        : item.cura === "doente"
          ? "🧴 Que alívio! O remédio me curou. Agora é cuidar direitinho para não ficar doente de novo."
          : item.tipo === "pocao"
            ? `${item.emoji} Glup, glup! ${item.nome} tomada. Que diferença!`
            : `${item.emoji} Nham! Obrigado pelo ${item.nome.toLowerCase()}!`;
    return { ok: true, message, pet: next };
  });
  refresh();
  return r;
}

/** Colocar para dormir ou acordar. */
/**
 * Pôr para dormir (`sleep = true`) ou acordar (`false`). Recebe o que a pessoa quer, e não "inverter": o Vicks pode
 * ter dormido sozinho desde que a tela abriu, e inverter acordaria quem ela queria pôr para dormir.
 */
export async function toggleSleep(sleep: boolean): Promise<PetResult> {
  const want = z.boolean().parse(sleep);
  const ctx = await getSessionContext();
  const r = await withUser(ctx.userId, async (tx) => {
    const pet = await readPet(tx, ctx.userId);
    const next = { ...pet, sleeping: want };
    await savePet(tx, ctx.userId, next);
    return { ok: true, message: next.sleeping ? "Boa noite, Vicks! 😴" : "Bom dia! O Vicks acordou. ☀️", pet: next };
  });
  refresh();
  return r;
}

/** Fim do Toque rápido: o placar vira alegria; se for o melhor da pessoa, vira recorde (e entra no ranking). */
export async function finishTap(score: number, seconds = 0): Promise<PetResult> {
  const ctx = await getSessionContext();
  const sc = z.number().int().min(0).max(TAP_MAX).parse(score);
  const sec = z.number().int().min(0).max(3600).parse(Math.round(seconds));
  const r = await withUser(ctx.userId, async (tx) => {
    const pet = await readPet(tx, ctx.userId);
    const no = cannotPlay(pet);
    if (no) return { ok: false, message: no };
    const next: PetState = { ...pet, ...apply(pet, tapReward(sc)) };
    const [prev] = await tx<{ best_score: number }[]>`select best_score from public.vicks_tap_records where user_id = ${ctx.userId}`;
    await tx`insert into public.vicks_tap_records (user_id, best_score, best_seconds, games) values (${ctx.userId}, ${sc}, ${sec}, 1)
      on conflict (user_id) do update set
        best_seconds = case when excluded.best_score > vicks_tap_records.best_score then excluded.best_seconds else vicks_tap_records.best_seconds end,
        best_score = greatest(vicks_tap_records.best_score, excluded.best_score),
        games = vicks_tap_records.games + 1, updated_at = now()`;
    const record = sc > 0 && sc > (prev?.best_score ?? 0);
    const base = sc >= 40 ? `${sc} pontos, que dedos rápidos! O Vicks ficou de boca aberta.` : `${sc} ${sc === 1 ? "ponto" : "pontos"}! O Vicks se divertiu.`;
    const message = tired(next, maybeHurt(next, pet.energia, record ? `🏆 Novo recorde: ${sc}! ${base}` : base));
    await savePet(tx, ctx.userId, next);
    const pay = await countPlay(tx, ctx.userId, gameCoins.toque(sc));
    return { ok: true, message: withCoins(message, pay), pet: next, earned: pay.paid, happy: sc >= 15 };
  });
  refresh();
  return r;
}

/** Resultado de uma partida dos jogos calmos: vira alegria, gasta energia e conta como brincadeira do dia. */
async function finishCalm(delta: Partial<Record<"fome" | "energia" | "alegria" | "saude", number>>, text: string, happy: boolean, coins: number): Promise<PetResult> {
  const ctx = await getSessionContext();
  const r = await withUser(ctx.userId, async (tx) => {
    const pet = await readPet(tx, ctx.userId);
    const no = cannotPlay(pet);
    if (no) return { ok: false, message: no };
    const next: PetState = { ...pet, ...apply(pet, delta) };
    const message = tired(next, maybeHurt(next, pet.energia, text));
    await savePet(tx, ctx.userId, next);
    const pay = await countPlay(tx, ctx.userId, coins);
    return { ok: true, message: withCoins(message, pay), pet: next, earned: pay.paid, happy };
  });
  refresh();
  return r;
}

/**
 * Fim do jogo da memória (6 pares): menos jogadas = mais alegria (e Vicoins); o tempo vira recorde de velocidade
 * (menor tempo; no empate, menos jogadas) e entra no ranking.
 */
export async function finishMemory(moves: number, seconds = 0): Promise<PetResult> {
  const m = z.number().int().min(MEMORY_PAIRS).max(200).parse(moves);
  const sec = z.number().int().min(0).max(3600).parse(Math.round(seconds));
  const ctx = await getSessionContext();
  const r = await withUser(ctx.userId, async (tx) => {
    const pet = await readPet(tx, ctx.userId);
    const no = cannotPlay(pet);
    if (no) return { ok: false, message: no };
    const next: PetState = { ...pet, ...apply(pet, memoryReward(m)) };
    let record = false;
    if (sec >= 1) {
      const [prev] = await tx<{ best_seconds: number; best_moves: number }[]>`select best_seconds, best_moves from public.vicks_memory_records where user_id = ${ctx.userId}`;
      record = !prev || sec < prev.best_seconds || (sec === prev.best_seconds && m < prev.best_moves);
      await tx`insert into public.vicks_memory_records (user_id, best_seconds, best_moves, games) values (${ctx.userId}, ${sec}, ${m}, 1)
        on conflict (user_id) do update set
          best_seconds = case when ${record} then excluded.best_seconds else vicks_memory_records.best_seconds end,
          best_moves = case when ${record} then excluded.best_moves else vicks_memory_records.best_moves end,
          games = vicks_memory_records.games + 1, updated_at = now()`;
    }
    const base = m <= MEMORY_PAIRS + 2 ? `Memória de elefante! ${m} jogadas em ${sec}s.` : `Achou os ${MEMORY_PAIRS} pares em ${sec}s (${m} jogadas)! O Vicks adorou.`;
    const message = tired(next, maybeHurt(next, pet.energia, record ? `🏆 Novo recorde de velocidade: ${sec}s! ${base}` : base));
    await savePet(tx, ctx.userId, next);
    const pay = await countPlay(tx, ctx.userId, gameCoins.memoria(m));
    return { ok: true, message: withCoins(message, pay), pet: next, earned: pay.paid, happy: m <= MEMORY_PAIRS + 6 };
  });
  refresh();
  return r;
}

/** Fim do Duelo com o Vicks (primeiro a DUEL_POINTS): cada ponto seu vira alegria, e vencer vale um bônus. */
export async function finishDuel(me: number, vicks: number): Promise<PetResult> {
  const m = z.number().int().min(0).max(DUEL_POINTS).parse(me);
  const v = z.number().int().min(0).max(DUEL_POINTS).parse(vicks);
  const won = m === DUEL_POINTS && v < DUEL_POINTS;
  const text = won ? `Você venceu o Vicks por ${m} a ${v}! Ele já quer a revanche.` : `O Vicks venceu por ${v} a ${m}. Ele está todo orgulhoso!`;
  return finishCalm(duelReward(m, won), text, true, gameCoins.duelo(m, v));
}

/** Fim do "Ache o diferente": a rodada alcançada vira alegria e, se for a melhor da pessoa, recorde e ranking. */
export async function finishOdd(level: number, seconds = 0): Promise<PetResult> {
  const lv = z.number().int().min(0).max(ODD_MAX).parse(level);
  const sec = z.number().int().min(0).max(3600).parse(Math.round(seconds));
  const ctx = await getSessionContext();
  const r = await withUser(ctx.userId, async (tx) => {
    const pet = await readPet(tx, ctx.userId);
    const no = cannotPlay(pet);
    if (no) return { ok: false, message: no };
    const next: PetState = { ...pet, ...apply(pet, oddReward(lv)) };
    const [prev] = await tx<{ best_level: number; best_seconds: number }[]>`select best_level, best_seconds from public.vicks_odd_records where user_id = ${ctx.userId}`;
    // Melhor = rodada mais alta; na mesma rodada, o menor tempo.
    const better = !prev || lv > prev.best_level || (lv === prev.best_level && lv > 0 && sec < prev.best_seconds);
    await tx`insert into public.vicks_odd_records (user_id, best_level, best_seconds, games) values (${ctx.userId}, ${lv}, ${sec}, 1)
      on conflict (user_id) do update set
        best_level = case when ${better} then excluded.best_level else vicks_odd_records.best_level end,
        best_seconds = case when ${better} then excluded.best_seconds else vicks_odd_records.best_seconds end,
        games = vicks_odd_records.games + 1, updated_at = now()`;
    const base = lv >= 10 ? `Rodada ${lv}! Olho de águia, o Vicks está impressionado.` : `Chegou à rodada ${lv}. O Vicks se divertiu!`;
    const message = tired(next, maybeHurt(next, pet.energia, better && lv > 0 ? `🏆 Novo recorde! ${base}` : base));
    await savePet(tx, ctx.userId, next);
    const pay = await countPlay(tx, ctx.userId, gameCoins.diferente(lv));
    return { ok: true, message: withCoins(message, pay), pet: next, earned: pay.paid, happy: lv >= 5 };
  });
  refresh();
  return r;
}
