"use client";

import { useState, useTransition } from "react";
import { BookCheck, BookOpen, Loader2, Minus, Plus, Target } from "lucide-react";
import { READING_COINS, SUGGESTED_GOAL } from "@/lib/gamificacao/leitura";
import { cn } from "@/lib/cn";
import { addBook, finishBook, logPages, resumeBook, setGoal, type ReadingResult } from "./actions";

function useAction() {
  const [pending, start] = useTransition();
  const [result, setResult] = useState<ReadingResult | null>(null);
  return { pending, result, run: (fn: () => Promise<ReadingResult>) => start(async () => setResult(await fn())) };
}

function Msg({ r, dark }: { r: ReadingResult | null; dark?: boolean }) {
  if (!r) return null;
  return (
    <p role="status" className={cn("mt-3 rounded-xl px-3 py-2 text-sm font-semibold", dark ? (r.ok ? "bg-white/15 text-white" : "bg-danger/90 text-white") : r.ok ? "bg-[#ede9fe] text-[#4b2fa0]" : "bg-danger/10 text-danger")}>
      {r.message}
    </p>
  );
}

/** Formulário de novo livro (título, autor, total de páginas e meta diária). */
export function NewBookForm({ compact = false }: { compact?: boolean }) {
  const { pending, result, run } = useAction();
  const [goal, setGoalValue] = useState(String(SUGGESTED_GOAL));
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        run(() =>
          addBook({
            title: String(f.get("title") ?? ""),
            author: String(f.get("author") ?? ""),
            totalPages: String(f.get("totalPages") ?? ""),
            dailyGoal: goal,
          }),
        );
      }}
      className="space-y-3"
    >
      <label className="block">
        <span className="text-sm font-semibold text-navy-800">Título do livro</span>
        <input name="title" required maxLength={200} placeholder="Ex.: Hábitos Atômicos" className="mt-1 min-h-12 w-full rounded-xl border border-line bg-surface px-3 text-[15px] focus:border-[#6d28d9] focus:outline-none" />
      </label>
      <div className={cn("grid gap-3", !compact && "sm:grid-cols-2")}>
        <label className="block">
          <span className="text-sm font-semibold text-navy-800">Autor (ajuda a achar a capa)</span>
          <input name="author" maxLength={200} placeholder="Ex.: James Clear" className="mt-1 min-h-12 w-full rounded-xl border border-line bg-surface px-3 text-[15px] focus:border-[#6d28d9] focus:outline-none" />
        </label>
        <label className="block">
          <span className="text-sm font-semibold text-navy-800">Total de páginas (opcional)</span>
          <input name="totalPages" type="number" inputMode="numeric" min={1} max={10000} placeholder="Ex.: 320" className="mt-1 min-h-12 w-full rounded-xl border border-line bg-surface px-3 text-[15px] focus:border-[#6d28d9] focus:outline-none" />
        </label>
      </div>
      <div>
        <span className="text-sm font-semibold text-navy-800">Meta de páginas por dia</span>
        <div className="mt-1 flex flex-wrap items-center gap-2">
          {[5, 10, 15, 20, 30].map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setGoalValue(String(n))}
              className={cn("min-h-11 min-w-12 rounded-xl border px-3 text-sm font-bold", goal === String(n) ? "border-[#6d28d9] bg-[#ede9fe] text-[#4b2fa0]" : "border-line bg-surface text-navy-800")}
            >
              {n}
            </button>
          ))}
          <input
            type="number"
            inputMode="numeric"
            min={1}
            max={500}
            value={goal}
            onChange={(e) => setGoalValue(e.target.value)}
            aria-label="Outra meta"
            className="min-h-11 w-20 rounded-xl border border-line bg-surface px-2 text-center text-sm font-bold"
          />
        </div>
        <p className="mt-1 text-xs text-ink-soft">Sugestão: {SUGGESTED_GOAL} páginas por dia. Você pode mudar quando quiser.</p>
      </div>
      <button type="submit" disabled={pending} className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#6d28d9] px-4 text-sm font-bold text-white hover:bg-[#5b21b6] disabled:opacity-60">
        {pending ? <Loader2 className="size-5 animate-spin" aria-hidden /> : <BookOpen className="size-5" aria-hidden />} Começar a leitura
      </button>
      <Msg r={result} />
    </form>
  );
}

