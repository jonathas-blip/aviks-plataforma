"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getSessionContext } from "@/lib/auth";
import { withUser } from "@/lib/db";
import { destroyOtherSessions } from "@/lib/session";

export type ProfileState = { error?: string; message?: string };
export type SessionsState = { message?: string };

const schema = z.object({
  fullName: z.string().trim().min(2, "Informe seu nome.").max(120),
  jobTitle: z.string().trim().max(120).optional(),
});

export async function updateProfile(_: ProfileState, formData: FormData): Promise<ProfileState> {
  const ctx = await getSessionContext();
  const parsed = schema.safeParse({ fullName: formData.get("fullName"), jobTitle: formData.get("jobTitle") ?? undefined });
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  try {
    await withUser(ctx.userId, (tx) => tx`
      update public.profiles
      set full_name = ${parsed.data.fullName}, job_title = ${parsed.data.jobTitle || null}
      where id = ${ctx.userId}`);
  } catch {
    return { error: "Não foi possível salvar. Tente novamente." };
  }

  revalidatePath("/", "layout");
  return { message: "Dados salvos." };
}

/** Encerra as sessões abertas em outros aparelhos, mantendo a atual. */
export async function signOutOtherDevices(): Promise<SessionsState> {
  const ctx = await getSessionContext();
  await destroyOtherSessions(ctx.userId, ctx.sessionId);
  revalidatePath("/configuracoes");
  return { message: "Os outros aparelhos foram desconectados." };
}
