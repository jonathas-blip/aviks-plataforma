import type { Metadata } from "next";
import { cursoPlanejado } from "@/lib/cursos-planejados";
import { CursoPlanejadoPage } from "../curso-planejado";

export const metadata: Metadata = { title: "Comunicação e oratória" };

/** Curso em breve (plano em docs/cursos/comunicacao-oratoria.md). Ao ganhar aulas, vira página como a de Vendas. */
export default function ComunicacaoOratoriaPage() {
  return <CursoPlanejadoPage curso={cursoPlanejado("comunicacao-oratoria")} />;
}
