"use client";

import { useActionState, useState } from "react";
import { Check, Copy, Loader2, MessageCircle, Share2, UserPlus } from "lucide-react";
import { inviteByEmail, type FriendState } from "./actions";

/** Convidar amigos: pelo e-mail de quem já usa o Aviks ou pelo link pessoal (serve também para quem ainda não tem conta). */
export function InvitePanel({ link, name }: { link: string; name: string }) {
  const [state, action, pending] = useActionState<FriendState, FormData>(inviteByEmail, {});
  const [copied, setCopied] = useState(false);
  const texto = `${name} quer ser seu amigo no Aviks Rotina! Bora fazer uma parceria de estudos e ganhar Vicoins 🤝 ${link}`;
  async function share() {
    if (navigator.share) return void (await navigator.share({ title: "Aviks Rotina", text: texto }).catch(() => {}));
    await copy();
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(texto);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {}
  }
  return (
    <section className="rounded-3xl bg-gradient-to-br from-navy-800 to-navy-900 p-5 text-white sm:p-6">
      <h2 className="flex items-center gap-2 font-display text-lg font-bold">
        <UserPlus className="size-5 text-gold-500" aria-hidden /> Convidar amigo
      </h2>
      <form action={action} className="mt-3 flex gap-2">
        <input name="email" type="email" required placeholder="E-mail de quem já usa o Aviks" aria-label="E-mail do amigo"
          className="min-h-12 min-w-0 flex-1 rounded-xl border-0 bg-white px-4 text-base text-ink" />
        <button disabled={pending} className="flex min-h-12 items-center gap-2 rounded-xl bg-gold-500 px-4 font-bold text-navy-950 disabled:opacity-60">
          {pending ? <Loader2 className="size-5 animate-spin" aria-hidden /> : <UserPlus className="size-5" aria-hidden />} Convidar
        </button>
      </form>
      {state.ok && <p className="mt-2 rounded-lg bg-green-600/90 px-3 py-2 text-sm">{state.ok}</p>}
      {state.error && <p className="mt-2 rounded-lg bg-wine/90 px-3 py-2 text-sm">{state.error}</p>}
      <p className="mt-4 text-sm text-white/80">Ou mande o seu link de convite (a pessoa aceita com um toque, mesmo se ainda não tiver conta):</p>
      <div className="mt-2 grid gap-2 sm:grid-cols-3">
        <button type="button" onClick={share} className="flex min-h-12 items-center justify-center gap-2 rounded-xl bg-white/15 font-bold hover:bg-white/25">
          <Share2 className="size-5" aria-hidden /> Enviar link
        </button>
        <a href={`https://wa.me/?text=${encodeURIComponent(texto)}`} target="_blank" rel="noopener"
          className="flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#25D366] font-bold text-white">
          <MessageCircle className="size-5" aria-hidden /> WhatsApp
        </a>
        <button type="button" onClick={copy} className="flex min-h-12 items-center justify-center gap-2 rounded-xl bg-white/15 font-bold hover:bg-white/25">
          {copied ? <Check className="size-5" aria-hidden /> : <Copy className="size-5" aria-hidden />} {copied ? "Copiado!" : "Copiar link"}
        </button>
      </div>
    </section>
  );
}
