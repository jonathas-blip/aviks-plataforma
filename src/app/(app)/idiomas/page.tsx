import type { Metadata } from "next";
import { StudyHistory } from "@/components/study-history";

export const metadata: Metadata = { title: "AVIKs Idiomas" };

export default function IdiomasPage() {
  return (
    <StudyHistory
      area="idiomas"
      title="AVIKs"
      accent="IDIOMAS"
      lines={["Inglês em 5 minutos · Nível intermediário", "Suas aulas"]}
      empty="A primeira aula aparece no seu estudo de hoje."
    />
  );
}
