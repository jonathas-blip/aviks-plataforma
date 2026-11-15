import "server-only";
import argon2 from "argon2";

/** argon2id com os parâmetros padrão da biblioteca (m=64 MiB, t=3, p=4). */
export function hashPassword(password: string) {
  return argon2.hash(password, { type: argon2.argon2id });
}

export async function verifyPassword(hash: string, password: string) {
  try {
    return await argon2.verify(hash, password);
  } catch {
    return false;
  }
}

/** Hash fixo para comparar quando o e-mail não existe (tempo de resposta semelhante; não revela contas). */
let dummyHash: Promise<string> | null = null;
export function getDummyHash() {
  dummyHash ??= hashPassword("aviks-usuario-inexistente");
  return dummyHash;
}

export const PASSWORD_MIN_LENGTH = 10;
