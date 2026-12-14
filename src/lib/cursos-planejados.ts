/**
 * Cursos livres planejados (planos em docs/cursos/<slug>.md), ainda sem aulas: aparecem em Meus Cursos e em
 * /cursos/<slug> como "em breve" e não podem ser escolhidos na rotina (`ativo: false` em COURSES).
 * Quando o curso ganhar aulas, ele sai desta lista e entra em `src/lib/cursos-livres.ts` (página e caixa com progresso).
 */
export type CursoPlanejado = {
  slug: string;
  nome: string;
  emoji: string;
  descricao: string;
  /** Classes completas (o Tailwind só gera classes escritas por inteiro no código). */
  cor: { capa: string; selo: string; destaque: string };
  modulos: { titulo: string; aulas: string[] }[];
};

/** Vazia desde 14/12/2026: os três cursos planejados já estão em produção (src/lib/cursos-livres.ts). */
export const CURSOS_PLANEJADOS: CursoPlanejado[] = [];

export const cursoPlanejado = (slug: CursoPlanejado["slug"]) => CURSOS_PLANEJADOS.find((c) => c.slug === slug)!;
