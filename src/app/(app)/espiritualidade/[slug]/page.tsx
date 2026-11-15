import type { Metadata } from "next";
import { StudyReader } from "@/components/study-reader";

export const metadata: Metadata = { title: "Caderno de Formação Bíblica" };

export default async function EstudoBiblicoPage({ params }: PageProps<"/espiritualidade/[slug]">) {
  const { slug } = await params;
  return <StudyReader area="espiritualidade" slug={slug} />;
}
