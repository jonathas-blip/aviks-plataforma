import type { Metadata } from "next";
import { getSessionContext } from "@/lib/auth";
import { withUser } from "@/lib/db";
import { publicQuestions } from "@/lib/ingles/nivelamento";
import { LEVELS } from "@/lib/ingles/niveis";
import { PageHeader } from "@/components/ui";
import { PlacementQuiz } from "./placement-quiz";

export const metadata: Metadata = { title: "Teste de nível de inglês" };

export default async function NivelamentoPage() {
  const ctx = await getSessionContext();
  const [e] = await withUser(ctx.userId, (tx) => tx<{ level: number }[]>`select level from public.english_enrollment where user_id = ${ctx.userId}`);
  const current = e ? { level: e.level, cefr: LEVELS.find((l) => l.n === e.level)?.cefr ?? "" } : null;
  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader
        eyebrow="Aviks English"
        title="Teste rápido de nível"
        description="Descubra em que nível do curso você deve começar. Responda com sinceridade: errar aqui só ajuda a começar no lugar certo."
      />
      <PlacementQuiz questions={publicQuestions()} current={current} />
    </div>
  );
}
