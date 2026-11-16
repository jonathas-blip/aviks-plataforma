"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { Check, Coins, Gift, Loader2, Shirt, Store } from "lucide-react";
import { Avatar } from "@/components/avatar";
import { ITEMS, KITS, LOTES, SLOTS, itemBySlug, type AvatarLook, type Item } from "@/lib/gamificacao/catalogo";
import { cn } from "@/lib/cn";
import { equipItem, type ShopResult } from "../loja/actions";

/**
 * Armário do Vicks: tudo o que a pessoa comprou ou ganhou, separado por tipo de peça.
 * Tocar numa peça veste (ou tira); os kits completos vestem tudo de uma vez.
 */
export function Wardrobe({ look, owned, balance, gifts }: { look: AvatarLook; owned: string[]; balance: number; gifts: string[] }) {
  const [pending, start] = useTransition();
  const [busy, setBusy] = useState<string | null>(null);
  const [msg, setMsg] = useState<ShopResult | null>(null);
  const has = new Set(owned);
  const giftSet = new Set(gifts);
  const mine = ITEMS.filter((i) => has.has(i.slug) && i.preco > 0);
  const kits = KITS.filter((k) => k.itens.every((s) => has.has(s)));

  const run = (key: string, fn: () => Promise<ShopResult>) => {
    setBusy(key);
    start(async () => setMsg(await fn()));
  };

  const wearKit = (itens: string[]) => async () => {
    let last: ShopResult = { ok: true, message: "" };
    for (const s of itens) last = await equipItem(s, true);
    return last.ok ? { ok: true, message: "Kit completo vestido!" } : last;
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[18rem_1fr]">
      <aside className="lg:sticky lg:top-6 lg:self-start">
        <div className="rounded-3xl bg-gradient-to-br from-[#3b1f12] via-[#6b3a1f] to-[#a0632f] p-5 text-white shadow-xl">
          <div className="flex items-center justify-between">
            <p className="flex items-center gap-1.5 text-xs font-semibold tracking-[0.18em] text-[#ffd9a8] uppercase">
              <Shirt className="size-4" aria-hidden /> Armário do Vicks
            </p>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-gold-500 px-3 py-1 text-sm font-bold text-navy-950">
              <Coins className="size-4" aria-hidden /> {balance}
            </span>
          </div>
          <Avatar look={look} className="mx-auto mt-4 w-full max-w-[14rem] rounded-[1.6rem] ring-2 ring-[#ffd9a8]/50" />
          <p className="mt-3 text-center text-sm text-white/80">
            {mine.length} {mine.length === 1 ? "peça" : "peças"} no armário · {kits.length} {kits.length === 1 ? "kit completo" : "kits completos"}
          </p>
          {msg && (
            <p role="status" className={cn("mt-3 rounded-xl px-3 py-2 text-sm font-semibold", msg.ok ? "bg-white/15" : "bg-danger/90")}>
              {msg.message}
            </p>
          )}
          <Link href="/loja" className="mt-4 flex min-h-11 items-center justify-center gap-2 rounded-xl bg-white text-sm font-bold text-[#6b3a1f] hover:bg-[#ffd9a8]">
            <Store className="size-4" aria-hidden /> Ir para a loja
          </Link>
        </div>
      </aside>

      <div className="space-y-6">
        {mine.length === 0 && (
          <div className="rounded-2xl border border-dashed border-line bg-surface p-6 text-center text-sm text-ink-soft">
            Seu armário ainda está vazio. Ganhe estrelas, troque na loja ou escolha seu esporte em Treinos para ganhar o primeiro kit.
          </div>
        )}

        {kits.length > 0 && (
          <section>
            <h2 className="mb-3 font-display text-lg font-bold text-navy-800">Kits completos</h2>
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
              {kits.map((k) => {
                const wearing = k.itens.every((s) => Object.values(look.equipped).includes(s));
                const kitLook: AvatarLook = { ...look, equipped: { ...look.equipped, ...Object.fromEntries(k.itens.map((s) => [itemBySlug(s)?.slot, s])) } };
                return (
                  <li key={k.slug} className="flex flex-col rounded-2xl border border-line bg-surface p-2.5">
                    <Avatar look={kitLook} className="w-full rounded-xl" title={k.nome} />
                    <p className="mt-2 text-sm leading-tight font-semibold text-navy-800">{k.nome}</p>
                    <p className="text-[11px] text-ink-soft">{LOTES.find((l) => l.slug === k.lote)?.titulo}</p>
                    <button
                      type="button"
                      disabled={pending || wearing}
                      onClick={() => run(k.slug, wearKit(k.itens))}
                      className={cn("mt-2 flex min-h-9 items-center justify-center gap-1 rounded-lg text-xs font-semibold", wearing ? "bg-navy-800 text-white" : "border border-line text-navy-800 hover:bg-mist")}
                    >
                      {pending && busy === k.slug ? <Loader2 className="size-3.5 animate-spin" aria-hidden /> : wearing ? <Check className="size-3.5" aria-hidden /> : null}
                      {wearing ? "Usando" : "Vestir kit"}
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        {SLOTS.map((slot) => {
          const items = mine.filter((i) => i.slot === slot.id);
          if (!items.length) return null;
          return (
            <section key={slot.id}>
              <h2 className="mb-3 font-display text-lg font-bold text-navy-800">{slot.label}</h2>
              <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
                {items.map((item) => (
                  <Piece key={item.slug} item={item} look={look} gift={giftSet.has(item.slug)} pending={pending && busy === item.slug} disabled={pending} onToggle={(wear) => run(item.slug, () => equipItem(item.slug, wear))} />
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
}

function Piece({ item, look, gift, pending, disabled, onToggle }: { item: Item; look: AvatarLook; gift: boolean; pending: boolean; disabled: boolean; onToggle: (wear: boolean) => void }) {
  const wearing = look.equipped[item.slot] === item.slug;
  return (
    <li className={cn("flex flex-col rounded-2xl border bg-surface p-2.5", wearing ? "border-navy-800 ring-2 ring-navy-800/15" : "border-line")}>
      <button type="button" onClick={() => onToggle(!wearing)} disabled={disabled} className="block rounded-xl" aria-label={wearing ? `Tirar ${item.nome}` : `Vestir ${item.nome}`}>
        <Avatar look={{ ...look, equipped: { ...look.equipped, [item.slot]: item.slug } }} className="w-full rounded-xl" title={item.nome} />
      </button>
      <p className="mt-2 text-sm leading-tight font-semibold text-navy-800">{item.nome}</p>
      {gift && (
        <p className="mt-0.5 flex items-center gap-1 text-[11px] font-semibold text-[#1f8a4c]">
          <Gift className="size-3" aria-hidden /> Presente
        </p>
      )}
      <button
        type="button"
        disabled={disabled}
        onClick={() => onToggle(!wearing)}
        className={cn("mt-auto flex min-h-9 items-center justify-center gap-1 rounded-lg pt-0 text-xs font-semibold", wearing ? "mt-2 bg-navy-800 text-white" : "mt-2 border border-line text-navy-800 hover:bg-mist")}
      >
        {pending ? <Loader2 className="size-3.5 animate-spin" aria-hidden /> : wearing ? <Check className="size-3.5" aria-hidden /> : null}
        {wearing ? "Usando · tirar" : "Vestir"}
      </button>
    </li>
  );
}
