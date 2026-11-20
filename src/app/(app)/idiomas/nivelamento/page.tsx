import type { Metadata } from "next";
import { getSessionContext } from "@/lib/auth";
import { withUser } from "@/lib/db";
import { publicQuestions } from "@/lib/ingles/nivelamento";
import { LEVELS } from "@/lib/ingles/niveis";
import { PageHeader } from "@/components/ui";
import { PlacementQuiz } from "./placement-quiz";

export const metadata: Metadata = { title: "Teste de nível de inglês" };

export default async function NivelamentoPage({ searchParams }: { searchParams: Promise<{ inicio?: string }> }) {
  const ctx = await getSessionContext();
  const firstSetup = (await searchParams).inicio === "1";
  const [e] = await withUser(ctx.userId, (tx) => tx<{ level: number }[]>`select level from public.english_enrollment where user_id = ${ctx.userId}`);
  const current = e ? { level: e.level, cefr: LEVELS.find((l) => l.n === e.level)?.cefr ?? "" } : null;
  return (
    <div className="mx-auto max-w-2xl">
      {firstSetup && (
        <p className="mb-4 flex items-center gap-3 rounded-2xl border-2 border-[#1f8a4c]/40 bg-[#f2fbf5] p-4 text-sm text-[#16683a]">
          <span className="text-2xl" aria-hidden>
            🎉
          </span>
          <span>
            <strong>Rotina montada!</strong> Último passo antes de começar: como você escolheu inglês, faça o teste de proficiência para o curso começar no
            seu nível.
          </span>
        </p>
      )}
      <PageHeader
        eyebrow="Aviks English"
        title="Teste rápido de nível"
        description="Descubra em que nível do curso você deve começar. Responda com sinceridade: errar aqui só ajuda a começar no lugar certo."
      />
      <PlacementQuiz questions={publicQuestions()} current={current} />
    </div>
  );
}
