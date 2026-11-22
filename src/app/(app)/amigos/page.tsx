import type { Metadata } from "next";
import { Handshake } from "lucide-react";
import { firstName, getSessionContext } from "@/lib/auth";
import { FRIEND_COINS, STREAK_PRIZES, getFriends, getInviterName, type FriendRow } from "@/lib/data/amigos";
import { COURSES, LANGUAGES } from "@/lib/rotina";
import { Avatar } from "@/components/avatar";
import { PageHeader } from "@/components/ui";
import { acceptLink, respond } from "./actions";
import { InvitePanel } from "./invite-panel";
import { FriendSearch } from "./friend-search";
import { GiftBox } from "./gift-box";

export const metadata: Metadata = { title: "Amigos" };

const SITE = "https://educacao.aviks.com.br";
const verbo = (lang: string | null) => (lang === "frances" ? "francês" : lang === "espanhol" ? "espanhol" : "inglês");

/** "Juliana está aprendendo francês (N3) e fazendo Vendas para Estética". */
function doing(f: FriendRow) {
  const parts: string[] = [];
  if ((f.min_idiomas ?? 0) > 0 && f.language) parts.push(`aprendendo ${verbo(f.language)}${f.lang_level ? ` (nível ${f.lang_level})` : ""}`);
  const c = COURSES.find((x) => x.slug === f.course_slug);
  if ((f.min_cursos ?? 0) > 0 && c) parts.push(`fazendo ${c.nome}`);
  return parts.length ? `está ${parts.join(" e ")}` : "está montando a rotina";
}
const langEmoji = (l: string | null) => LANGUAGES.find((x) => x.slug === l)?.emoji ?? "";
const nextPrize = (streak: number) => STREAK_PRIZES.find((p) => p.days > streak);

function Mini({ f }: { f: FriendRow }) {
  return (
    <div className="size-16 shrink-0 overflow-hidden rounded-full bg-gradient-to-b from-[#eef4fb] to-[#cfdcec] ring-2 ring-gold-500">
      <Avatar look={{ ...f.look, equipped: { ...f.look.equipped, fundo: undefined } }} crop className="size-full" title={`Vicks de ${f.full_name}`} />
    </div>
  );
}

