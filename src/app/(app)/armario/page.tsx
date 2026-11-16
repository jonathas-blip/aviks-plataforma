import type { Metadata } from "next";
import { getSessionContext } from "@/lib/auth";
import { getShop } from "@/lib/data/estrelas";
import { PageHeader } from "@/components/ui";
import { Wardrobe } from "./wardrobe";

export const metadata: Metadata = { title: "Armário do Vicks" };

export default async function ArmarioPage() {
  const ctx = await getSessionContext();
  const shop = await getShop(ctx.userId);
  return (
    <>
      <PageHeader
        eyebrow="Estrelas e recompensas"
        title="Armário do Vicks"
        description="Tudo o que você comprou ou ganhou fica guardado aqui. Toque numa peça para vestir ou tirar."
      />
      <Wardrobe look={shop.look} owned={shop.owned} balance={shop.balance.balance} gifts={shop.gifts} />
    </>
  );
}
