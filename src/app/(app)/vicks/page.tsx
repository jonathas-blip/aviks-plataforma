import type { Metadata } from "next";
import { getSessionContext } from "@/lib/auth";
import { getGameBoards, getPet, getPlayCoinsToday, getPotionsToday } from "@/lib/data/pet";
import { getStarSummary } from "@/lib/data/estrelas";
import { PageHeader } from "@/components/ui";
import { PetRoom } from "./pet-room";
import { RenameVicks } from "./rename-vicks";
import { getShellSocial } from "@/lib/data/social";

export const metadata: Metadata = { title: "Cuidar do Vicks" };

export default async function VicksPage() {
  const ctx = await getSessionContext();
  // O Vicks primeiro: getPet avança e grava o estado; as outras consultas vêm juntas depois.
  const pet = await getPet(ctx.userId);
  const [stars, boards, social, potions, playCoins] = await Promise.all([getStarSummary(ctx.userId), getGameBoards(ctx.userId), getShellSocial(ctx.userId), getPotionsToday(ctx.userId), getPlayCoinsToday(ctx.userId)]);
  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader
        eyebrow="Seu bichinho"
        title="Cuidar do Vicks"
        description="Dê comida, remédio quando ficar dodói, coloque para dormir e brinque com ele. Se ficar sem atenção, as barrinhas caem."
      />
      <RenameVicks name={social.vicksName} />
      <PetRoom initial={pet} look={stars.look} balance={stars.balance.balance} boards={boards} potionsToday={potions} playCoinsToday={playCoins} />
    </div>
  );
}