export default async function AmigosPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const ctx = await getSessionContext();
  const { de } = await searchParams;
  const deId = typeof de === "string" && /^[0-9a-f-]{36}$/.test(de) && de !== ctx.userId ? de : null;
  const [friends, inviter] = await Promise.all([getFriends(ctx.userId), deId ? getInviterName(ctx.userId, deId) : null]);
  const amigos = friends.filter((f) => f.kind === "amigo");
  const recebidos = friends.filter((f) => f.kind === "recebido");
  const enviados = friends.filter((f) => f.kind === "enviado");
  const jaAmigo = deId ? amigos.some((f) => f.friend_id === deId) : false;
  const name = firstName(ctx);

  return (
    <>
      <PageHeader eyebrow="Juntos é mais fácil" title="Amigos" description="Convide amigos, veja o que cada um está estudando e mantenham a parceria de estudos." />

      {deId && inviter && !jaAmigo && (
        <form action={acceptLink} className="mb-6 flex flex-wrap items-center gap-3 rounded-3xl border-2 border-gold-500 bg-gold-100 p-4">
          <input type="hidden" name="de" value={deId} />
          <p className="flex-1 font-semibold text-navy-800">🤝 {inviter} te convidou para ser amigo no Aviks!</p>
          <button className="min-h-12 rounded-xl bg-navy-800 px-5 font-bold text-white">Aceitar amizade</button>
        </form>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_22rem]">
        <div className="space-y-6">
          {recebidos.length > 0 && (
            <section>
              <h2 className="mb-2 font-display text-lg font-semibold text-navy-800">Pedidos de amizade</h2>
              <ul className="space-y-2">
                {recebidos.map((f) => (
                  <li key={f.friendship_id} className="flex flex-wrap items-center gap-3 rounded-2xl border-2 border-gold-500 bg-surface p-3">
                    <Mini f={f} />
                    <p className="min-w-0 flex-1 font-semibold text-navy-800">
                      {f.vicks_name ? <>{f.vicks_name} <span className="font-normal text-ink-soft">({f.full_name})</span></> : f.full_name} quer ser seu amigo
                    </p>
                    <form action={respond} className="flex gap-2">
                      <input type="hidden" name="id" value={f.friendship_id} />
                      <button name="acao" value="aceitar" className="min-h-11 rounded-xl bg-navy-800 px-4 text-sm font-bold text-white">Aceitar</button>
                      <button name="acao" value="recusar" className="min-h-11 rounded-xl border border-line px-4 text-sm font-semibold text-navy-800">Recusar</button>
                    </form>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section>
            <h2 className="mb-2 font-display text-lg font-semibold text-navy-800">Seus amigos ({amigos.length})</h2>
            {amigos.length ? (
              <ul className="space-y-3">
                {amigos.map((f) => {
                  const prox = nextPrize(f.streak);
                  const feitoHoje = f.done_today > 0;
                  return (
                    <li key={f.friendship_id} className="rounded-3xl border border-line bg-surface p-4">
                      <div className="flex items-center gap-3">
                        <Mini f={f} />
                        <div className="min-w-0 flex-1">
                          <p className="font-display text-lg leading-tight font-bold text-navy-800">{f.vicks_name ?? f.full_name} {langEmoji(f.language)}</p>
                          {f.vicks_name && <p className="text-xs text-ink-soft">{f.full_name}</p>}
                          <p className="text-sm text-ink">{f.full_name.split(" ")[0]} {doing(f)}</p>
                          <p className={`mt-0.5 text-xs font-semibold ${feitoHoje ? "text-green-700" : "text-ink-soft"}`}>
                            {feitoHoje ? `✅ Já fez ${f.done_today} ${f.done_today === 1 ? "seção" : "seções"} hoje` : "⏳ Ainda não estudou hoje"}
                          </p>
                        </div>
                        <div className={`flex shrink-0 flex-col items-center rounded-2xl px-3 py-2 ${f.streak ? "bg-gradient-to-b from-gold-500 to-gold-600 text-white" : "bg-mist text-ink-soft"}`}>
                          <Handshake className="size-6" aria-hidden />
                          <span className="font-display text-xl leading-none font-bold">{f.streak}</span>
                          <span className="text-[10px] font-semibold uppercase">{f.streak === 1 ? "dia" : "dias"}</span>
                        </div>
                      </div>
                      <p className="mt-3 rounded-xl bg-mist px-3 py-2 text-xs text-navy-800">
                        {f.both_today
                          ? `🤝 Parceria garantida hoje! ${prox ? `Faltam ${prox.days - f.streak} dias para +${prox.coins} Vicoins.` : "Vocês passaram de 30 dias juntos!"}`
                          : f.streak
                            ? `Os dois precisam estudar hoje para a parceria de ${f.streak} ${f.streak === 1 ? "dia" : "dias"} não quebrar.`
                            : "Estudem no mesmo dia para começar a parceria de vocês. 🤝"}
                      </p>
                      <GiftBox friendId={f.friend_id} friendName={f.vicks_name ?? f.full_name.split(" ")[0]} look={f.look} />
                      <form action={respond} className="mt-2 text-right">
                        <input type="hidden" name="id" value={f.friendship_id} />
                        <button name="acao" value="desfazer" className="text-xs text-ink-soft underline">Desfazer amizade</button>
                      </form>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="rounded-2xl bg-mist p-5 text-center text-sm text-ink-soft">
                Você ainda não tem amigos aqui. Convide alguém ao lado e comecem uma parceria de estudos! 🤝
              </p>
            )}
          </section>

          {enviados.length > 0 && (
            <section>
              <h2 className="mb-2 font-display text-sm font-semibold text-ink-soft">Convites enviados</h2>
              <ul className="space-y-2">
                {enviados.map((f) => (
                  <li key={f.friendship_id} className="flex items-center gap-3 rounded-2xl border border-line bg-surface p-3 text-sm">
                    <span className="flex-1">Esperando {f.full_name} aceitar</span>
                    <form action={respond}>
                      <input type="hidden" name="id" value={f.friendship_id} />
                      <button name="acao" value="cancelar" className="min-h-11 rounded-xl border border-line px-3 font-semibold text-navy-800">Cancelar</button>
                    </form>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        <aside className="order-first space-y-4 lg:order-none">
          <FriendSearch />
          <InvitePanel link={`${SITE}/amigos?de=${ctx.userId}`} name={name} />
          <section className="rounded-3xl border-2 border-gold-500 bg-gold-100 p-5">
            <h2 className="font-display text-lg font-bold text-navy-800">🏆 Prêmios em Vicoins</h2>
            <ul className="mt-2 space-y-1.5 text-sm text-navy-800">
              <li>🤝 Cada amizade aceita: <b>+{FRIEND_COINS}</b></li>
              {STREAK_PRIZES.map((p) => <li key={p.days}>🤝 {p.days} dias de parceria: <b>+{p.coins}</b></li>)}
            </ul>
            <p className="mt-3 text-xs text-ink-soft">Parceria = dias seguidos em que os dois fizeram algo da rotina (estudo, treino ou leitura).</p>
          </section>
        </aside>
      </div>
    </>
  );
}
