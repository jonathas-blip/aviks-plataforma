"use client";

import { useTransition } from "react";
import Link from "next/link";
import { CheckCircle2, Loader2, RotateCcw } from "lucide-react";
import { completeToday } from "@/app/(app)/plano/actions";
import type { Area } from "@/lib/data/plano";

/** Rodapé das leituras do dia: "Concluí" avança a seção amanhã; sem concluir, o conteúdo se repete. */
export function CompleteButton({ area, contentId, completed }: { area: Area; contentId: string; completed: boolean }) {
  const [pending, start] = useTransition();
  return (
    <div className="mt-12 rounded-xl border-2 border-gold-500/70 bg-paper-2 px-5 py-6 text-center print:hidden">
      {completed ? (
        <>
          <p className="flex items-center justify-center gap-2 font-display text-lg font-bold text-success">
            <CheckCircle2 className="size-6" aria-hidden /> Concluído hoje
          </p>
          <p className="mt-1 text-sm text-sepia">Amanhã esta seção traz o próximo conteúdo.</p>
          <div className="mt-4 flex flex-col items-center gap-2 sm:flex-row sm:justify-center">
            <Link href="/dashboard" className="inline-flex min-h-12 items-center rounded-lg bg-navy-800 px-6 font-semibold text-white hover:bg-navy-700">
              Voltar para a rotina de hoje
            </Link>
            <button
              type="button"
              disabled={pending}
              onClick={() => start(() => completeToday(area, contentId, false))}
              className="inline-flex min-h-11 items-center gap-1.5 px-3 text-sm text-sepia underline-offset-2 hover:underline"
            >
              <RotateCcw className="size-4" aria-hidden /> Desfazer
            </button>
          </div>
        </>
      ) : (
        <>
          <p className="text-sm text-sepia">Terminou? Marque como concluído. Se não der hoje, este conteúdo continua amanhã.</p>
          <button
            type="button"
            disabled={pending}
            onClick={() => start(() => completeToday(area, contentId, true))}
            className="mt-4 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-navy-800 px-6 text-base font-semibold text-white hover:bg-navy-700 disabled:opacity-70 sm:w-auto"
          >
            {pending ? <Loader2 className="size-5 animate-spin" aria-hidden /> : <CheckCircle2 className="size-5" aria-hidden />}
            Concluído
          </button>
        </>
      )}
    </div>
  );
}
