import type { Metadata } from "next";
import Link from "next/link";
import { CalendarDays } from "lucide-react";
import { getSessionContext } from "@/lib/auth";
import { getShop } from "@/lib/data/estrelas";
import { PageHeader } from "@/components/ui";
import { Shop } from "./shop";

export const metadata: Metadata = { title: "Lojinha do avatar" };

export default async function LojaPage() {
  const ctx = await getSessionContext();
  const shop = await getShop(ctx.userId);
  return (
    <>
      <PageHeader
        eyebrow="Estrelas e recompensas"
        title="Lojinha do avatar"
        description="Troque os Vicoins das suas estrelas por roupas, acessórios e cenários. Toque num item para experimentar antes de comprar."
        actions={
          <Link href="/estrelas" className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-line bg-surface px-4 text-sm font-semibold text-navy-800 hover:bg-mist">
            <CalendarDays className="size-4" aria-hidden /> Calendário de estrelas
          </Link>
        }
      />
      <Shop look={shop.look} owned={shop.owned} balance={shop.balance.balance} />
    </>
  );
}
