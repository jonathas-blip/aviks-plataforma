"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getSessionContext } from "@/lib/auth";
import { withUser } from "@/lib/db";

export type ProfileState = { error?: string; message?: string };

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
    return { error: "Não foi possível salvar o perfil." };
  }

  revalidatePath("/", "layout");
  return { message: "Perfil atualizado." };
}
