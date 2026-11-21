import type { Metadata } from "next";
import { cursoPlanejado } from "@/lib/cursos-planejados";
import { CursoPlanejadoPage } from "../curso-planejado";

export const metadata: Metadata = { title: "Finanças pessoais" };

/** Curso em breve (plano em docs/cursos/financas-pessoais.md). Ao ganhar aulas, vira página como a de Vendas. */
export default function FinancasPessoaisPage() {
  return <CursoPlanejadoPage curso={cursoPlanejado("financas-pessoais")} />;
}
