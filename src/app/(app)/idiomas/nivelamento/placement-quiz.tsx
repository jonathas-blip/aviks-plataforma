"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { ArrowRight, BookOpen, Headphones, Loader2, Sparkles, Volume2 } from "lucide-react";
import { cn } from "@/lib/cn";
import { submitPlacement, startAsBeginner, type PlacementOutcome } from "./actions";

type Q = { id: string; band: number; kind: "gramatica" | "vocabulario" | "leitura" | "escuta"; prompt: string; passage?: string; audio?: string; options: string[] };

const KIND: Record<Q["kind"], string> = { gramatica: "Gramática", vocabulario: "Vocabulário", leitura: "Leitura", escuta: "Escuta" };

function speak(text: string, lang: string) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = lang;
  u.rate = 0.9;
  const voice = window.speechSynthesis.getVoices().find((v) => v.lang.startsWith(lang.slice(0, 2)));
  if (voice) u.voice = voice;
  window.speechSynthesis.speak(u);
}

export type QuizLang = { code: string; tts: string; name: string; bands: string[]; months: number };

export function PlacementQuiz({ questions, current, lang }: { questions: Q[]; current: { level: number; cefr: string } | null; lang: QuizLang }) {
  const [started, setStarted] = useState(false);
  const [i, setI] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [result, setResult] = useState<PlacementOutcome | null>(null);
  const [pending, start] = useTransition();

  if (result) return <Result r={result} lang={lang} />;

  if (!started)
    return (
      <div className="space-y-4">
        {current && (
          <p className="rounded-xl border border-line bg-mist px-4 py-3 text-sm text-ink">
            Você já está no <strong>Nível {current.level} ({current.cefr})</strong>. Refazer o teste reposiciona o seu curso de {lang.name} a partir da próxima aula.
          </p>
        )}
        <ul className="grid gap-2 text-sm text-ink sm:grid-cols-2">
          <li className="flex items-center gap-2 rounded-xl bg-surface p-3 ring-1 ring-line"><Sparkles className="size-4 text-gold-600" aria-hidden /> {questions.length} questões, cerca de 10 minutos</li>
          <li className="flex items-center gap-2 rounded-xl bg-surface p-3 ring-1 ring-line"><Headphones className="size-4 text-gold-600" aria-hidden /> Algumas têm áudio: use fone se puder</li>
          <li className="flex items-center gap-2 rounded-xl bg-surface p-3 ring-1 ring-line"><BookOpen className="size-4 text-gold-600" aria-hidden /> Começa fácil e fica mais difícil</li>
          <li className="flex items-center gap-2 rounded-xl bg-surface p-3 ring-1 ring-line"><ArrowRight className="size-4 text-gold-600" aria-hidden /> Não sabe? Escolha &quot;Não sei&quot; — sem chute</li>
        </ul>
        <div className="flex flex-col gap-2 sm:flex-row">
          <button type="button" onClick={() => setStarted(true)} className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-navy-800 px-4 text-sm font-bold text-white hover:bg-navy-700">
            Começar o teste <ArrowRight className="size-4" aria-hidden />
          </button>
          <button
            type="button"
            disabled={pending}
            onClick={() => start(async () => setResult(await startAsBeginner()))}
            className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl border border-line bg-surface px-4 text-sm font-semibold text-navy-800 hover:bg-mist disabled:opacity-60"
          >
            {pending ? <Loader2 className="size-4 animate-spin" aria-hidden /> : null} Sou iniciante: começar do Nível 1
          </button>
        </div>
      </div>
    );

  const q = questions[i];
  const pct = Math.round((i / questions.length) * 100);
  const choose = (opt: number) => {
    const next = { ...answers, [q.id]: opt };
    setAnswers(next);
    if (i + 1 < questions.length) setI(i + 1);
    else start(async () => setResult(await submitPlacement(next)));
  };

  return (
    <div className="rounded-2xl border border-line bg-surface p-4 shadow-sm sm:p-6">
      <div className="flex items-center justify-between text-xs font-semibold text-ink-soft">
        <span>
          Questão {i + 1} de {questions.length}
        </span>
        <span className="rounded-full bg-mist px-2 py-0.5">{KIND[q.kind]}</span>
      </div>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-mist" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Progresso do teste">
        <div className="h-full rounded-full bg-gold-500 transition-all" style={{ width: `${pct}%` }} />
      </div>

      <h2 className="mt-5 font-display text-lg leading-snug font-bold text-navy-800">{q.prompt}</h2>
      {q.passage && <blockquote lang={lang.tts.slice(0, 2)} className="mt-3 rounded-xl border-l-4 border-gold-500 bg-gold-100/50 px-4 py-3 text-[15px] leading-relaxed text-ink">{q.passage}</blockquote>}
      {q.audio && (
        <button type="button" onClick={() => speak(q.audio!, lang.tts)} className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-xl bg-navy-800 px-4 text-sm font-semibold text-white hover:bg-navy-700">
          <Volume2 className="size-4" aria-hidden /> Ouvir (pode repetir)
        </button>
      )}

      <ul className="mt-4 space-y-2">
        {q.options.map((o, k) => (
          <li key={k}>
            <button
              type="button"
              disabled={pending}
              onClick={() => choose(k)}
              lang={q.kind === "gramatica" ? lang.tts.slice(0, 2) : undefined}
              className={cn("flex min-h-12 w-full items-center rounded-xl border border-line px-4 py-2 text-left text-[15px] text-ink transition-colors hover:border-navy-700/40 hover:bg-mist disabled:opacity-60")}
            >
              {o}
            </button>
          </li>
        ))}
        <li>
          <button type="button" disabled={pending} onClick={() => choose(-1)} className="flex min-h-11 w-full items-center justify-center rounded-xl text-sm text-ink-soft hover:bg-mist disabled:opacity-60">
            Não sei
          </button>
        </li>
      </ul>
      {pending && (
        <p className="mt-3 flex items-center gap-2 text-sm text-ink-soft">
          <Loader2 className="size-4 animate-spin" aria-hidden /> Calculando seu nível…
        </p>
      )}
    </div>
  );
}

