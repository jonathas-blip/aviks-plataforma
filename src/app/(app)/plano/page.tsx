import type { Metadata } from "next";
import { getSessionContext } from "@/lib/auth";
import { AREAS, AREA_INFO, getStudyPlan } from "@/lib/data/plano";
import { PageHeader } from "@/components/ui";
import { PlanForm } from "./plan-form";

export const metadata: Metadata = { title: "Meu plano de estudo" };

export default async function PlanoPage() {
  const ctx = await getSessionContext();
  const plan = await getStudyPlan(ctx.userId);
  const initial = plan ?? Object.fromEntries(AREAS.map((a) => [a, AREA_INFO[a].defaultMinutes]));
  const fields = AREAS.map((a) => ({ key: a, label: AREA_INFO[a].label, description: AREA_INFO[a].description }));

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader
        eyebrow={plan ? "Configurações" : "Primeiro acesso"}
        title={plan ? "Meu plano de estudo" : "Quanto tempo você vai dedicar por dia?"}
        description={
          plan
            ? "Ajuste o tempo diário de cada seção. A mudança vale a partir de agora."
            : "Divida seu tempo diário entre as 4 seções. Todo dia a tela inicial mostra o que estudar em cada uma. Ao concluir, a seção avança no dia seguinte; se não der, o conteúdo se repete."
        }
      />
      <PlanForm fields={fields} initial={initial as Record<(typeof AREAS)[number], number>} firstTime={!plan} />
    </div>
  );
}
