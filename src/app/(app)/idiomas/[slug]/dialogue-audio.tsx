"use client";

import { useEffect, useRef, useState } from "react";
import { Headphones, Pause, Play, Repeat, Volume2 } from "lucide-react";
import { cn } from "@/lib/cn";

export type DialogueLine = { quem: string; en: string; pt: string };

function voicesFor(lang = "en") {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return [];
  return window.speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().startsWith(lang));
}

function speak(text: string, opts: { rate?: number; voice?: SpeechSynthesisVoice | null; lang?: string } = {}) {
  return new Promise<void>((resolve) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return resolve();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = opts.voice?.lang ?? opts.lang ?? "en-US";
    u.rate = opts.rate ?? 0.92;
    if (opts.voice) u.voice = opts.voice;
    u.onend = () => resolve();
    u.onerror = () => resolve();
    window.speechSynthesis.speak(u);
  });
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * "Escuta primeiro": o diálogo da aula em áudio (voz do navegador), com uma voz por personagem.
 * Modos: ouvir tudo, ouvir frase por frase e shadowing (ouve, pausa para repetir, segue).
 */
export function DialogueAudio({ lines, tts = "en-US" }: { lines: DialogueLine[]; tts?: string }) {
  const [playing, setPlaying] = useState<"tudo" | "shadowing" | null>(null);
  const [current, setCurrent] = useState<number | null>(null);
  const [showText, setShowText] = useState(false);
  const [slow, setSlow] = useState(false);
  const stop = useRef(false);
  const speakers = [...new Set(lines.map((l) => l.quem))];

  useEffect(() => () => window.speechSynthesis?.cancel(), []);

  const voiceOf = (quem: string) => {
    const vs = voicesFor(tts.slice(0, 2));
    if (!vs.length) return null;
    return vs[speakers.indexOf(quem) % vs.length] ?? null;
  };

  async function run(mode: "tudo" | "shadowing") {
    stop.current = false;
    setPlaying(mode);
    for (let i = 0; i < lines.length; i++) {
      if (stop.current) break;
      setCurrent(i);
      await speak(lines[i].en, { rate: slow ? 0.7 : 0.92, voice: voiceOf(lines[i].quem), lang: tts });
      if (stop.current) break;
      // Shadowing: pausa proporcional ao tamanho da frase para você repetir em voz alta.
      await wait(mode === "shadowing" ? 900 + lines[i].en.split(" ").length * 420 : 350);
    }
    setPlaying(null);
    setCurrent(null);
  }

  function halt() {
    stop.current = true;
    window.speechSynthesis?.cancel();
    setPlaying(null);
    setCurrent(null);
  }

  return (
    <section aria-labelledby="escuta" className="my-8 rounded-xl border-2 border-[#2f6b4f]/40 bg-[#eef6f1] p-5 sm:p-6">
      <p className="flex items-center gap-2 text-xs font-bold tracking-[0.2em] text-[#2f6b4f] uppercase">
        <Headphones className="size-4" aria-hidden /> Passo 1 · Escuta primeiro
      </p>
      <h2 id="escuta" className="mt-1 font-serif text-2xl font-bold text-navy-800">
        Ouça o diálogo antes de ler
      </h2>
      <p className="mt-1 text-sm leading-relaxed text-[#2a2118]">
        Ouça uma vez sem ler e tente entender a ideia geral. Depois ative o texto, ouça de novo e faça o shadowing: repita
        cada frase em voz alta, logo depois do áudio, imitando o ritmo.
      </p>

      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        {playing ? (
          <button type="button" onClick={halt} className="flex min-h-12 items-center justify-center gap-2 rounded-lg bg-wine px-4 font-semibold text-white sm:col-span-2">
            <Pause className="size-5" aria-hidden /> Parar
          </button>
        ) : (
          <>
            <button type="button" onClick={() => run("tudo")} className="flex min-h-12 items-center justify-center gap-2 rounded-lg bg-[#2f6b4f] px-4 font-semibold text-white">
              <Play className="size-5" aria-hidden /> Ouvir o diálogo
            </button>
            <button type="button" onClick={() => run("shadowing")} className="flex min-h-12 items-center justify-center gap-2 rounded-lg bg-navy-800 px-4 font-semibold text-white">
              <Repeat className="size-5" aria-hidden /> Shadowing (ouvir e repetir)
            </button>
          </>
        )}
      </div>
      <div className="mt-3 flex flex-wrap gap-4 text-sm text-[#2a2118]">
        <label className="flex min-h-10 items-center gap-2">
          <input type="checkbox" checked={showText} onChange={(e) => setShowText(e.target.checked)} className="size-5 accent-[#2f6b4f]" /> Mostrar o texto
        </label>
        <label className="flex min-h-10 items-center gap-2">
          <input type="checkbox" checked={slow} onChange={(e) => setSlow(e.target.checked)} className="size-5 accent-[#2f6b4f]" /> Mais devagar
        </label>
      </div>

      <ol className="mt-3 space-y-2">
        {lines.map((l, i) => (
          <li key={i} className={cn("flex gap-3 rounded-lg p-2 transition-colors", current === i && "bg-white shadow")}>
            <button
              type="button"
              onClick={() => speak(l.en, { rate: slow ? 0.7 : 0.92, voice: voiceOf(l.quem), lang: tts })}
              aria-label={`Ouvir a fala ${i + 1}`}
              className="flex size-10 shrink-0 items-center justify-center rounded-full bg-white text-[#2f6b4f] ring-1 ring-[#2f6b4f]/30"
            >
              <Volume2 className="size-5" aria-hidden />
            </button>
            <div className="min-w-0 text-[1.02rem] leading-relaxed">
              <span className="font-bold text-navy-800">{l.quem}: </span>
              {showText ? (
                <>
                  <span className="text-[#2a2118]" lang={tts.slice(0, 2)}>{l.en}</span>
                  <span className="block text-sm text-sepia italic">{l.pt}</span>
                </>
              ) : (
                <span className="text-sepia">• • • (ative &ldquo;Mostrar o texto&rdquo; depois da primeira escuta)</span>
              )}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
