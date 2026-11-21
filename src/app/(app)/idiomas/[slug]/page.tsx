import type { Metadata } from "next";
import { StudyReader } from "@/components/study-reader";
import { LANGS, langOfSeq } from "@/lib/ingles/niveis";
import { Practice } from "./practice";
import { DialogueAudio } from "./dialogue-audio";

export const metadata: Metadata = { title: "Aviks Idiomas" };

export default async function AulaIdiomaPage({ params }: PageProps<"/idiomas/[slug]">) {
  const { slug } = await params;
  const lang = (seq: number) => {
    const L = LANGS[langOfSeq(seq)];
    return { tts: L.tts, name: L.name };
  };
  return (
    <StudyReader
      area="idiomas"
      slug={slug}
      before={(c) => (c.extra.practice?.dialogo?.length ? <DialogueAudio lines={c.extra.practice.dialogo} tts={lang(c.sequence).tts} /> : null)}
    >
      {(c) => <Practice practice={c.extra.practice ?? { exercicios: [] }} lang={lang(c.sequence)} />}
    </StudyReader>
  );
}
