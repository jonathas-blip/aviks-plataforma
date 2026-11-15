import type { Metadata } from "next";
import { StudyReader } from "@/components/study-reader";
import { Practice } from "./practice";

export const metadata: Metadata = { title: "AVIKs Idiomas" };

export default async function AulaInglesPage({ params }: PageProps<"/idiomas/[slug]">) {
  const { slug } = await params;
  return (
    <StudyReader area="idiomas" slug={slug}>
      {(c) => <Practice practice={c.extra.practice ?? { exercicios: [] }} />}
    </StudyReader>
  );
}
