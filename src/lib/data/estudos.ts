import "server-only";
import { withUser } from "@/lib/db";

export type StudyContent = {
  id: string;
  area: "espiritualidade" | "idiomas";
  sequence: number;
  slug: string;
  kicker: string | null;
  title: string;
  subtitle: string | null;
  body_md: string;
  reading_minutes: number;
  extra: {
    practice?: Practice;
    cover?: { url: string; alt: string; caption?: string; credit: string; license: string; source?: string };
    chapter?: { ref: string; translation: string; credit: string; source: string; verses: [number, string][] };
  };
};

export type Exercise =
  | { tipo: "montar"; pt: string; en: string; extras?: string[] }
  | { tipo: "escolher"; pergunta: string; opcoes: string[]; correta: number; explicacao?: string }
  | { tipo: "ouvir"; en: string; pt: string }
  | { tipo: "falar"; en: string; pt: string };

export type Practice = { exercicios: Exercise[]; conversa?: string; dialogo?: { quem: string; en: string; pt: string }[]; trilha?: string };

export async function getStudyContent(userId: string, area: StudyContent["area"], slug: string) {
  return withUser(userId, async (tx) => {
    const [row] = await tx<StudyContent[]>`
      select id, area, sequence, slug, kicker, title, subtitle, body_md, reading_minutes, extra
      from public.study_contents where area = ${area} and slug = ${slug} and published`;
    return row ?? null;
  });
}
