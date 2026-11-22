"use client";

import { useActionState, useState } from "react";
import { Gift, Loader2, MessageCircle, X } from "lucide-react";
import { Avatar } from "@/components/avatar";
import { VicoinIcon } from "@/components/vicoin";
import { ITEMS, LOTES, type AvatarLook } from "@/lib/gamificacao/catalogo";
import { sendGift, sendMessage, type SimpleState } from "../social-actions";

const COINS = [5, 10, 20, 50];
// Roupinhas que dá para dar de presente: as pagas da loja, as de lote especial primeiro.
const GIFT_ITEMS = ITEMS.filter((i) => i.preco > 0).sort((a, b) => (a.lote === "basico" ? 1 : 0) - (b.lote === "basico" ? 1 : 0) || b.preco - a.preco);
const loteNome = (slug: string) => LOTES.find((l) => l.slug === slug)?.titulo ?? "";

/** Botões "Presente" e "Mensagem" no card do amigo, com a caixinha de presente. */
export function GiftBox({ friendId, friendName, look }: { friendId: string; friendName: string; look: AvatarLook }) {
  const [open, setOpen] = useState<"presente" | "mensagem" | null>(null);
  const [kind, setKind] = useState<"vicoins" | "item">("vicoins");
  const [coins, setCoins] = useState(10);
  const [item, setItem] = useState(GIFT_ITEMS[0]?.slug ?? "");
  const [gState, gAction, gPending] = useActionState<SimpleState, FormData>(sendGift, {});
  const [mState, mAction, mPending] = useActionState<SimpleState, FormData>(sendMessage, {});
  const chosen = GIFT_ITEMS.find((i) => i.slug === item);

  return (
    <>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <button type="button" onClick={() => setOpen("presente")} className="flex min-h-11 items-center justify-center gap-2 rounded-xl bg-gold-500 text-sm font-bold text-navy-950 hover:bg-gold-600">
          <Gift className="size-4" aria-hidden /> Mandar presente
        </button>
        <button type="button" onClick={() => setOpen("mensagem")} className="flex min-h-11 items-center justify-center gap-2 rounded-xl border-2 border-navy-800 text-sm font-bold text-navy-800">
          <MessageCircle className="size-4" aria-hidden /> Mensagem
        </button>
      </div>

      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center p-4 sm:items-center" role="dialog" aria-modal="true" aria-label={open === "presente" ? "Mandar presente" : "Mandar mensagem"}>
          <button type="button" aria-label="Fechar" onClick={() => setOpen(null)} className="absolute inset-0 bg-navy-950/70" />
          <div className="vicks-pop relative max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-3xl bg-surface p-5 shadow-2xl">
            <button type="button" onClick={() => setOpen(null)} aria-label="Fechar" className="absolute top-3 right-3 flex size-11 items-center justify-center rounded-full hover:bg-mist">
              <X className="size-5" />
            </button>

            {open === "presente" ? (
              gState.ok ? (
                <div className="py-6 text-center">
                  <p className="text-5xl" aria-hidden>🎁</p>
                  <p className="mt-2 font-display text-xl font-bold text-navy-800">Presente a caminho!</p>
                  <p className="mt-1 text-sm text-ink-soft">{gState.ok}</p>
                  <button type="button" onClick={() => setOpen(null)} className="mt-4 min-h-11 rounded-xl bg-navy-800 px-5 font-bold text-white">Fechar</button>
                </div>
              ) : (
                <form action={gAction}>
                  <h2 className="pr-10 font-display text-xl font-bold text-navy-800">🎁 Presente para {friendName}</h2>
                  <input type="hidden" name="to" value={friendId} />
                  <input type="hidden" name="kind" value={kind} />
                  <div className="mt-4 grid grid-cols-2 gap-2 rounded-xl bg-mist p-1">
                    {(["vicoins", "item"] as const).map((k) => (
                      <button key={k} type="button" onClick={() => setKind(k)} aria-pressed={kind === k}
                        className={`min-h-11 rounded-lg text-sm font-bold ${kind === k ? "bg-white text-navy-800 shadow" : "text-ink-soft"}`}>
                        {k === "vicoins" ? "Vicoins" : "Roupinha"}
                      </button>
                    ))}
                  </div>

                  {kind === "vicoins" ? (
                    <>
                      <input type="hidden" name="coins" value={coins} />
                      <div className="mt-4 grid grid-cols-4 gap-2">
                        {COINS.map((c) => (
                          <button key={c} type="button" onClick={() => setCoins(c)} aria-pressed={coins === c}
                            className={`flex min-h-14 flex-col items-center justify-center rounded-xl border-2 font-display font-bold ${coins === c ? "border-gold-500 bg-gold-100 text-navy-800" : "border-line text-ink"}`}>
                            <VicoinIcon className="size-5" /> {c}
                          </button>
                        ))}
                      </div>
                      <p className="mt-2 text-xs text-ink-soft">Sai do seu saldo e entra no do seu amigo quando ele abrir o presente.</p>
                    </>
                  ) : (
                    <>
                      <input type="hidden" name="item" value={item} />
                      {chosen && (
                        <div className="mx-auto mt-4 w-32 rounded-2xl bg-gradient-to-b from-[#eef4fb] to-[#cfdcec] p-1">
                          <Avatar look={{ ...look, equipped: { ...look.equipped, [chosen.slot]: chosen.slug } }} className="w-full rounded-xl" title={chosen.nome} />
                        </div>
                      )}
                      <select value={item} onChange={(e) => setItem(e.target.value)} aria-label="Roupinha"
                        className="mt-3 min-h-12 w-full rounded-xl border-2 border-line bg-white px-3 text-base">
                        {GIFT_ITEMS.map((i) => (
                          <option key={i.slug} value={i.slug}>{i.nome} · {i.preco} Vicoins{loteNome(i.lote) ? ` · ${loteNome(i.lote)}` : ""}</option>
                        ))}
                      </select>
                      <p className="mt-2 text-xs text-ink-soft">Aparece já vestida no Vicks do seu amigo para ele ver como fica.</p>
                    </>
                  )}

                  <label className="mt-4 block text-sm font-semibold text-navy-800" htmlFor={`msg-${friendId}`}>Bilhete (opcional)</label>
                  <textarea id={`msg-${friendId}`} name="message" rows={2} maxLength={300} placeholder="Ex.: Bora manter a parceria! 💪"
                    className="mt-1 w-full rounded-xl border-2 border-line px-3 py-2 text-base" />
                  {gState.error && <p className="mt-2 rounded-lg bg-wine/10 px-3 py-2 text-sm font-semibold text-wine">{gState.error}</p>}
                  <button disabled={gPending} className="mt-4 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-gold-500 font-display font-bold text-navy-950 disabled:opacity-60">
                    {gPending ? <Loader2 className="size-5 animate-spin" aria-hidden /> : <Gift className="size-5" aria-hidden />}
                    Mandar {kind === "vicoins" ? `${coins} Vicoins` : `${chosen?.nome ?? "roupinha"} (${chosen?.preco ?? 0} Vicoins)`}
                  </button>
                </form>
              )
            ) : mState.ok ? (
              <div className="py-6 text-center">
                <p className="text-5xl" aria-hidden>💬</p>
                <p className="mt-2 font-display text-xl font-bold text-navy-800">{mState.ok}</p>
                <button type="button" onClick={() => setOpen(null)} className="mt-4 min-h-11 rounded-xl bg-navy-800 px-5 font-bold text-white">Fechar</button>
              </div>
            ) : (
              <form action={mAction}>
                <h2 className="pr-10 font-display text-xl font-bold text-navy-800">💬 Mensagem para {friendName}</h2>
                <input type="hidden" name="to" value={friendId} />
                <textarea name="body" rows={4} maxLength={1000} required placeholder="Escreva aqui…" aria-label="Mensagem"
                  className="mt-4 w-full rounded-xl border-2 border-line px-3 py-2 text-base" />
                {mState.error && <p className="mt-2 rounded-lg bg-wine/10 px-3 py-2 text-sm font-semibold text-wine">{mState.error}</p>}
                <button disabled={mPending} className="mt-3 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-navy-800 font-display font-bold text-white disabled:opacity-60">
                  {mPending ? <Loader2 className="size-5 animate-spin" aria-hidden /> : <MessageCircle className="size-5" aria-hidden />} Enviar mensagem
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
