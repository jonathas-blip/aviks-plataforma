import type { Metadata } from "next";
import { StudyHistory } from "@/components/study-history";

export const metadata: Metadata = { title: "Espiritualidade" };

export default function EspiritualidadePage() {
  return (
    <StudyHistory
      area="espiritualidade"
      title="CADERNO DE"
      accent="FORMAÇÃO BÍBLICA"
      lines={["Capítulos estudados", "Um capítulo por dia"]}
      empty="O primeiro capítulo aparece no seu estudo de hoje."
    />
  );
}
