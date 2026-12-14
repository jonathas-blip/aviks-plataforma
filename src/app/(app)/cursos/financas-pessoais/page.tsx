import type { Metadata } from "next";
import { cursoLivre } from "@/lib/cursos-livres";
import { CursoLivrePage } from "../curso-livre";

export const metadata: Metadata = { title: "Finanças pessoais" };

/** Curso livre em produção (plano em docs/cursos/financas-pessoais.md): módulos, aulas publicadas e progresso. */
export default function FinancasPessoaisPage() {
  return <CursoLivrePage curso={cursoLivre("financas-pessoais")} />;
}
