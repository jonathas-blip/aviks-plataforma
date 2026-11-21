import type { Metadata } from "next";
import { cursoPlanejado } from "@/lib/cursos-planejados";
import { CursoPlanejadoPage } from "../curso-planejado";

export const metadata: Metadata = { title: "Liderança e gestão" };

/** Curso em breve (plano em docs/cursos/lideranca-gestao.md). Ao ganhar aulas, vira página como a de Vendas. */
export default function LiderancaGestaoPage() {
  return <CursoPlanejadoPage curso={cursoPlanejado("lideranca-gestao")} />;
}