function Result({ r, lang }: { r: PlacementOutcome; lang: QuizLang }) {
  const bands = lang.bands;
  return (
    <div className="rounded-3xl bg-gradient-to-br from-[#1d4632] via-[#2f6b4f] to-[#5f9e7e] p-5 text-white shadow-xl sm:p-7">
      <p className="text-xs font-semibold tracking-[0.18em] text-white/80 uppercase">Seu ponto de partida</p>
      <h2 className="mt-1 font-display text-3xl font-bold">
        Nível {r.level} · {r.cefr}
      </h2>
      <p className="mt-1 text-lg text-white/90">{r.nome}</p>
      {r.byBand.length > 0 && (
        <ul className={cn("mt-4 grid gap-1.5 text-center", bands.length > 4 ? "grid-cols-6" : "grid-cols-4")}>
          {r.byBand.map((n, k) => (
            <li key={k} className={cn("rounded-lg px-1 py-2", n >= 4 ? "bg-white/25" : "bg-white/10")}>
              <p className="text-[11px] font-semibold text-white/80">{bands[k]}</p>
              <p className="font-display text-lg font-bold">{n}/5</p>
            </li>
          ))}
        </ul>
      )}
      <p className="mt-4 text-sm text-white/85">
        A partir de hoje, a seção de {lang.name} da sua rotina segue o seu nível. Se ele ainda estiver em produção, você começa pelo nível publicado mais próximo e avança para o seu assim que as aulas chegarem. Cada nível leva cerca de {lang.months} meses, com uma prova no final.
      </p>
      <Link href="/dashboard" className="mt-5 flex min-h-12 items-center justify-center gap-2 rounded-xl bg-white px-4 text-sm font-bold text-[#1d4632] hover:bg-gold-100">
        Ir para a rotina de hoje <ArrowRight className="size-4" aria-hidden />
      </Link>
    </div>
  );
}