/** Registro das páginas de hoje (com botões rápidos) e opção de concluir o livro. */
export function LogPages({ bookId, todayPages, goal, dark = true }: { bookId: string; todayPages: number; goal: number; dark?: boolean }) {
  const { pending, result, run } = useAction();
  const [pages, setPages] = useState(todayPages || goal);
  const met = todayPages >= goal;
  return (
    <div>
      <p className={cn("text-sm font-semibold", dark ? "text-white/90" : "text-navy-800")}>
        {met ? `Meta de hoje cumprida (${todayPages} páginas)! Leu mais? Atualize:` : `Quantas páginas você leu hoje? (meta: ${goal} · +${READING_COINS} Vicoins)`}
      </p>
      <div className="mt-2 flex items-center gap-2">
        <button type="button" onClick={() => setPages((p) => Math.max(0, p - 1))} aria-label="Menos uma página" className="flex size-12 items-center justify-center rounded-xl bg-white/90 text-[#4b2fa0]">
          <Minus className="size-5" aria-hidden />
        </button>
        <input
          type="number"
          inputMode="numeric"
          min={0}
          max={1000}
          value={pages}
          onChange={(e) => setPages(Math.max(0, Math.min(1000, Number(e.target.value) || 0)))}
          aria-label="Páginas lidas hoje"
          className="min-h-12 w-20 rounded-xl bg-white text-center text-lg font-bold text-[#4b2fa0]"
        />
        <button type="button" onClick={() => setPages((p) => Math.min(1000, p + 1))} aria-label="Mais uma página" className="flex size-12 items-center justify-center rounded-xl bg-white/90 text-[#4b2fa0]">
          <Plus className="size-5" aria-hidden />
        </button>
        <button
          type="button"
          disabled={pending}
          onClick={() => run(() => logPages(pages))}
          className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-white px-3 text-sm font-bold text-[#4b2fa0] shadow disabled:opacity-60"
        >
          {pending ? <Loader2 className="size-5 animate-spin" aria-hidden /> : <BookCheck className="size-5" aria-hidden />} Registrar
        </button>
      </div>
      <Msg r={result} dark={dark} />
      <input type="hidden" value={bookId} readOnly />
    </div>
  );
}

export function GoalEditor({ goal }: { goal: number }) {
  const { pending, result, run } = useAction();
  const [value, setValue] = useState(goal);
  return (
    <div>
      <div className="flex items-center gap-2">
        <Target className="size-5 text-[#6d28d9]" aria-hidden />
        <span className="text-sm font-semibold text-navy-800">Meta diária</span>
        <input type="number" min={1} max={500} value={value} onChange={(e) => setValue(Number(e.target.value) || 1)} className="min-h-11 w-20 rounded-xl border border-line text-center font-bold" aria-label="Meta de páginas por dia" />
        <span className="text-sm text-ink-soft">páginas</span>
        <button type="button" disabled={pending || value === goal} onClick={() => run(() => setGoal(value))} className="ml-auto min-h-11 rounded-xl border border-line px-3 text-sm font-semibold text-navy-800 hover:bg-mist disabled:opacity-50">
          Salvar
        </button>
      </div>
      <Msg r={result} />
    </div>
  );
}

export function FinishButton({ bookId, title }: { bookId: string; title: string }) {
  const { pending, result, run } = useAction();
  const [confirm, setConfirm] = useState(false);
  return (
    <div>
      {confirm ? (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm text-ink">Concluiu “{title}”?</span>
          <button type="button" disabled={pending} onClick={() => run(() => finishBook(bookId))} className="min-h-11 rounded-xl bg-success px-4 text-sm font-bold text-white disabled:opacity-60">
            Sim, terminei!
          </button>
          <button type="button" onClick={() => setConfirm(false)} className="min-h-11 rounded-xl px-3 text-sm text-ink-soft hover:bg-mist">
            Ainda não
          </button>
        </div>
      ) : (
        <button type="button" onClick={() => setConfirm(true)} className="flex min-h-11 items-center gap-2 rounded-xl border border-success/40 px-4 text-sm font-semibold text-success hover:bg-success/5">
          <BookCheck className="size-4" aria-hidden /> Marcar livro como concluído
        </button>
      )}
      <Msg r={result} />
    </div>
  );
}

export function ResumeButton({ bookId }: { bookId: string }) {
  const { pending, run } = useAction();
  return (
    <button type="button" disabled={pending} onClick={() => run(() => resumeBook(bookId))} className="min-h-9 rounded-lg border border-line px-3 text-xs font-semibold text-navy-800 hover:bg-mist disabled:opacity-60">
      Retomar
    </button>
  );
}
