import type { Metadata } from "next";
import { getSessionContext } from "@/lib/auth";
import { getMyTickets } from "@/lib/data/admin";
import { PageHeader } from "@/components/ui";
import { TicketForm } from "./ticket-form";

export const metadata: Metadata = { title: "Ajuda e chamados" };

const STATUS = { aberto: { t: "Aguardando resposta", c: "bg-gold-100 text-navy-800" }, respondido: { t: "Respondido", c: "bg-green-100 text-green-800" }, fechado: { t: "Resolvido", c: "bg-mist text-ink-soft" } };
const fmt = (d: Date) => new Date(d).toLocaleString("pt-BR", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "America/Sao_Paulo" });

export default async function AjudaPage() {
  const ctx = await getSessionContext();
  const tickets = await getMyTickets(ctx.userId);
  return (
    <>
      <PageHeader eyebrow="Estamos aqui" title="Ajuda e chamados" description="Abra um chamado e acompanhe a resposta da equipe Aviks." />
      <div className="grid gap-6 lg:grid-cols-2">
        <TicketForm />
        <section>
          <h2 className="font-display text-lg font-semibold text-navy-800">Seus chamados</h2>
          {tickets.length ? (
            <ul className="mt-3 space-y-3">
              {tickets.map((t) => (
                <li key={t.id} className="rounded-2xl border border-line bg-surface p-4">
                  <div className="flex items-start justify-between gap-3">
                    <p className="font-semibold text-navy-800">{t.subject}</p>
                    <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-bold ${STATUS[t.status].c}`}>{STATUS[t.status].t}</span>
                  </div>
                  <p className="mt-1 text-xs text-ink-soft">{fmt(t.created_at)}</p>
                  <p className="mt-2 text-sm whitespace-pre-wrap text-ink">{t.message}</p>
                  {t.reply && (
                    <div className="mt-3 rounded-xl border-l-4 border-gold-500 bg-gold-100 p-3 text-sm">
                      <p className="font-semibold text-navy-800">Resposta da equipe Aviks {t.replied_at ? `· ${fmt(t.replied_at)}` : ""}</p>
                      <p className="mt-1 whitespace-pre-wrap text-ink">{t.reply}</p>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 rounded-2xl bg-mist p-4 text-sm text-ink-soft">Você ainda não abriu nenhum chamado.</p>
          )}
        </section>
      </div>
    </>
  );
}
