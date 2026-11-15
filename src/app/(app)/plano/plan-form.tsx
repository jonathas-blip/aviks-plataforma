"use client";

import { useActionState, useState } from "react";
import { Loader2 } from "lucide-react";
import { savePlan, type PlanState } from "./actions";

type Field = { key: "financeiro" | "news" | "espiritualidade" | "idiomas"; label: string; description: string };

export function PlanForm({ fields, initial, firstTime }: { fields: Field[]; initial: Record<Field["key"], number>; firstTime: boolean }) {
  const [state, action, pending] = useActionState<PlanState, FormData>(savePlan, {});
  const [values, setValues] = useState(initial);
  const total = Object.values(values).reduce((s, v) => s + (Number.isFinite(v) ? v : 0), 0);

  return (
    <form action={action} className="space-y-4">
      {fields.map((f) => (
        <label key={f.key} className="flex items-center gap-4 rounded-xl border border-line bg-surface p-4">
          <span className="min-w-0 flex-1">
            <span className="block font-semibold text-navy-800">{f.label}</span>
            <span className="mt-0.5 block text-sm text-ink-soft">{f.description}</span>
          </span>
          <span className="flex shrink-0 items-center gap-2">
            <input
              type="number"
              name={f.key}
              min={0}
              max={240}
              step={5}
              inputMode="numeric"
              value={Number.isFinite(values[f.key]) ? values[f.key] : ""}
              onChange={(e) => setValues((v) => ({ ...v, [f.key]: e.target.valueAsNumber }))}
              className="min-h-12 w-20 rounded-lg border border-line bg-canvas px-2 text-center text-lg font-semibold text-navy-800 focus:border-navy-700 focus:outline-none"
              aria-label={`Minutos por dia: ${f.label}`}
            />
            <span className="text-sm text-ink-soft">min</span>
          </span>
        </label>
      ))}

      <div className="flex items-center justify-between rounded-xl bg-navy-900 px-5 py-4 text-white">
        <span className="text-sm tracking-wide text-white/75 uppercase">Total por dia</span>
        <span className="font-display text-2xl font-bold tabular-nums">
          {Math.floor(total / 60) > 0 && `${Math.floor(total / 60)} h `}
          {total % 60 > 0 || total === 0 ? `${total % 60} min` : ""}
        </span>
      </div>

      {state.error && (
        <p role="alert" className="rounded-lg border border-danger/30 bg-danger/5 px-3 py-2 text-sm text-danger">
          {state.error}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-navy-800 px-6 text-base font-semibold text-white hover:bg-navy-700 disabled:opacity-70"
      >
        {pending && <Loader2 className="size-5 animate-spin" aria-hidden />}
        {firstTime ? "Começar meu plano" : "Salvar plano"}
      </button>
    </form>
  );
}
