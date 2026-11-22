import type { Metadata } from "next";
import Link from "next/link";
import { Gift, Inbox } from "lucide-react";
import { getSessionContext } from "@/lib/auth";
import { getInbox } from "@/lib/data/social";
import { itemBySlug } from "@/lib/gamificacao/catalogo";
import { PageHeader } from "@/components/ui";
import { VicoinIcon } from "@/components/vicoin";
import { claimGift } from "../social-actions";

export const metadata: Metadata = { title: "Mensagens e presentes" };

const fmt = (d: Date) => new Date(d).toLocaleString("pt-BR", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "America/Sao_Paulo" });
const ICON = { mensagem: "💬", presente: "🎁", amizade: "🤝", sistema: "📣" } as const;

export default async function MensagensPage() {
  const ctx = await getSessionContext();
  const msgs = await getInbox(ctx.userId);
  const fechados = msgs.filter((m) => m.kind === "presente" && m.gift_id && !m.gift_claimed).length;

  return (
    <>
      <PageHeader eyebrow="Sua caixa" title="Mensagens e presentes" description="Presentes, pedidos de amizade e mensagens dos seus amigos chegam aqui." />
      {fechados > 0 && (
        <p className="mb-4 flex items-center gap-2 rounded-2xl border-2 border-gold-500 bg-gold-100 px-4 py-3 font-semibold text-navy-800">
          <Gift className="size-5 text-gold-600" aria-hidden /> Você tem {fechados} {fechados === 1 ? "presente" : "presentes"} para abrir!
        </p>
      )}
      {msgs.length ? (
        <ul className="space-y-3">
          {msgs.map((m) => {
            const novo = !m.read_at;
            const item = m.gift_kind === "item" ? itemBySlug(m.gift_item) : null;
            return (
              <li key={m.id} className={`rounded-2xl border p-4 ${novo ? "border-gold-500 bg-gold-100/60" : "border-line bg-surface"}`}>
                <div className="flex items-start gap-3">
                  <span className="text-2xl" aria-hidden>{ICON[m.kind]}</span>
                  <div className="min-w-0 flex-1">
                    <p className={`text-navy-800 ${novo ? "font-bold" : "font-semibold"}`}>{m.title}</p>
                    <p className="text-xs text-ink-soft">{fmt(m.created_at)}{novo ? " · nova" : ""}</p>
                    {m.body && <p className="mt-2 rounded-xl bg-white/70 px-3 py-2 text-sm whitespace-pre-wrap text-ink">“{m.body}”</p>}

                    {m.kind === "presente" && m.gift_id && (
                      m.gift_claimed ? (
                        <p className="mt-2 inline-flex items-center gap-2 rounded-full bg-green-100 px-3 py-1 text-sm font-semibold text-green-800">
                          {m.gift_kind === "vicoins" ? <>+{m.gift_coins} <VicoinIcon className="size-4" /> no seu saldo</> : <>👕 {item?.nome ?? "Roupinha"} no seu armário</>}
                        </p>
                      ) : (
                        <form action={claimGift} className="mt-3">
                          <input type="hidden" name="gift" value={m.gift_id} />
                          <button className="vicks-pop flex min-h-12 items-center gap-2 rounded-xl bg-gold-500 px-5 font-display font-bold text-navy-950 hover:bg-gold-600">
                            <Gift className="size-5" aria-hidden /> Abrir presente
                          </button>
                        </form>
                      )
                    )}

                    {m.kind === "amizade" && m.friendship_status === "pendente" && (
                      <Link href="/amigos" className="mt-3 inline-flex min-h-11 items-center rounded-xl bg-navy-800 px-4 text-sm font-bold text-white">
                        Ver pedido de amizade
                      </Link>
                    )}
                    {m.kind === "mensagem" && (
                      <Link href="/amigos" className="mt-2 inline-block text-sm font-semibold text-navy-800 underline">Responder em Amigos</Link>
                    )}
                    {m.kind === "presente" && m.gift_claimed && m.gift_kind === "item" && (
                      <Link href="/armario" className="ml-2 text-sm font-semibold text-navy-800 underline">Vestir no armário</Link>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="rounded-3xl bg-mist p-8 text-center">
          <Inbox className="mx-auto size-10 text-ink-soft" aria-hidden />
          <p className="mt-2 font-semibold text-navy-800">Sua caixa está vazia</p>
          <p className="text-sm text-ink-soft">Adicione amigos para trocar mensagens e presentes.</p>
          <Link href="/amigos" className="mt-4 inline-flex min-h-11 items-center rounded-xl bg-navy-800 px-4 text-sm font-bold text-white">Ir para Amigos</Link>
        </div>
      )}
    </>
  );
}
