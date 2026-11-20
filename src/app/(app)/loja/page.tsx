import type { Metadata } from "next";
import Link from "next/link";
import { CalendarDays } from "lucide-react";
import { getSessionContext } from "@/lib/auth";
import { getShop } from "@/lib/data/estrelas";
import { getPresence } from "@/lib/data/conquistas";
import { MONTH_GIFT_CHECKINS } from "@/lib/gamificacao/conquistas";
import { SHOP_CATEGORIES } from "@/lib/gamificacao/catalogo";
import { PageHeader } from "@/components/ui";
import { Shop } from "./shop";

export const metadata: Metadata = { title: "Lojinha do avatar" };

export default async function LojaPage({ searchParams }: PageProps<"/loja">) {
  const ctx = await getSessionContext();
  // ?aba=visual abre direto em "Cabelo e cor" (lápis do quadrinho do Vicks).
  const aba = (await searchParams).aba;
  const initialTab = SHOP_CATEGORIES.find((c) => c.id === aba)?.id ?? "conjuntos";
  const [shop, presence] = await Promise.all([getShop(ctx.userId), getPresence(ctx.userId)]);
  const gift = presence.monthCount >= MONTH_GIFT_CHECKINS && !presence.giftTaken;
  return (
    <>
      {gift && (
        <p className="mb-4 flex items-center gap-3 rounded-2xl border-2 border-[#1f8a4c]/50 bg-[#f2fbf5] p-4 text-sm text-[#16683a]">
          <span className="text-2xl" aria-hidden>
            🎁
          </span>
          <span>
            <strong>Presente do mês liberado!</strong> Você fez {presence.monthCount} check-ins este mês. Toque numa roupa ou num cenário e escolha
            &quot;Pegar de presente&quot;.
          </span>
        </p>
      )}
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
      <Shop look={shop.look} owned={shop.owned} balance={shop.balance.balance} gift={gift} initialTab={initialTab} />
    </>
  );
}
