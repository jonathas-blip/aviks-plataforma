import "server-only";
import { withUser, type Tx } from "@/lib/db";
import { START, advance, type PetState } from "@/lib/gamificacao/pet";

type Row = { fome: string; energia: string; alegria: string; saude: string; sleeping: boolean; hurt: boolean; sick: boolean; updated_at: Date };

/** Estado atual do Vicks (cria na primeira vez). Com `lock`, trava a linha até o fim da transação. */
export async function readPet(tx: Tx, userId: string, lock = false): Promise<PetState> {
  await tx`insert into public.vicks_state (user_id, fome, energia, alegria, saude)
    values (${userId}, ${START.fome}, ${START.energia}, ${START.alegria}, ${START.saude}) on conflict (user_id) do nothing`;
  const [r] = lock
    ? await tx<Row[]>`select fome, energia, alegria, saude, sleeping, hurt, sick, updated_at from public.vicks_state where user_id = ${userId} for update`
    : await tx<Row[]>`select fome, energia, alegria, saude, sleeping, hurt, sick, updated_at from public.vicks_state where user_id = ${userId}`;
  return advance({
    fome: Number(r.fome),
    energia: Number(r.energia),
    alegria: Number(r.alegria),
    saude: Number(r.saude),
    sleeping: r.sleeping,
    hurt: r.hurt,
    sick: r.sick,
    updatedAt: r.updated_at.toISOString(),
  });
}

export async function savePet(tx: Tx, userId: string, s: PetState) {
  await tx`update public.vicks_state set fome = ${s.fome}, energia = ${s.energia}, alegria = ${s.alegria}, saude = ${s.saude},
    sleeping = ${s.sleeping}, hurt = ${s.hurt}, sick = ${s.sick}, updated_at = ${s.updatedAt} where user_id = ${userId}`;
}

export async function getPet(userId: string) {
  return withUser(userId, (tx) => readPet(tx, userId));
}
