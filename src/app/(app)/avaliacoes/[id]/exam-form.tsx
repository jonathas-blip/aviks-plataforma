"use client";

import { useState, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { Loader2, Send } from "lucide-react";
import { cn } from "@/lib/cn";

function SubmitButton({ ready }: { ready: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className={cn(
        "inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-lg px-5 text-sm font-semibold transition-colors disabled:opacity-70",
        ready ? "bg-gold-500 text-navy-950 hover:bg-gold-600 hover:text-white" : "bg-navy-800 text-white hover:bg-navy-700",
      )}
    >
      {pending ? <Loader2 className="size-5 animate-spin" aria-hidden /> : <Send className="size-5" aria-hidden />}
      {pending ? "Corrigindo…" : "Enviar respostas"}
    </button>
  );
}

/** Formulário da avaliação: conta as respostas e confirma antes de enviar com questões em branco. */
export function ExamForm({ action, total, children }: { action: (formData: FormData) => Promise<void>; total: number; children: ReactNode }) {
  const [answered, setAnswered] = useState(0);
  const pct = Math.round((answered / total) * 100);

  return (
    <form
      action={action}
      onChange={(e) => setAnswered(new Set([...new FormData(e.currentTarget).keys()].filter((k) => k.startsWith("q:"))).size)}
      onSubmit={(e) => {
        const blank = total - answered;
        if (blank > 0 && !window.confirm(`Ainda há ${blank} questão(ões) sem resposta, que contarão como erradas. Enviar mesmo assim?`)) e.preventDefault();
      }}
    >
      {children}
      <div className="sticky bottom-0 z-10 -mx-4 mt-8 border-t border-line bg-surface/95 px-4 py-3 backdrop-blur sm:mx-0 sm:rounded-xl sm:border">
        <div className="flex items-center gap-4">
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-navy-800 tabular-nums">
              {answered} de {total} respondidas
            </p>
            <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-mist" role="progressbar" aria-label="Questões respondidas" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
              <div className="h-full rounded-full bg-gold-500 transition-all" style={{ width: `${pct}%` }} />
            </div>
          </div>
          <SubmitButton ready={answered === total} />
        </div>
      </div>
    </form>
  );
}
