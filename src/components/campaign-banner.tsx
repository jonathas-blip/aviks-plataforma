"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { ShoppingBag, Sparkles, X } from "lucide-react";
import { Avatar } from "@/components/avatar";
import { itemBySlug, kitBySlug, type AvatarLook } from "@/lib/gamificacao/catalogo";

/**
 * Campanha do Vicks do momento (troca a cada 1–2 meses: mude só este objeto e o `slug`).
 * O banner aparece ao entrar; "Não mostrar de novo" esconde de vez neste aparelho, e fechar sem marcar esconde só hoje.
 */
const CAMPAIGN = {
  slug: "natal-2026",
  until: "2027-01-06",
  eyebrow: "Campanha de Natal 🎄",
  title: "O Papai Noel decidiu se juntar ao mundo Vicks!",
  text: "E não veio sozinho: a Mamãe Noel e a Rena também querem um Vicks pra chamar de seu. Resgate as roupinhas personalizadas na loja antes que o trenó vá embora!",
  kits: ["kit-papai-noel", "kit-mamae-noel", "kit-rena"],
  cta: "Ver o Lote de Natal",
  href: "/loja?aba=conjuntos",
};

const KEY_NEVER = `aviks:campanha-${CAMPAIGN.slug}:nunca`;
const KEY_TODAY = `aviks:campanha-${CAMPAIGN.slug}:fechado`;

export function CampaignBanner({ look, today }: { look: AvatarLook; today: string }) {
  const [open, setOpen] = useState(false);
  const [never, setNever] = useState(false);

  useEffect(() => {
    if (today > CAMPAIGN.until) return;
    try {
      if (localStorage.getItem(KEY_NEVER) === "1" || localStorage.getItem(KEY_TODAY) === today) return;
    } catch {}
    const t = setTimeout(() => setOpen(true), 600);
    return () => clearTimeout(t);
  }, [today]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  });

  function close() {
    try {
      localStorage.setItem(never ? KEY_NEVER : KEY_TODAY, never ? "1" : today);
    } catch {}
    setOpen(false);
  }

  if (!open) return null;

  const kitLook = (slug: string): AvatarLook => {
    const kit = kitBySlug(slug);
    return { ...look, equipped: { ...look.equipped, ...Object.fromEntries((kit?.itens ?? []).map((s) => [itemBySlug(s)?.slot, s])) } };
  };

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center p-4 sm:items-center" role="dialog" aria-modal="true" aria-labelledby="campanha-titulo">
      <button type="button" aria-label="Fechar" onClick={close} className="absolute inset-0 bg-navy-950/70" />
      <div className="vicks-pop relative w-full max-w-md overflow-hidden rounded-3xl border-2 border-gold-500 bg-gradient-to-b from-[#b42318] to-[#7a1410] text-white shadow-2xl">
        <span aria-hidden className="pointer-events-none absolute inset-0 opacity-30 [background-image:radial-gradient(white_1.5px,transparent_1.5px)] [background-size:22px_22px]" />
        <button
          type="button"
          onClick={close}
          aria-label="Fechar o banner da campanha"
          className="absolute top-3 right-3 z-10 flex size-11 items-center justify-center rounded-full bg-white/15 hover:bg-white/25"
        >
          <X className="size-5" />
        </button>
        <div className="relative px-5 pt-6 pb-5">
          <p className="flex items-center gap-1.5 text-xs font-bold tracking-widest text-gold-500 uppercase">
            <Sparkles className="size-4" aria-hidden /> {CAMPAIGN.eyebrow}
          </p>
          <h2 id="campanha-titulo" className="mt-2 pr-10 font-display text-2xl leading-tight font-bold">
            {CAMPAIGN.title} 🎅
          </h2>
          <p className="mt-2 text-[15px] leading-snug text-white/90">{CAMPAIGN.text}</p>
          <div className="mt-4 grid grid-cols-3 gap-2">
            {CAMPAIGN.kits.map((slug) => (
              <figure key={slug} className="rounded-2xl bg-white/95 p-1.5 text-center">
                <Avatar look={kitLook(slug)} className="w-full rounded-xl" title={kitBySlug(slug)?.nome} />
                <figcaption className="mt-1 text-[11px] leading-tight font-bold text-navy-800">{kitBySlug(slug)?.nome}</figcaption>
              </figure>
            ))}
          </div>
          <Link
            href={CAMPAIGN.href}
            onClick={close}
            className="mt-5 flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-gold-500 font-display font-bold text-navy-950 hover:bg-gold-600"
          >
            <ShoppingBag className="size-5" aria-hidden /> {CAMPAIGN.cta}
          </Link>
          <label className="mt-3 flex min-h-11 cursor-pointer items-center justify-center gap-2 text-sm text-white/85">
            <input type="checkbox" checked={never} onChange={(e) => setNever(e.target.checked)} className="size-5 accent-gold-500" />
            Não mostrar de novo
          </label>
        </div>
      </div>
    </div>,
    document.body,
  );
}
