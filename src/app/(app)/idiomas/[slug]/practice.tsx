"use client";

import { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import { Check, Copy, ExternalLink, Mic, MessagesSquare, RotateCcw, Volume2, X } from "lucide-react";
import type { Exercise, Practice as PracticeData } from "@/lib/data/estudos";
import { cn } from "@/lib/cn";

/** Embaralhamento determinístico (mesma ordem no servidor e no navegador). */
function shuffle<T>(items: T[], seedText: string) {
  let seed = [...seedText].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    seed = (seed * 1103515245 + 12345) >>> 0;
    const j = seed % (i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const normalize = (s: string) =>
  s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/œ/g, "oe").replace(/[’']/g, "'").replace(/[^a-z0-9' ]+/g, " ").replace(/\s+/g, " ").trim();
const tokens = (s: string) => s.replace(/\s+/g, " ").trim().split(" ");

/** Idioma da aula (voz do navegador e nome para os textos). */
type Lang = { tts: string; name: string };
const LangCtx = createContext<Lang>({ tts: "en-US", name: "inglês" });

function speak(text: string, rate = 0.92, lang = "en-US") {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = lang;
  u.rate = rate;
  const voice = window.speechSynthesis.getVoices().find((v) => v.lang.startsWith(lang)) ?? window.speechSynthesis.getVoices().find((v) => v.lang.startsWith(lang.slice(0, 2)));
  if (voice) u.voice = voice;
  window.speechSynthesis.speak(u);
}

type Result = "certo" | "errado" | null;

export function Practice({ practice, lang = { tts: "en-US", name: "inglês" } }: { practice: PracticeData; lang?: Lang }) {
  const list = practice.exercicios ?? [];
  const [index, setIndex] = useState(0);
  const [result, setResult] = useState<Result>(null);
  const [score, setScore] = useState(0);
  const finished = index >= list.length;

  function answer(ok: boolean) {
    setResult(ok ? "certo" : "errado");
    if (ok) setScore((s) => s + 1);
  }
  function next() {
    setResult(null);
    setIndex((i) => i + 1);
  }
  function restart() {
    setIndex(0);
    setScore(0);
    setResult(null);
  }

  return (
    <LangCtx.Provider value={lang}>
    <section aria-labelledby="praticar" className="mt-12">
      <div aria-hidden className="mb-8 flex items-center justify-center gap-3 text-gold-500">
        <span className="h-px w-16 bg-gold-500/60" /> ✦ <span className="h-px w-16 bg-gold-500/60" />
      </div>
      <h2 id="praticar" className="font-serif text-[1.55rem] font-bold text-navy-800 sm:text-3xl">
        Praticar
      </h2>
      <p className="mt-2 text-[1.0625rem] leading-relaxed text-[#2a2118]">
        Agora coloque a aula em uso: monte frases, escute, escolha e fale. Depois, converse com a IA usando o que aprendeu.
      </p>

      {list.length > 0 && (
        <div className="mt-6 rounded-xl border border-paper-3 bg-[#fbf7ee] p-5 sm:p-6">
          <div className="mb-5 flex items-center gap-3">
            <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-paper-3" role="progressbar" aria-label="Progresso da prática" aria-valuenow={Math.min(index, list.length)} aria-valuemin={0} aria-valuemax={list.length}>
              <div className="h-full rounded-full bg-[#2f6b4f] transition-[width]" style={{ width: `${(Math.min(index, list.length) / list.length) * 100}%` }} />
            </div>
            <span className="text-sm font-semibold text-sepia tabular-nums">
              {Math.min(index + 1, list.length)}/{list.length}
            </span>
          </div>

          {finished ? (
            <div className="py-4 text-center">
              <p className="font-serif text-2xl font-bold text-navy-800">Prática concluída</p>
              <p className="mt-2 text-sepia">
                Você acertou {score} de {list.length}.
              </p>
              <button type="button" onClick={restart} className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-lg border border-paper-3 px-4 font-semibold text-navy-800 hover:bg-paper-2">
                <RotateCcw className="size-4" aria-hidden /> Praticar de novo
              </button>
            </div>
          ) : (
            <ExerciseView key={index} exercise={list[index]} result={result} onAnswer={answer} onNext={next} />
          )}
        </div>
      )}

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        {practice.conversa && <ConversationButton prompt={practice.conversa} />}
        <DuolingoButton />
      </div>
    </section>
    </LangCtx.Provider>
  );
}

const DUOLINGO_WEB = "https://www.duolingo.com/learn";

/**
 * Abre o Duolingo: no celular, o aplicativo (se não estiver instalado, cai no site / loja);
 * no computador, o site em nova aba.
 */
function DuolingoButton() {
  function open(e: React.MouseEvent) {
    const ua = navigator.userAgent;
    if (/Android/i.test(ua)) {
      e.preventDefault();
      window.location.href = `intent://learn#Intent;scheme=duolingo;package=com.duolingo;S.browser_fallback_url=${encodeURIComponent(DUOLINGO_WEB)};end`;
      return;
    }
    if (/iPhone|iPad|iPod/i.test(ua) || (/Macintosh/i.test(ua) && navigator.maxTouchPoints > 1)) {
      e.preventDefault();
      // Tenta o app; se ele não abrir em ~1,5 s (não instalado), segue para o site, que oferece a App Store.
      const fallback = setTimeout(() => {
        if (document.visibilityState === "visible") window.location.href = DUOLINGO_WEB;
      }, 1500);
      document.addEventListener("visibilitychange", () => document.visibilityState === "hidden" && clearTimeout(fallback), { once: true });
      window.location.href = "duolingo://";
    }
    // Computador: segue o link normal (site em nova aba).
  }
  return (
    <a
      href={DUOLINGO_WEB}
      target="_blank"
      rel="noopener noreferrer"
      onClick={open}
      className="flex min-h-14 items-center justify-center gap-2 rounded-xl border border-paper-3 bg-paper-2 px-4 font-semibold text-navy-800 hover:bg-paper-3/60"
    >
      <ExternalLink className="size-5" aria-hidden /> Lição do Duolingo
    </a>
  );
}

function ConversationButton({ prompt }: { prompt: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="rounded-xl bg-navy-800 p-4 text-white sm:col-span-2">
      <p className="flex items-center gap-2 font-display font-bold">
        <MessagesSquare className="size-5 text-gold-500" aria-hidden /> Conversa com IA · 5 minutos
      </p>
      <p className="mt-1 text-sm leading-relaxed text-white/75">
        Abre o ChatGPT com o roteiro da aula de hoje. No celular, toque no ícone de voz do ChatGPT e converse falando.
      </p>
      <div className="mt-3 flex flex-col gap-2 sm:flex-row">
        <a
          href={`https://chatgpt.com/?q=${encodeURIComponent(prompt)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-lg bg-gold-500 px-4 font-semibold text-navy-950 hover:bg-gold-600 hover:text-white"
        >
          Conversar agora <ExternalLink className="size-4" aria-hidden />
        </a>
        <button
          type="button"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(prompt);
              setCopied(true);
              setTimeout(() => setCopied(false), 2000);
            } catch {}
          }}
          className="flex min-h-12 items-center justify-center gap-2 rounded-lg border border-white/25 px-4 text-sm font-semibold hover:bg-white/10"
        >
          <Copy className="size-4" aria-hidden /> {copied ? "Roteiro copiado" : "Copiar roteiro"}
        </button>
      </div>
    </div>
  );
}

function Feedback({ result, correct, onNext }: { result: Result; correct?: string; onNext: () => void }) {
  if (!result) return null;
  return (
    <div className={cn("mt-5 rounded-lg px-4 py-3", result === "certo" ? "bg-success/10 text-success" : "bg-danger/5 text-danger")} role="status">
      <p className="flex items-center gap-2 font-bold">
        {result === "certo" ? <Check className="size-5" aria-hidden /> : <X className="size-5" aria-hidden />}
        {result === "certo" ? "Muito bem!" : "Quase."}
      </p>
      {correct && <p className="mt-1 text-[15px] text-[#2a2118]">{correct}</p>}
      <button type="button" onClick={onNext} className="mt-3 min-h-12 w-full rounded-lg bg-navy-800 font-semibold text-white hover:bg-navy-700">
        Continuar
      </button>
    </div>
  );
}

function ExerciseView({ exercise, result, onAnswer, onNext }: { exercise: Exercise; result: Result; onAnswer: (ok: boolean) => void; onNext: () => void }) {
  const L = useContext(LangCtx);
  switch (exercise.tipo) {
    case "montar":
      return (
        <WordBuilder
          label={`Monte a frase em ${L.name}`}
          prompt={<p className="font-serif text-xl text-navy-800">{exercise.pt}</p>}
          answer={exercise.en}
          extras={exercise.extras}
          result={result}
          onAnswer={onAnswer}
          onNext={onNext}
        />
      );
    case "ouvir":
      return (
        <WordBuilder
          label="Escute e monte o que ouviu"
          prompt={
            <div className="flex gap-2">
              <button type="button" onClick={() => speak(exercise.en, 0.92, L.tts)} className="flex size-14 items-center justify-center rounded-xl bg-navy-800 text-white hover:bg-navy-700" aria-label="Ouvir a frase">
                <Volume2 className="size-7" aria-hidden />
              </button>
              <button type="button" onClick={() => speak(exercise.en, 0.6, L.tts)} className="flex h-14 items-center rounded-xl border border-paper-3 px-3 text-sm font-semibold text-navy-800 hover:bg-paper-2" aria-label="Ouvir devagar">
                devagar
              </button>
            </div>
          }
          answer={exercise.en}
          reveal={`${exercise.en} — ${exercise.pt}`}
          result={result}
          onAnswer={onAnswer}
          onNext={onNext}
        />
      );
    case "escolher":
      return <Choice exercise={exercise} result={result} onAnswer={onAnswer} onNext={onNext} />;
    case "falar":
      return <Speak exercise={exercise} result={result} onAnswer={onAnswer} onNext={onNext} />;
  }
}

function WordBuilder({
  label, prompt, answer, extras = [], reveal, result, onAnswer, onNext,
}: {
  label: string; prompt: React.ReactNode; answer: string; extras?: string[]; reveal?: string; result: Result; onAnswer: (ok: boolean) => void; onNext: () => void;
}) {
  const bank = useMemo(() => shuffle([...tokens(answer), ...extras].map((w, i) => ({ w, i })), answer), [answer, extras]);
  const [picked, setPicked] = useState<number[]>([]);
  const built = picked.map((i) => bank.find((b) => b.i === i)!.w).join(" ");

  return (
    <div>
      <p className="text-xs font-bold tracking-[0.14em] text-wine uppercase">{label}</p>
      <div className="mt-3">{prompt}</div>
      <div className="mt-5 flex min-h-16 flex-wrap content-start gap-2 border-b-2 border-paper-3 pb-3" aria-label="Sua frase">
        {picked.map((i) => (
          <button key={i} type="button" disabled={!!result} onClick={() => setPicked((p) => p.filter((x) => x !== i))} className="min-h-11 rounded-lg border border-navy-800/30 bg-white px-3 text-[17px] font-medium text-navy-800 shadow-[0_2px_0_rgba(24,54,83,.25)]">
            {bank.find((b) => b.i === i)!.w}
          </button>
        ))}
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        {bank.map((b) => {
          const used = picked.includes(b.i);
          return (
            <button
              key={b.i}
              type="button"
              disabled={used || !!result}
              onClick={() => setPicked((p) => [...p, b.i])}
              className={cn(
                "min-h-11 rounded-lg border px-3 text-[17px] font-medium transition",
                used ? "border-paper-3 bg-paper-3/50 text-transparent" : "border-paper-3 bg-white text-[#2a2118] shadow-[0_2px_0_rgba(138,116,86,.35)] hover:bg-paper-2",
              )}
            >
              {b.w}
            </button>
          );
        })}
      </div>
      {!result && (
        <button
          type="button"
          disabled={!picked.length}
          onClick={() => onAnswer(normalize(built) === normalize(answer))}
          className="mt-5 min-h-12 w-full rounded-lg bg-[#2f6b4f] font-semibold text-white disabled:opacity-40"
        >
          Verificar
        </button>
      )}
      <Feedback result={result} correct={result === "errado" ? `Resposta: ${reveal ?? answer}` : reveal} onNext={onNext} />
    </div>
  );
}

function Choice({ exercise, result, onAnswer, onNext }: { exercise: Extract<Exercise, { tipo: "escolher" }>; result: Result; onAnswer: (ok: boolean) => void; onNext: () => void }) {
  const [chosen, setChosen] = useState<number | null>(null);
  return (
    <div>
      <p className="text-xs font-bold tracking-[0.14em] text-wine uppercase">Escolha a melhor opção</p>
      <p className="mt-3 font-serif text-xl text-navy-800">{exercise.pergunta}</p>
      <div className="mt-4 space-y-2">
        {exercise.opcoes.map((o, i) => (
          <button
            key={i}
            type="button"
            disabled={!!result}
            onClick={() => setChosen(i)}
            className={cn(
              "flex min-h-12 w-full items-center rounded-lg border-2 px-4 py-2 text-left text-[17px]",
              result && i === exercise.correta ? "border-success bg-success/10" : chosen === i ? "border-navy-800 bg-white" : "border-paper-3 bg-white hover:bg-paper-2",
            )}
          >
            {o}
          </button>
        ))}
      </div>
      {!result && (
        <button type="button" disabled={chosen === null} onClick={() => onAnswer(chosen === exercise.correta)} className="mt-5 min-h-12 w-full rounded-lg bg-[#2f6b4f] font-semibold text-white disabled:opacity-40">
          Verificar
        </button>
      )}
      <Feedback result={result} correct={exercise.explicacao} onNext={onNext} />
    </div>
  );
}

type RecognitionAlt = { transcript: string; confidence?: number };
type RecognitionEvent = { resultIndex: number; results: ArrayLike<ArrayLike<RecognitionAlt> & { isFinal: boolean }> };
type Recognition = {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  continuous: boolean;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((e: RecognitionEvent) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
};

/** Formas por extenso, para comparar "I'm" com "I am", "10" com "ten" etc. */
const EXPAND: Record<string, string> = {
  "i'm": "i am", "you're": "you are", "he's": "he is", "she's": "she is", "it's": "it is", "we're": "we are", "they're": "they are",
  "that's": "that is", "what's": "what is", "where's": "where is", "there's": "there is", "let's": "let us",
  "don't": "do not", "doesn't": "does not", "didn't": "did not", "isn't": "is not", "aren't": "are not", "wasn't": "was not",
  "can't": "can not", "cannot": "can not", "won't": "will not", "wouldn't": "would not", "i'll": "i will", "i'd": "i would",
  "i've": "i have", "you've": "you have", "we've": "we have", "o'clock": "oclock",
};
const NUM_FR = ["zero", "un", "deux", "trois", "quatre", "cinq", "six", "sept", "huit", "neuf", "dix", "onze", "douze", "treize", "quatorze", "quinze", "seize", "dix sept", "dix huit", "dix neuf", "vingt"];
const NUM = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen", "twenty"];
const speechWords = (s: string, fr = false) =>
  normalize(s.replace(/-/g, " "))
    .split(" ")
    .flatMap((w) => ((fr ? undefined : EXPAND[w]) ?? (/^\d+$/.test(w) && Number(w) <= 20 ? (fr ? NUM_FR : NUM)[Number(w)] : w)).split(" "))
    .map((w) => w.replace(/'s$/, "").replace(/'/g, ""))
    .filter(Boolean);

/** Distância de edição pequena: tolera sotaque ("tree" × "three", "work" × "works"). */
function close(a: string, b: string) {
  if (a === b) return true;
  if (Math.min(a.length, b.length) < 3) return false;
  const dp: number[][] = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array<number>(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++) dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return dp[a.length][b.length] <= (Math.max(a.length, b.length) >= 6 ? 2 : 1);
}

/** Quanto da frase-alvo apareceu no que foi dito (0 a 1). */
function matchScore(target: string, said: string, fr = false) {
  const t = speechWords(target, fr);
  const pool = speechWords(said, fr);
  let hits = 0;
  for (const w of t) {
    const k = pool.findIndex((p) => close(w, p));
    if (k >= 0) {
      hits++;
      pool.splice(k, 1);
    }
  }
  return t.length ? hits / t.length : 0;
}

const PASS = 0.7;
const MAX_TRIES = 3;
const ERRORS: Record<string, string> = {
  "not-allowed": "O navegador bloqueou o microfone. Libere o acesso ao microfone nas configurações do site e tente de novo.",
  "service-not-allowed": "O reconhecimento de voz não está disponível aqui. No iPhone use o Safari; no Android e no computador, o Chrome.",
  "no-speech": "Não ouvi nada. Toque de novo e fale logo em seguida, perto do microfone.",
  "audio-capture": "Não encontrei um microfone. Confira se ele está conectado e liberado.",
  network: "Sem conexão com o serviço de voz. Verifique a internet e tente de novo.",
};

function Speak({ exercise, result, onAnswer, onNext }: { exercise: Extract<Exercise, { tipo: "falar" }>; result: Result; onAnswer: (ok: boolean) => void; onNext: () => void }) {
  const [supported, setSupported] = useState(true);
  const [listening, setListening] = useState(false);
  const [heard, setHeard] = useState<string | null>(null);
  const [score, setScore] = useState<number | null>(null);
  const [tries, setTries] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const rec = useRef<Recognition | null>(null);
  const best = useRef<{ text: string; score: number }>({ text: "", score: 0 });
  const L = useContext(LangCtx);
  const fr = L.tts.startsWith("fr");

  useEffect(() => {
    const w = window as unknown as { SpeechRecognition?: new () => Recognition; webkitSpeechRecognition?: new () => Recognition };
    const Ctor = w.SpeechRecognition ?? w.webkitSpeechRecognition;
    if (!Ctor) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- detecção única de recurso do navegador
      setSupported(false);
      return;
    }
    const r = new Ctor();
    r.lang = L.tts;
    r.interimResults = true; // mostra o texto enquanto a pessoa fala
    r.maxAlternatives = 5; // compara todas as interpretações do reconhecedor
    r.continuous = false;
    rec.current = r;
    return () => r.abort();
  }, [L.tts]);

  function listen() {
    const r = rec.current;
    if (!r) return;
    best.current = { text: "", score: 0 };
    setError(null);
    setHeard(null);
    setScore(null);
    r.onresult = (e) => {
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const res = e.results[i];
        for (let k = 0; k < res.length; k++) {
          const text = res[k].transcript;
          const sc = matchScore(exercise.en, text, fr);
          if (sc >= best.current.score) best.current = { text, score: sc };
        }
        setHeard(best.current.text || res[0].transcript);
      }
    };
    r.onerror = (e) => {
      setListening(false);
      if (e.error !== "aborted") setError(ERRORS[e.error] ?? "Não consegui ouvir direito. Tente de novo.");
    };
    r.onend = () => {
      setListening(false);
      const { text, score: sc } = best.current;
      if (!text) return;
      setScore(sc);
      const n = tries + 1;
      setTries(n);
      if (sc >= PASS) onAnswer(true);
      else if (n >= MAX_TRIES) onAnswer(false);
    };
    setListening(true);
    try {
      r.start();
    } catch {
      setListening(false);
    }
  }

  const pct = score === null ? null : Math.round(score * 100);
  return (
    <div>
      <p className="text-xs font-bold tracking-[0.14em] text-wine uppercase">Fale em voz alta</p>
      <p className="mt-3 font-serif text-xl text-navy-800" lang={L.tts.slice(0, 2)}>
        {exercise.en}
      </p>
      <p className="mt-1 text-sepia">{exercise.pt}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" onClick={() => speak(exercise.en, 0.92, L.tts)} className="flex min-h-12 items-center gap-2 rounded-lg border border-paper-3 bg-white px-4 font-semibold text-navy-800 hover:bg-paper-2">
          <Volume2 className="size-5" aria-hidden /> Ouvir
        </button>
        <button type="button" onClick={() => speak(exercise.en, 0.7, L.tts)} className="flex min-h-12 items-center gap-2 rounded-lg border border-paper-3 bg-white px-4 font-semibold text-navy-800 hover:bg-paper-2">
          <Volume2 className="size-5" aria-hidden /> Devagar
        </button>
      </div>
      {!result &&
        (supported ? (
          <>
            <button
              type="button"
              onClick={() => (listening ? rec.current?.stop() : listen())}
              className={cn("mt-5 flex min-h-14 w-full items-center justify-center gap-2 rounded-lg font-semibold text-white", listening ? "animate-pulse bg-wine" : "bg-[#2f6b4f]")}
            >
              <Mic className="size-5" aria-hidden /> {listening ? "Ouvindo… toque para terminar" : tries ? `Tentar de novo (${tries}/${MAX_TRIES})` : "Tocar e falar"}
            </button>
            <p className="mt-2 text-center text-xs text-sepia">Fale com calma, a frase inteira, perto do microfone. Sotaque não é problema.</p>
            {tries > 0 && (
              <button type="button" onClick={() => onAnswer(true)} className="mt-2 min-h-11 w-full rounded-lg text-sm font-semibold text-sepia hover:bg-paper-2">
                O reconhecimento falhou, mas eu falei — seguir
              </button>
            )}
          </>
        ) : (
          <div className="mt-5">
            <p className="text-sm text-sepia">Este navegador não reconhece voz (no iPhone, use o Safari; no Android e no computador, o Chrome). Leia a frase em voz alta e siga.</p>
            <button type="button" onClick={() => onAnswer(true)} className="mt-3 min-h-12 w-full rounded-lg bg-[#2f6b4f] font-semibold text-white">
              Falei em voz alta
            </button>
          </div>
        ))}
      {heard && (
        <p className="mt-3 text-sm text-sepia" lang={L.tts.slice(0, 2)}>
          Entendi: “{heard}”{pct !== null && ` · ${pct}% da frase`}
        </p>
      )}
      {error && <p className="mt-3 rounded-lg bg-danger/10 px-3 py-2 text-sm text-danger">{error}</p>}
      {!result && pct !== null && pct < PASS * 100 && tries < MAX_TRIES && (
        <p className="mt-2 text-sm text-sepia">Quase lá! Ouça de novo (pode usar o botão Devagar) e repita a frase inteira.</p>
      )}
      <Feedback result={result} correct={result === "errado" ? "Tente de novo depois, com calma. Ouça e repita frase por frase." : undefined} onNext={onNext} />
    </div>
  );
}
