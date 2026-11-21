"use client";

import { useActionState, useState } from "react";
import { GraduationCap, Lightbulb, Send, Star } from "lucide-react";
import { Avatar } from "@/components/avatar";
import type { AvatarLook } from "@/lib/gamificacao/catalogo";
import { cn } from "@/lib/cn";
import { sendFeedback, type FeedbackState } from "./actions";

const LABELS = ["", "Precisa melhorar muito", "Dá para melhorar", "Está bom", "Muito bom!", "Amei!"];
const FACES = ["", "😢", "😕", "🙂", "😄", "🤩"];

export function FeedbackForm({ look }: { look: AvatarLook }) {
  const [state, action, pending] = useActionState<FeedbackState, FormData>(sendFeedback, {});
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  // "Mandar outra ideia" esconde este agradecimento; um novo envio traz um resultado novo.
  const [dismissed, setDismissed] = useState<FeedbackState | null>(null);
  const shown = hover || rating;

  if (state.ok && dismissed !== state) {
    return (
      <div className="vicks-pop rounded-3xl bg-gradient-to-br from-[#0b1a2b] via-[#10243a] to-[#1d3f63] p-6 text-center text-white shadow-xl">
        <span className="mx-auto block size-28 overflow-hidden rounded-full bg-gradient-to-b from-[#eef4fb] to-[#cfdcec] ring-4 ring-gold-500">
          <Avatar look={{ ...look, equipped: { ...look.equipped, fundo: undefined } }} animated crop className="size-full" title="Vicks feliz" />
        </span>
        <p className="mt-4 font-display text-2xl font-bold">Muito obrigado! 💛</p>
        <p className="mx-auto mt-2 max-w-sm text-sm text-white/80">
          Sua opinião chegou para a equipe Aviks. É assim que a plataforma fica cada vez melhor.
        </p>
        <button
          type="button"
          onClick={() => {
            setDismissed(state);
            setRating(0);
          }}
          className="mt-5 inline-flex min-h-11 items-center rounded-full bg-gold-500 px-5 text-sm font-bold text-navy-800 hover:bg-gold-600 hover:text-white"
        >
          Mandar outra ideia
        </button>
      </div>
    );
  }

  return (
    <form action={action} className="space-y-5">
      {/* Nota */}
      <section className="rounded-3xl bg-gradient-to-br from-[#0b1a2b] via-[#10243a] to-[#1d3f63] p-5 text-white shadow-xl sm:p-6">
        <div className="flex items-center gap-4">
          <span className="size-20 shrink-0 overflow-hidden rounded-full bg-gradient-to-b from-[#eef4fb] to-[#cfdcec] ring-4 ring-gold-500">
            <Avatar look={{ ...look, equipped: { ...look.equipped, fundo: undefined } }} animated crop className="size-full" title="Vicks" />
          </span>
          <div className="min-w-0">
            <p className="font-display text-lg leading-tight font-bold">Que nota você dá para a Aviks?</p>
            <p className="mt-1 text-sm text-white/70">Toque nas estrelas. Sua sinceridade ajuda muito!</p>
          </div>
        </div>
        <input type="hidden" name="rating" value={rating} />
        <div className="mt-5 flex justify-center gap-1.5 sm:gap-3" onMouseLeave={() => setHover(0)}>
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setRating(n)}
              onMouseEnter={() => setHover(n)}
              aria-label={`${n} ${n === 1 ? "estrela" : "estrelas"}`}
              aria-pressed={rating === n}
              className="flex size-12 items-center justify-center rounded-full transition-transform active:scale-90 sm:size-14"
            >
              <Star
                className={cn("size-10 transition-all sm:size-12", n <= shown ? "scale-110 fill-gold-500 text-gold-500 drop-shadow" : "text-white/30")}
                aria-hidden
              />
            </button>
          ))}
        </div>
        <p className="mt-3 h-6 text-center font-semibold text-gold-500" aria-live="polite">
          {shown ? `${FACES[shown]} ${LABELS[shown]}` : ""}
        </p>
      </section>

      {/* Sugestão de melhoria */}
      <label className="block rounded-2xl border border-line bg-surface p-5 shadow-sm">
        <span className="flex items-center gap-2 font-display font-semibold text-navy-800">
          <span className="flex size-9 items-center justify-center rounded-full bg-gold-100 text-gold-600">
            <Lightbulb className="size-5" aria-hidden />
          </span>
          O que podemos melhorar?
        </span>
        <textarea
          name="suggestion"
          rows={4}
          maxLength={2000}
          placeholder="Uma tela confusa, algo que faltou, uma ideia para o Vicks…"
          className="mt-3 w-full rounded-xl border border-line bg-white px-3 py-2.5 text-base text-ink placeholder:text-ink-soft/60 focus:border-gold-500 focus:outline-none"
        />
      </label>

      {/* Ideia de curso */}
      <label className="block rounded-2xl border border-line bg-surface p-5 shadow-sm">
        <span className="flex items-center gap-2 font-display font-semibold text-navy-800">
          <span className="flex size-9 items-center justify-center rounded-full bg-navy-800/10 text-navy-800">
            <GraduationCap className="size-5" aria-hidden />
          </span>
          Que curso você gostaria de ver aqui?
        </span>
        <textarea
          name="course_idea"
          rows={3}
          maxLength={1000}
          placeholder="Ex.: Excel do zero, finanças para casais, oratória…"
          className="mt-3 w-full rounded-xl border border-line bg-white px-3 py-2.5 text-base text-ink placeholder:text-ink-soft/60 focus:border-gold-500 focus:outline-none"
        />
      </label>

      {state.error && <p className="rounded-xl bg-wine/10 px-4 py-3 text-sm font-semibold text-wine">{state.error}</p>}

      <button
        type="submit"
        disabled={pending || rating === 0}
        className="flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-gold-500 px-6 font-bold text-navy-800 shadow-lg transition hover:bg-gold-600 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
      >
        <Send className="size-5" aria-hidden />
        {pending ? "Enviando…" : rating === 0 ? "Escolha uma nota para enviar" : "Enviar avaliação"}
      </button>
    </form>
  );
}
