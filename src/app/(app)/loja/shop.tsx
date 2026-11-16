"use client";

import { useState, useTransition } from "react";
import { Check, Coins, Loader2, Lock, ShoppingBag, Shirt, Sparkles } from "lucide-react";
import { Avatar } from "@/components/avatar";
import { HAIRS, ITEMS, LOTES, SKINS, SLOTS, type AvatarLook, type Base, type Hair, type Item, type Skin } from "@/lib/gamificacao/catalogo";
import { cn } from "@/lib/cn";
import { buyItem, equipItem, setAppearance, type ShopResult } from "./actions";

export function Shop({ look, owned, balance }: { look: AvatarLook; owned: string[]; balance: number }) {
  const [preview, setPreview] = useState<Item | null>(null);
  const [msg, setMsg] = useState<ShopResult | null>(null);
  const [pending, start] = useTransition();
  const has = new Set(owned);

  const shown: AvatarLook = preview ? { ...look, equipped: { ...look.equipped, [preview.slot]: preview.slug } } : look;
  const run = (fn: () => Promise<ShopResult>) =>
    start(async () => {
      const r = await fn();
      setMsg(r);
      if (r.ok) setPreview(null);
    });

  return (
    <div className="grid gap-6 lg:grid-cols-[18rem_1fr]">
      {/* Provador */}
      <aside className="lg:sticky lg:top-6 lg:self-start">
        <div className="rounded-3xl bg-gradient-to-br from-[#0b1a2b] via-[#10243a] to-[#1d3f63] p-5 text-white shadow-xl">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold tracking-[0.18em] text-gold-500 uppercase">{preview ? "Provador" : "Seu avatar"}</p>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-gold-500 px-3 py-1 text-sm font-bold text-navy-950">
              <Coins className="size-4" aria-hidden /> {balance}
            </span>
          </div>
          <Avatar look={shown} className="mx-auto mt-4 w-full max-w-[14rem] rounded-[1.6rem] ring-2 ring-gold-500/50" />
          {preview && (
            <div className="mt-4 text-center">
              <p className="font-display text-lg font-bold">{preview.nome}</p>
              <p className="text-sm text-white/70">{preview.descricao}</p>
              <div className="mt-3 flex justify-center gap-2">
                {has.has(preview.slug) ? (
                  <button type="button" disabled={pending} onClick={() => run(() => equipItem(preview.slug, true))} className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-gold-500 px-4 text-sm font-bold text-navy-950 hover:bg-gold-600 hover:text-white">
                    <Shirt className="size-4" aria-hidden /> Vestir
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={pending || balance < preview.preco}
                    onClick={() => run(() => buyItem(preview.slug))}
                    className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-gold-500 px-4 text-sm font-bold text-navy-950 hover:bg-gold-600 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {pending ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <ShoppingBag className="size-4" aria-hidden />}
                    Comprar por {preview.preco}
                  </button>
                )}
                <button type="button" onClick={() => setPreview(null)} className="min-h-11 rounded-lg px-3 text-sm text-white/80 hover:bg-white/10">
                  Cancelar
                </button>
              </div>
              {!has.has(preview.slug) && balance < preview.preco && (
                <p className="mt-2 text-xs text-gold-500">Faltam {preview.preco - balance} moedas.</p>
              )}
            </div>
          )}
          {msg && (
            <p role="status" className={cn("mt-4 rounded-lg px-3 py-2 text-center text-sm", msg.ok ? "bg-success/20 text-white" : "bg-[#b42318]/30 text-white")}>
              {msg.message}
            </p>
          )}
        </div>

        {/* Aparência */}
        <div className="mt-4 rounded-2xl border border-line bg-surface p-4">
          <p className="text-sm font-bold text-navy-800">Aparência (grátis)</p>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {(["homem", "mulher"] as Base[]).map((b) => (
              <button
                key={b}
                type="button"
                disabled={pending}
                onClick={() => run(() => setAppearance(b, look.hair, look.skin))}
                className={cn("min-h-11 rounded-lg border text-sm font-semibold capitalize", look.base === b ? "border-navy-800 bg-navy-800 text-white" : "border-line text-navy-800 hover:bg-mist")}
              >
                {b}
              </button>
            ))}
          </div>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {(Object.keys(HAIRS) as Hair[]).map((h) => (
              <button
                key={h}
                type="button"
                disabled={pending}
                onClick={() => run(() => setAppearance(look.base, h, look.skin))}
                className={cn("min-h-11 rounded-lg border text-sm font-semibold", look.hair === h ? "border-navy-800 bg-navy-800 text-white" : "border-line text-navy-800 hover:bg-mist")}
              >
                Cabelo {HAIRS[h].toLowerCase()}
              </button>
            ))}
          </div>
          <div className="mt-3 flex justify-between gap-1.5">
            {(Object.keys(SKINS) as Skin[]).map((s) => (
              <button
                key={s}
                type="button"
                disabled={pending}
                onClick={() => run(() => setAppearance(look.base, look.hair, s))}
                aria-label={`Tom de pele ${s.replace("tom", "")}`}
                className={cn("size-10 rounded-full border-2", look.skin === s ? "border-navy-800 ring-2 ring-gold-500" : "border-line")}
                style={{ background: SKINS[s] }}
              />
            ))}
          </div>
        </div>
      </aside>

      {/* Vitrine por lote */}
      <div className="space-y-8">
        {[...LOTES].reverse().map((lote) => (
          <section key={lote.slug}>
            <div className="mb-3 rounded-2xl px-4 py-3 text-white" style={{ background: lote.destaque }}>
              <p className="flex items-center gap-2 font-display text-lg font-bold">
                <Sparkles className="size-5 text-gold-500" aria-hidden /> {lote.titulo}
              </p>
              <p className="text-sm text-white/80">{lote.descricao}</p>
            </div>
            {SLOTS.map((slot) => {
              const items = ITEMS.filter((i) => i.lote === lote.slug && i.slot === slot.id);
              if (!items.length) return null;
              return (
                <div key={slot.id} className="mb-4">
                  <p className="mb-2 text-xs font-bold tracking-[0.16em] text-ink-soft uppercase">{slot.label}</p>
                  <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
                    {items.map((item) => {
                      const mine = has.has(item.slug);
                      const wearing = look.equipped[item.slot] === item.slug;
                      return (
                        <li key={item.slug}>
                          <div className={cn("flex h-full flex-col rounded-2xl border bg-surface p-2.5", preview?.slug === item.slug ? "border-gold-500 ring-2 ring-gold-500/40" : "border-line")}>
                            <button type="button" onClick={() => setPreview(item)} className="block rounded-xl" aria-label={`Experimentar ${item.nome}`}>
                              <Avatar look={{ ...look, equipped: { ...look.equipped, [item.slot]: item.slug } }} className="w-full rounded-xl" title={item.nome} />
                            </button>
                            <p className="mt-2 text-sm leading-tight font-semibold text-navy-800">{item.nome}</p>
                            <div className="mt-auto flex items-center justify-between gap-1 pt-2">
                              {mine ? (
                                <span className="inline-flex items-center gap-1 text-xs font-semibold text-success">
                                  <Check className="size-3.5" aria-hidden /> {item.preco ? "Comprado" : "Grátis"}
                                </span>
                              ) : (
                                <span className={cn("inline-flex items-center gap-1 text-sm font-bold", balance >= item.preco ? "text-gold-600" : "text-ink-soft")}>
                                  {balance < item.preco ? <Lock className="size-3.5" aria-hidden /> : <Coins className="size-3.5" aria-hidden />} {item.preco}
                                </span>
                              )}
                              {mine && (
                                <button
                                  type="button"
                                  disabled={pending}
                                  onClick={() => run(() => equipItem(item.slug, !wearing))}
                                  className={cn("min-h-9 rounded-lg px-2.5 text-xs font-semibold", wearing ? "bg-navy-800 text-white" : "border border-line text-navy-800 hover:bg-mist")}
                                >
                                  {wearing ? "Usando" : "Usar"}
                                </button>
                              )}
                            </div>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            })}
          </section>
        ))}
      </div>
    </div>
  );
}
