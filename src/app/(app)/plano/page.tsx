import type { Metadata } from "next";
import { getSessionContext } from "@/lib/auth";
import { getStudyPlan } from "@/lib/data/plano";
import { ROUTINE, ROUTINE_KEYS, suggestRoutine, type RoutineKey } from "@/lib/rotina";
import { PageHeader } from "@/components/ui";
import { PlanForm } from "./plan-form";

export const metadata: Metadata = { title: "Minha rotina" };

const FIRST_AVAILABLE = 60;

export default async function PlanoPage() {
  const ctx = await getSessionContext();
  const plan = await getStudyPlan(ctx.userId);

  let initial: Record<RoutineKey, number>;
  let available: number;
  if (plan) {
    // Seções já escolhidas nunca ficam abaixo do mínimo atual.
    initial = Object.fromEntries(ROUTINE_KEYS.map((k) => [k, plan[k] > 0 ? Math.max(plan[k], ROUTINE[k].min) : 0])) as Record<RoutineKey, number>;
    const total = ROUTINE_KEYS.reduce((s, k) => s + initial[k], 0);
    available = Math.max(plan.available ?? 0, total);
  } else {
    initial = suggestRoutine(FIRST_AVAILABLE);
    available = FIRST_AVAILABLE;
  }

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader
        eyebrow={plan ? "Configurações" : "Primeiro acesso"}
        title={plan ? "Minha rotina" : "Vamos montar a sua rotina"}
        description={
          plan
            ? "Ajuste seu tempo disponível e as seções da rotina. A mudança vale a partir de agora."
            : "Diga quanto tempo você tem por dia e escolha as seções que cabem nele. Todo dia o painel mostra o que fazer em cada uma: concluiu, avança; não deu, o conteúdo se repete no dia seguinte."
        }
      />
      <PlanForm
        initial={initial}
        initialAvailable={available}
        initialCourse={plan?.course ?? "formacao-cfo"}
        initialLanguage={plan?.language ?? "ingles"}
        firstTime={!plan}
      />
    </div>
  );
}
