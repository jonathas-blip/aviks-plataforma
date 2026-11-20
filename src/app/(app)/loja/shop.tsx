"use client";

import { useState, useTransition } from "react";
import {
  Check,
  Coins,
  Gift,
  Loader2,
  Lock,
  ShoppingBag,
  Shirt,
  Sparkles,
} from "lucide-react";
import { Avatar } from "@/components/avatar";
import {
  BASES,
  BODY_COLORS,
  HAIR_COLORS,
  HAIR_GROUPS,
  HAIRS,
  ITEMS,
  KITS,
  LOTES,
  SLOTS,
  itemBySlug,
  kitPriceFor,
  type Kit,
  type AvatarLook,
  type Base,
  type BodyColor,
  type Hair,
  type HairColor,
  type Item,
} from "@/lib/gamificacao/catalogo";
import { cn } from "@/lib/cn";
import {
  buyItem,
  buyKit,
  claimMonthlyGift,
  equipItem,
  setAppearance,
  type ShopResult,
} from "./actions";

export function Shop({
  look,
  owned,
  balance,
  gift = false,
}: {
  look: AvatarLook;
  owned: string[];
  balance: number;
  gift?: boolean;
}) {
  const [preview, setPreview] = useState<Item | null>(null);
  const [kitPreview, setKitPreview] = useState<Kit | null>(null);
  const [msg, setMsg] = useState<ShopResult | null>(null);
  const [pending, start] = useTransition();
  const has = new Set(owned);

  const kitLook = (kit: Kit): AvatarLook => ({
    ...look,
    equipped: {
      ...look.equipped,
      ...Object.fromEntries(kit.itens.map((s) => [itemBySlug(s)?.slot, s])),
    },
  });
  const shown: AvatarLook = kitPreview
    ? kitLook(kitPreview)
    : preview
      ? {
          ...look,
          equipped: { ...look.equipped, [preview.slot]: preview.slug },
        }
      : look;
  const run = (fn: () => Promise<ShopResult>) =>
    start(async () => {
      const r = await fn();
      setMsg(r);
      if (r.ok) {
        setPreview(null);
        setKitPreview(null);
      }
    });

  return (
    <div className="grid gap-6 lg:grid-cols-[18rem_1fr]">
      {/* Provador */}
      <aside className="lg:sticky lg:top-6 lg:self-start">
        <div className="rounded-3xl bg-gradient-to-br from-[#0b1a2b] via-[#10243a] to-[#1d3f63] p-5 text-white shadow-xl">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold tracking-[0.18em] text-gold-500 uppercase">
              {preview || kitPreview ? "Provador" : "Seu Vicks"}
            </p>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-gold-500 px-3 py-1 text-sm font-bold text-navy-950">
              <Coins className="size-4" aria-hidden /> {balance}
            </span>
          </div>
          <Avatar
            look={shown}
            className="mx-auto mt-4 w-full max-w-[14rem] rounded-[1.6rem] ring-2 ring-gold-500/50"
          />
          {kitPreview && (
            <div className="mt-4 text-center">
              <p className="font-display text-lg font-bold">
                {kitPreview.nome}
              </p>
              <p className="text-sm text-white/70">{kitPreview.descricao}</p>
              <div className="mt-3 flex justify-center gap-2">
                <button
                  type="button"
                  disabled={
                    pending ||
                    (kitPriceFor(kitPreview, has) > 0 &&
                      balance < kitPriceFor(kitPreview, has))
                  }
                  onClick={() => run(() => buyKit(kitPreview.slug))}
                  className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-gold-500 px-4 text-sm font-bold text-navy-950 hover:bg-gold-600 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {pending ? (
                    <Loader2 className="size-4 animate-spin" aria-hidden />
                  ) : (
                    <ShoppingBag className="size-4" aria-hidden />
                  )}
                  {kitPriceFor(kitPreview, has) > 0
                    ? `Comprar kit por ${kitPriceFor(kitPreview, has)}`
                    : "Vestir kit"}
                </button>
                <button
                  type="button"
                  onClick={() => setKitPreview(null)}
                  className="min-h-11 rounded-lg px-3 text-sm text-white/80 hover:bg-white/10"
                >
                  Cancelar
                </button>
              </div>
              {kitPriceFor(kitPreview, has) > balance && (
                <p className="mt-2 text-xs text-gold-500">
                  Faltam {kitPriceFor(kitPreview, has) - balance} Vicoins.
                </p>
              )}
            </div>
          )}
          {preview && (
            <div className="mt-4 text-center">
              <p className="font-display text-lg font-bold">{preview.nome}</p>
              <p className="text-sm text-white/70">{preview.descricao}</p>
              <div className="mt-3 flex justify-center gap-2">
                {has.has(preview.slug) ? (
                  <button
                    type="button"
                    disabled={pending}
                    onClick={() => run(() => equipItem(preview.slug, true))}
                    className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-gold-500 px-4 text-sm font-bold text-navy-950 hover:bg-gold-600 hover:text-white"
                  >
                    <Shirt className="size-4" aria-hidden /> Vestir
                  </button>
                ) : gift &&
                  (preview.slot === "roupa" || preview.slot === "fundo") ? (
                  <button
                    type="button"
                    disabled={pending}
                    onClick={() => run(() => claimMonthlyGift(preview.slug))}
                    className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#1f8a4c] px-4 text-sm font-bold text-white hover:bg-[#16683a]"
                  >
                    {pending ? (
                      <Loader2 className="size-4 animate-spin" aria-hidden />
                    ) : (
                      <Gift className="size-4" aria-hidden />
                    )}
                    Pegar de presente
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={pending || balance < preview.preco}
                    onClick={() => run(() => buyItem(preview.slug))}
                    className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-gold-500 px-4 text-sm font-bold text-navy-950 hover:bg-gold-600 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {pending ? (
                      <Loader2 className="size-4 animate-spin" aria-hidden />
                    ) : (
                      <ShoppingBag className="size-4" aria-hidden />
                    )}
                    Comprar por {preview.preco}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setPreview(null)}
                  className="min-h-11 rounded-lg px-3 text-sm text-white/80 hover:bg-white/10"
                >
                  Cancelar
                </button>
              </div>
              {!has.has(preview.slug) && balance < preview.preco && (
                <p className="mt-2 text-xs text-gold-500">
                  Faltam {preview.preco - balance} Vicoins.
                </p>
              )}
            </div>
          )}
          {msg && (
            <p
              role="status"
              className={cn(
                "mt-4 rounded-lg px-3 py-2 text-center text-sm",
                msg.ok
                  ? "bg-success/20 text-white"
                  : "bg-[#b42318]/30 text-white",
              )}
            >
              {msg.message}
            </p>
          )}
        </div>

        {/* Monte o seu Vicks (grátis) */}
        <div className="mt-4 rounded-2xl border border-line bg-surface p-4">
          <p className="text-sm font-bold text-navy-800">
            Monte o seu Vicks (grátis)
          </p>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {(Object.keys(BASES) as Base[]).map((b) => (
              <button
                key={b}
                type="button"
                disabled={pending}
                onClick={() => {
                  // Cada base tem os próprios penteados: ao trocar, o cabelo vira o primeiro do grupo se não servir.
                  const group = HAIR_GROUPS[b === "mulher" ? "menina" : "menino"] as readonly Hair[];
                  run(() => setAppearance(group.includes(look.hair) ? { base: b } : { base: b, hair: group[0] }));
                }}
                className={cn(
                  "min-h-11 rounded-lg border text-sm font-semibold",
                  look.base === b
                    ? "border-navy-800 bg-navy-800 text-white"
                    : "border-line text-navy-800 hover:bg-mist",
                )}
              >
                {BASES[b]}
              </button>
            ))}
          </div>

          {(
            [
              ["menino", "Penteados · Menino"],
              ["menina", "Penteados · Menina"],
            ] as const
          )
            .filter(([group]) => group === (look.base === "mulher" ? "menina" : "menino"))
            .map(([group, title]) => (
            <div key={group}>
              <p className="mt-4 text-xs font-bold tracking-[0.14em] text-ink-soft uppercase">
                {title}
              </p>
              <div className="mt-2 grid grid-cols-4 gap-1.5">
                {(HAIR_GROUPS[group] as readonly Hair[]).map((h) => (
                  <button
                    key={h}
                    type="button"
                    disabled={pending}
                    onClick={() => run(() => setAppearance({ hair: h }))}
                    aria-label={HAIRS[h]}
                    title={HAIRS[h]}
                    className={cn(
                      "rounded-xl border-2 p-0.5",
                      look.hair === h
                        ? "border-gold-500 ring-2 ring-gold-500/40"
                        : "border-transparent hover:border-line",
                    )}
                  >
                    <Avatar
                      look={{ ...look, hair: h, equipped: {} }}
                      className="w-full rounded-lg"
                      title={HAIRS[h]}
                    />
                  </button>
                ))}
              </div>
            </div>
          ))}

          <p className="mt-4 text-xs font-bold tracking-[0.14em] text-ink-soft uppercase">
            Cor do Vicks
          </p>
          <div className="mt-2 grid grid-cols-8 gap-1.5">
            {(Object.keys(BODY_COLORS) as BodyColor[]).map((c) => (
              <button
                key={c}
                type="button"
                disabled={pending}
                onClick={() => run(() => setAppearance({ color: c }))}
                aria-label={BODY_COLORS[c].nome}
                title={BODY_COLORS[c].nome}
                className={cn(
                  "aspect-square w-full rounded-full border-2",
                  look.color === c
                    ? "border-navy-800 ring-2 ring-gold-500"
                    : "border-white shadow-sm",
                )}
                style={{ background: BODY_COLORS[c].fill }}
              />
            ))}
          </div>

          <p className="mt-4 text-xs font-bold tracking-[0.14em] text-ink-soft uppercase">
            Cor do cabelo
          </p>
          <div className="mt-2 grid grid-cols-6 gap-1.5">
            {(Object.keys(HAIR_COLORS) as HairColor[]).map((c) => (
              <button
                key={c}
                type="button"
                disabled={pending}
                onClick={() => run(() => setAppearance({ hairColor: c }))}
                aria-label={HAIR_COLORS[c].nome}
                title={HAIR_COLORS[c].nome}
                className={cn(
                  "aspect-square w-full rounded-full border-2",
                  look.hairColor === c
                    ? "border-navy-800 ring-2 ring-gold-500"
                    : "border-white shadow-sm",
                )}
                style={{ background: HAIR_COLORS[c].fill }}
              />
            ))}
          </div>
        </div>
      </aside>

      {/* Vitrine por lote */}
      <div className="space-y-8">
        {[...LOTES].reverse().map((lote) => (
          <section key={lote.slug}>
            <div
              className="mb-3 rounded-2xl px-4 py-3 text-white"
              style={{ background: lote.destaque }}
            >
              <p className="flex items-center gap-2 font-display text-lg font-bold">
                <Sparkles className="size-5 text-gold-500" aria-hidden />{" "}
                {lote.titulo}
              </p>
              <p className="text-sm text-white/80">{lote.descricao}</p>
            </div>
            {KITS.some((k) => k.lote === lote.slug) && (
              <div className="mb-6">
                <p className="mb-2 text-xs font-bold tracking-[0.16em] text-ink-soft uppercase">
                  Kits completos
                </p>
                <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
                  {KITS.filter((k) => k.lote === lote.slug).map((kit) => {
                    const price = kitPriceFor(kit, has);
                    const sum = kit.itens.reduce(
                      (t, s) => t + (itemBySlug(s)?.preco ?? 0),
                      0,
                    );
                    return (
                      <li key={kit.slug}>
                        <div
                          className={cn(
                            "flex h-full flex-col rounded-2xl border-2 bg-gradient-to-b from-gold-100 to-surface p-2.5",
                            kitPreview?.slug === kit.slug
                              ? "border-gold-500 ring-2 ring-gold-500/40"
                              : "border-gold-500/40",
                          )}
                        >
                          <button
                            type="button"
                            onClick={() => {
                              setPreview(null);
                              setKitPreview(kit);
                            }}
                            className="block rounded-xl"
                            aria-label={`Experimentar ${kit.nome}`}
                          >
                            <Avatar
                              look={kitLook(kit)}
                              className="w-full rounded-xl"
                              title={kit.nome}
                            />
                          </button>
                          <p className="mt-2 text-sm leading-tight font-bold text-navy-800">
                            {kit.nome}
                          </p>
                          <p className="text-xs text-ink-soft">
                            {kit.descricao}
                          </p>
                          <div className="mt-auto pt-2">
                            {price > 0 && price < sum && (
                              <p className="text-[11px] text-ink-soft line-through">
                                {sum} separado
                              </p>
                            )}
                            <button
                              type="button"
                              disabled={
                                pending || (price > 0 && balance < price)
                              }
                              onClick={() => run(() => buyKit(kit.slug))}
                              className="mt-1 inline-flex min-h-10 w-full items-center justify-center gap-1.5 rounded-lg bg-[#b42318] px-2 text-xs font-bold text-white hover:bg-[#8e1a12] disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              {price > 0 ? (
                                <>
                                  {balance < price ? (
                                    <Lock className="size-3.5" aria-hidden />
                                  ) : (
                                    <Coins className="size-3.5" aria-hidden />
                                  )}{" "}
                                  Kit por {price}
                                </>
                              ) : (
                                <>
                                  <Shirt className="size-3.5" aria-hidden />{" "}
                                  Vestir kit
                                </>
                              )}
                            </button>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
            {SLOTS.map((slot) => {
              const items = ITEMS.filter(
                (i) => i.lote === lote.slug && i.slot === slot.id,
              );
              if (!items.length) return null;
              return (
                <div key={slot.id} className="mb-4">
                  <p className="mb-2 text-xs font-bold tracking-[0.16em] text-ink-soft uppercase">
                    {slot.label}
                  </p>
                  <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
                    {items.map((item) => {
                      const mine = has.has(item.slug);
                      const wearing = look.equipped[item.slot] === item.slug;
                      return (
                        <li key={item.slug}>
                          <div
                            className={cn(
                              "flex h-full flex-col rounded-2xl border bg-surface p-2.5",
                              preview?.slug === item.slug
                                ? "border-gold-500 ring-2 ring-gold-500/40"
                                : "border-line",
                            )}
                          >
                            <button
                              type="button"
                              onClick={() => {
                                setKitPreview(null);
                                setPreview(item);
                              }}
                              className="block rounded-xl"
                              aria-label={`Experimentar ${item.nome}`}
                            >
                              <Avatar
                                look={{
                                  ...look,
                                  equipped: {
                                    ...look.equipped,
                                    [item.slot]: item.slug,
                                  },
                                }}
                                className="w-full rounded-xl"
                                title={item.nome}
                              />
                            </button>
                            <p className="mt-2 text-sm leading-tight font-semibold text-navy-800">
                              {item.nome}
                            </p>
                            <div className="mt-auto flex items-center justify-between gap-1 pt-2">
                              {mine ? (
                                <span className="inline-flex items-center gap-1 text-xs font-semibold text-success">
                                  <Check className="size-3.5" aria-hidden />{" "}
                                  {item.preco ? "Comprado" : "Grátis"}
                                </span>
                              ) : (
                                <span
                                  className={cn(
                                    "inline-flex items-center gap-1 text-sm font-bold",
                                    balance >= item.preco
                                      ? "text-gold-600"
                                      : "text-ink-soft",
                                  )}
                                >
                                  {balance < item.preco ? (
                                    <Lock className="size-3.5" aria-hidden />
                                  ) : (
                                    <Coins className="size-3.5" aria-hidden />
                                  )}{" "}
                                  {item.preco}
                                </span>
                              )}
                              {mine && (
                                <button
                                  type="button"
                                  disabled={pending}
                                  onClick={() =>
                                    run(() => equipItem(item.slug, !wearing))
                                  }
                                  className={cn(
                                    "min-h-9 rounded-lg px-2.5 text-xs font-semibold",
                                    wearing
                                      ? "bg-navy-800 text-white"
                                      : "border border-line text-navy-800 hover:bg-mist",
                                  )}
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
