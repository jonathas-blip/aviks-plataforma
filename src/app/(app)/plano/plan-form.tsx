"use client";

import { useActionState, useState } from "react";
import { Check, Clock, Lightbulb, Loader2, Lock, Minus, Plus, Sparkles } from "lucide-react";
import { cn } from "@/lib/cn";
import { COURSES, COURSE_SWITCH_PRICE, IDEAL_MINUTES, LANGUAGES, ROUTINE, ROUTINE_KEYS, fmtMinutes, suggestRoutine, type RoutineKey } from "@/lib/rotina";
import { savePlan, type PlanState } from "./actions";

const PRESETS = [30, 45, 60, 90, 120, 150, 180];

export function PlanForm({
  initial,
  initialAvailable,
  initialCourse,
  initialLanguage,
  firstTime,
}: {
  initial: Record<RoutineKey, number>;
  initialAvailable: number;
  initialCourse: string;
  initialLanguage: string;
  firstTime: boolean;
}) {
  const [state, action, pending] = useActionState<PlanState, FormData>(savePlan, {});
  const [course, setCourse] = useState(initialCourse);
  const [language, setLanguage] = useState(initialLanguage);
  const [available, setAvailable] = useState(initialAvailable);
  const [values, setValues] = useState(initial);
  const [touched, setTouched] = useState(!firstTime);

  const used = ROUTINE_KEYS.reduce((s, k) => s + values[k], 0);
  const left = available - used;
  const chosen = ROUTINE_KEYS.filter((k) => values[k] > 0).length;
  const over = left < 0;

  function changeAvailable(m: number) {
    const v = Number.isFinite(m) ? Math.max(0, Math.min(720, Math.round(m))) : 0;
    setAvailable(v);
    // Enquanto a pessoa não mexe nas seções, a sugestão acompanha o tempo informado.
    if (!touched) setValues(suggestRoutine(v));
  }

  function toggle(k: RoutineKey) {
    setTouched(true);
    setValues((v) => ({ ...v, [k]: v[k] > 0 ? 0 : ROUTINE[k].min }));
  }

  function step(k: RoutineKey, delta: number) {
    setTouched(true);
    setValues((v) => ({ ...v, [k]: Math.max(ROUTINE[k].min, Math.min(240, v[k] + delta)) }));
  }

  function fullRoutine() {
    setTouched(true);
    setAvailable((a) => Math.max(a, IDEAL_MINUTES));
    setValues(Object.fromEntries(ROUTINE_KEYS.map((k) => [k, Math.max(values[k], ROUTINE[k].min)])) as Record<RoutineKey, number>);
  }

  return (
    <form action={action} className="space-y-6">
      <input type="hidden" name="course" value={course} />
      <input type="hidden" name="language" value={language} />
      {/* 1. Tempo disponível */}
      <section className="rounded-2xl border border-line bg-surface p-4 shadow-sm sm:p-5">
        <h2 className="flex items-center gap-2 font-display text-lg font-bold text-navy-800">
          <span className="flex size-7 items-center justify-center rounded-full bg-navy-800 text-sm text-white">1</span>
          Quanto tempo você tem por dia?
        </h2>
        <div className="mt-4 flex flex-wrap gap-2">
          {PRESETS.map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => changeAvailable(m)}
              aria-pressed={available === m}
              className={cn(
                "min-h-11 rounded-full border px-4 text-sm font-semibold transition-colors",
                available === m ? "border-navy-800 bg-navy-800 text-white" : "border-line bg-canvas text-navy-800 hover:border-navy-700",
              )}
            >
              {fmtMinutes(m)}
            </button>
          ))}
        </div>
        <label className="mt-3 flex items-center gap-3 text-sm text-ink-soft">
          Outro tempo:
          <input
            type="number"
            name="available"
            min={10}
            max={720}
            step={5}
            inputMode="numeric"
            value={available || ""}
            onChange={(e) => changeAvailable(e.target.valueAsNumber)}
            className="min-h-11 w-24 rounded-lg border border-line bg-canvas px-2 text-center text-base font-semibold text-navy-800 focus:border-navy-700 focus:outline-none"
            aria-label="Minutos disponíveis por dia"
          />
          min
        </label>

        <div className="mt-4 flex flex-wrap items-center gap-3 rounded-xl bg-gold-100 px-4 py-3">
          <Sparkles className="size-5 shrink-0 text-gold-600" aria-hidden />
          <p className="min-w-0 flex-1 text-sm text-navy-800">
            <strong>Rotina ideal:</strong> as 6 seções no tempo mínimo somam <strong>{fmtMinutes(IDEAL_MINUTES)}</strong> por dia e dão acesso ao conteúdo completo.
          </p>
          <button type="button" onClick={fullRoutine} className="min-h-10 rounded-lg bg-navy-800 px-3 text-sm font-semibold text-white hover:bg-navy-700">
            Quero a rotina completa
          </button>
        </div>
      </section>

      {/* 2. Seções */}
      <section>
        <h2 className="flex items-center gap-2 font-display text-lg font-bold text-navy-800">
          <span className="flex size-7 items-center justify-center rounded-full bg-navy-800 text-sm text-white">2</span>
          Escolha as seções que cabem no seu dia
        </h2>
        <p className="mt-1 text-sm text-ink-soft">Cada seção tem um tempo mínimo. Você pode dar mais tempo, nunca menos.</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {ROUTINE_KEYS.map((k) => {
            const info = ROUTINE[k];
            const on = values[k] > 0;
            const fits = on || info.min <= left;
            return (
              <div
                key={k}
                className={cn(
                  "flex flex-col rounded-2xl border-2 bg-surface p-4 transition-colors",
                  on ? "border-[#1f8a4c] bg-[#f2fbf5]" : fits ? "border-line" : "border-line opacity-60",
                )}
              >
                <input type="hidden" name={k} value={values[k]} />
                <button type="button" onClick={() => toggle(k)} disabled={!fits} aria-pressed={on} className="flex items-start gap-3 text-left disabled:cursor-not-allowed">
                  <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-mist text-2xl" aria-hidden>
                    {info.emoji}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold text-navy-800">{info.short}</span>
                    <span className="mt-0.5 block text-xs leading-snug text-ink-soft">{info.description}</span>
                    <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-mist px-2 py-0.5 text-[11px] font-semibold text-ink-soft">
                      <Clock className="size-3" aria-hidden /> mínimo {info.min} min
                    </span>
                  </span>
                  <span
                    className={cn(
                      "flex size-7 shrink-0 items-center justify-center rounded-full border-2",
                      on ? "border-[#1f8a4c] bg-[#1f8a4c] text-white" : "border-line text-transparent",
                    )}
                    aria-hidden
                  >
                    {fits ? <Check className="size-4" /> : <Lock className="size-3.5 text-ink-soft" />}
                  </span>
                </button>
                {on ? (
                  <div className="mt-3 flex items-center justify-between gap-2 border-t border-[#1f8a4c]/20 pt-3">
                    <span className="text-sm text-ink-soft">Tempo por dia</span>
                    <span className="flex items-center gap-1">
                      <button type="button" onClick={() => step(k, -5)} disabled={values[k] <= info.min} className="flex size-10 items-center justify-center rounded-lg border border-line bg-white disabled:opacity-40" aria-label={`Menos 5 minutos em ${info.short}`}>
                        <Minus className="size-4" aria-hidden />
                      </button>
                      <span className="w-16 text-center font-display text-lg font-bold text-navy-800 tabular-nums">{values[k]} min</span>
                      <button type="button" onClick={() => step(k, 5)} className="flex size-10 items-center justify-center rounded-lg border border-line bg-white" aria-label={`Mais 5 minutos em ${info.short}`}>
                        <Plus className="size-4" aria-hidden />
                      </button>
                    </span>
                  </div>
                ) : (
                  !fits && <p className="mt-2 text-xs font-semibold text-ink-soft">Precisa de mais {info.min - Math.max(left, 0)} min livres no seu dia.</p>
                )}
                {on && (k === "financeiro" || k === "idiomas") && (
                  <fieldset className="mt-3 border-t border-[#1f8a4c]/20 pt-3">
                    <legend className="text-xs font-semibold text-navy-800">{k === "financeiro" ? "Escolha o seu curso (um por vez)" : "Escolha o idioma (um por vez)"}</legend>
                    <div className="mt-2 space-y-1.5">
                      {(k === "financeiro" ? COURSES : LANGUAGES).map((o) => {
                        const selected = (k === "financeiro" ? course : language) === o.slug;
                        return (
                          <button
                            key={o.slug}
                            type="button"
                            disabled={!o.ativo}
                            aria-pressed={selected}
                            onClick={() => (k === "financeiro" ? setCourse(o.slug) : setLanguage(o.slug))}
                            className={cn(
                              "flex min-h-11 w-full items-center gap-2 rounded-xl border px-3 text-left text-sm",
                              selected ? "border-[#1f8a4c] bg-white font-semibold text-navy-800" : "border-line bg-white/60 text-ink",
                              !o.ativo && "cursor-not-allowed opacity-60",
                            )}
                          >
                            <span aria-hidden>{o.emoji}</span>
                            <span className="flex-1">{o.nome}</span>
                            {o.ativo ? (
                              selected && <Check className="size-4 text-[#1f8a4c]" aria-hidden />
                            ) : (
                              <span className="rounded-full bg-mist px-2 py-0.5 text-[11px] font-semibold text-ink-soft">em breve</span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                    {k === "idiomas" && !firstTime && language !== initialLanguage && (
                      <p className="mt-2 rounded-lg bg-gold-100 px-3 py-2 text-xs text-navy-800">
                        Trocar de idioma custa <strong>{COURSE_SWITCH_PRICE} Vicoins</strong> se você já fez aulas do idioma atual. O progresso de cada
                        idioma fica guardado e, se voltar, você continua de onde parou.
                      </p>
                    )}
                    {k === "financeiro" && !firstTime && course !== initialCourse && (
                      <p className="mt-2 rounded-lg bg-gold-100 px-3 py-2 text-xs text-navy-800">
                        Trocar de curso custa <strong>{COURSE_SWITCH_PRICE} Vicoins</strong>. O progresso do curso atual fica guardado e, se voltar, você
                        continua de onde parou.
                      </p>
                    )}
                  </fieldset>
                )}
              </div>
            );
          })}
        </div>
      </section>

      <p className="flex items-start gap-3 rounded-2xl border border-line bg-surface p-4 text-sm leading-relaxed text-ink-soft">
        <Lightbulb className="mt-0.5 size-5 shrink-0 text-gold-600" aria-hidden />
        <span>
          <strong className="text-navy-800">Você não precisa fazer tudo de uma vez.</strong> Faça cada seção no momento do dia que preferir: o News no café da manhã, o
          inglês no almoço, o treino e a leitura à noite. O painel mostra o que falta.
          {values.idiomas > 0 && firstTime && ` Ao salvar, você faz o teste rápido de nível de ${language === "frances" ? "francês" : "inglês"} (cerca de 10 minutos) para começar no nível certo.`}
        </span>
      </p>

      {state.error && (
        <p role="alert" className="rounded-lg border border-danger/30 bg-danger/5 px-3 py-2 text-sm text-danger">
          {state.error}
        </p>
      )}

      {/* Resumo fixo */}
      <div className="sticky bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-20 rounded-2xl bg-navy-900/95 px-4 py-3 text-white shadow-xl backdrop-blur">
        <div className="flex items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="text-xs text-white/70">
              {chosen} {chosen === 1 ? "seção" : "seções"} · {over ? <span className="font-semibold text-orange-300">passou {fmtMinutes(-left)}</span> : `sobram ${fmtMinutes(left)}`}
            </p>
            <p className="font-display text-lg leading-tight font-bold tabular-nums">
              {fmtMinutes(used)} <span className="text-sm font-normal text-white/70">de {fmtMinutes(available)}</span>
            </p>
            <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/15">
              <div className={cn("h-full rounded-full", over ? "bg-orange-400" : "bg-gold-500")} style={{ width: `${Math.min(100, available ? (used / available) * 100 : 0)}%` }} />
            </div>
          </div>
          <button
            type="submit"
            disabled={pending || over || chosen === 0}
            className="flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-gold-500 px-5 text-sm font-bold text-navy-950 hover:bg-gold-600 disabled:opacity-60"
          >
            {pending && <Loader2 className="size-5 animate-spin" aria-hidden />}
            {firstTime ? "Montar minha rotina" : "Salvar rotina"}
          </button>
        </div>
      </div>
    </form>
  );
}
