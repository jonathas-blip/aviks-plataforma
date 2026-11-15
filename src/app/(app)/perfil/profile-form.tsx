"use client";

import { useActionState } from "react";
import { Loader2 } from "lucide-react";
import { updateProfile, type ProfileState } from "./actions";

const inputClass =
  "mt-1.5 block w-full rounded-lg border border-line bg-surface px-3.5 py-3 text-base text-ink focus:border-navy-700 focus:outline-none focus:ring-2 focus:ring-navy-700/20";

export function ProfileForm({ fullName, jobTitle }: { fullName: string; jobTitle: string }) {
  const [state, action, pending] = useActionState<ProfileState, FormData>(updateProfile, {});
  return (
    <form action={action} className="space-y-4">
      <label className="block text-sm font-medium text-ink">
        Nome completo
        <input name="fullName" defaultValue={fullName} autoComplete="name" required maxLength={120} className={inputClass} />
      </label>
      <label className="block text-sm font-medium text-ink">
        Cargo atual <span className="font-normal text-ink-soft">(opcional)</span>
        <input name="jobTitle" defaultValue={jobTitle} autoComplete="organization-title" maxLength={120} className={inputClass} />
      </label>
      {state.error && (
        <p role="alert" className="rounded-lg border border-danger/30 bg-danger/5 px-3 py-2 text-sm text-danger">
          {state.error}
        </p>
      )}
      {state.message && (
        <p role="status" className="rounded-lg border border-success/30 bg-success/5 px-3 py-2 text-sm text-success">
          {state.message}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="flex min-h-11 items-center gap-2 rounded-lg bg-navy-800 px-5 text-sm font-semibold text-white hover:bg-navy-700 disabled:opacity-70"
      >
        {pending && <Loader2 className="size-4 animate-spin" aria-hidden />} Salvar perfil
      </button>
    </form>
  );
}
