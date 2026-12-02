import type { Metadata } from "next";
import { cursoLivre } from "@/lib/cursos-livres";
import { CursoLivrePage } from "../curso-livre";

export const metadata: Metadata = { title: "Comunicação e oratória" };

/** Curso livre em produção (plano em docs/cursos/comunicacao-oratoria.md): módulos, aulas publicadas e progresso. */
export default function ComunicacaoOratoriaPage() {
  return <CursoLivrePage curso={cursoLivre("comunicacao-oratoria")} />;
}
