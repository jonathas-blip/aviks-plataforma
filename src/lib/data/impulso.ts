import "server-only";
import { withUser } from "@/lib/db";
import { loadPublishedTrack, type Block, type LessonRow } from "@/lib/data/formacao-dia";

export type ImpulsoLesson = LessonRow & {
  blocks: Block[];
  minutes: number;
  video: NonNullable<Block["video"]> | null;
  done: boolean;
};

/** Aulas publicadas da trilha "Vídeos de Impulso", com etapas, vídeo principal e se a pessoa já concluiu. */
export async function getImpulso(userId: string): Promise<ImpulsoLesson[]> {
  return withUser(userId, async (tx) => {
    const { lessons, flat } = await loadPublishedTrack(tx, "impulso");
    const done = lessons.length
      ? await tx<{ lesson_id: string }[]>`
          select lesson_id from public.lesson_progress
          where user_id = ${userId} and status = 'concluida' and lesson_id = any(${lessons.map((l) => l.id)}::uuid[])`
      : [];
    const doneSet = new Set(done.map((d) => d.lesson_id));
    return lessons.map((l) => {
      const blocks = flat.filter((b) => b.lessonId === l.id);
      return {
        ...l,
        blocks,
        minutes: blocks.reduce((s, b) => s + b.minutes, 0),
        video: blocks.find((b) => b.video)?.video ?? null,
        done: doneSet.has(l.id),
      };
    });
  });
}

export const impulsoThumb = (id: string | null | undefined) => (id ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : null);
