import type { Metadata } from "next";
import { StudyHistory } from "@/components/study-history";

export const metadata: Metadata = { title: "Aviks Idiomas" };

export default function IdiomasPage() {
  return (
    <StudyHistory
      area="idiomas"
      title="Aviks"
      accent="Idiomas"
      lines={["Do básico ao avançado · Entrevistas e viagens", "Suas aulas"]}
      empty="A primeira aula aparece no seu estudo de hoje."
    />
  );
}
