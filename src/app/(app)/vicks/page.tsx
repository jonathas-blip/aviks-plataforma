import type { Metadata } from "next";
import { getSessionContext } from "@/lib/auth";
import { getCatchBoard, getPet } from "@/lib/data/pet";
import { getStarSummary } from "@/lib/data/estrelas";
import { PageHeader } from "@/components/ui";
import { PetRoom } from "./pet-room";

export const metadata: Metadata = { title: "Cuidar do Vicks" };

export default async function VicksPage() {
  const ctx = await getSessionContext();
  const [pet, stars, board] = await Promise.all([getPet(ctx.userId), getStarSummary(ctx.userId), getCatchBoard(ctx.userId)]);
  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader
        eyebrow="Seu bichinho"
        title="Cuidar do Vicks"
        description="Dê comida, remédio quando ficar dodói, coloque para dormir e jogue bola com ele. Se ficar sem atenção, as barrinhas caem."
      />
      <PetRoom initial={pet} look={stars.look} balance={stars.balance.balance} board={board} />
    </div>
  );
}
