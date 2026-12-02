import type { Metadata } from "next";
import { cursoLivre } from "@/lib/cursos-livres";
import { CursoLivrePage } from "../curso-livre";

export const metadata: Metadata = { title: "Liderança e gestão" };

/** Curso livre em produção (plano em docs/cursos/lideranca-gestao.md): módulos, aulas publicadas e progresso. */
export default function LiderancaGestaoPage() {
  return <CursoLivrePage curso={cursoLivre("lideranca-gestao")} />;
}
