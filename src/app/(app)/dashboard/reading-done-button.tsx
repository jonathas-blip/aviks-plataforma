"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { BookCheck, CheckCircle2, Loader2 } from "lucide-react";
import { logPages } from "../leitura/actions";
import { READING_COINS } from "@/lib/gamificacao/leitura";

/** Botão do painel: marca a meta de páginas de hoje como lida e gera os Vicoins da leitura do dia. */
export function ReadingDoneButton({ goal, done }: { goal: number; done: boolean }) {
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState<string | null>(null);

  if (done)
    return (
      <span className="flex min-h-11 items-center justify-center gap-2 rounded-xl border border-success/30 bg-success/5 text-sm font-semibold text-success">
        <CheckCircle2 className="size-4" aria-hidden /> Leitura de hoje feita · +{READING_COINS} Vicoins
      </span>
    );

  return (
    <div className="space-y-2">
      <button
        type="button"
        disabled={pending}
        onClick={() =>
          start(async () => {
            const r = await logPages(goal);
            setMsg(r.ok ? null : r.message);
          })
        }
        className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#c2410c] text-sm font-bold text-white shadow transition-transform hover:scale-[1.01] active:scale-[0.99] disabled:opacity-70"
      >
        {pending ? <Loader2 className="size-5 animate-spin" aria-hidden /> : <BookCheck className="size-5" aria-hidden />}
        Leitura realizada · {goal} páginas · +{READING_COINS} Vicoins
      </button>
      <Link href="/leitura" className="block text-center text-xs font-semibold text-ink-soft underline-offset-2 hover:underline">
        Li outra quantidade de páginas
      </Link>
      {msg && (
        <p role="alert" className="text-center text-xs text-danger">
          {msg}
        </p>
      )}
    </div>
  );
}
