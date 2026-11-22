import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { getAllTickets } from "@/lib/data/admin";
import { PageHeader } from "@/components/ui";
import { answerTicket } from "../../ajuda/actions";
import { AdminNav } from "../admin-nav";

export const metadata: Metadata = { title: "Chamados" };

const STATUS = { aberto: "bg-wine text-white", respondido: "bg-green-100 text-green-800", fechado: "bg-mist text-ink-soft" };
const fmt = (d: Date) => new Date(d).toLocaleString("pt-BR", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "America/Sao_Paulo" });

export default async function AdminChamadosPage() {
  const ctx = await requireAdmin();
  const tickets = await getAllTickets(ctx.userId);
  const abertos = tickets.filter((t) => t.status === "aberto").length;
  return (
    <>
      <PageHeader eyebrow="Só você vê" title="Chamados" description="Pedidos de ajuda dos alunos. Responda aqui: a resposta aparece para a pessoa em Ajuda e chamados." />
      <AdminNav active="/admin/chamados" badge={abertos} />
      {tickets.length ? (
        <ul className="space-y-4">
          {tickets.map((t) => (
            <li key={t.id} id={`chamado-${t.id}`} className="rounded-2xl border border-line bg-surface p-4 sm:p-5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-semibold text-navy-800">{t.subject}</p>
                  <p className="text-xs text-ink-soft">
                    <Link href={`/admin/usuarios/${t.user_id}`} className="underline">{t.full_name ?? "Usuário"}</Link> · {fmt(t.created_at)}
                  </p>
                </div>
                <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${STATUS[t.status]}`}>{t.status}</span>
              </div>
              <p className="mt-3 text-sm whitespace-pre-wrap text-ink">{t.message}</p>
              <form action={answerTicket} className="mt-3">
                <input type="hidden" name="id" value={t.id} />
                <textarea name="reply" rows={3} defaultValue={t.reply ?? ""} maxLength={4000} aria-label="Resposta"
                  placeholder="Escreva a resposta para o aluno" className="w-full rounded-xl border border-line bg-white px-3 py-2 text-base" />
                <div className="mt-2 flex flex-wrap gap-2">
                  <button name="acao" value="responder" className="min-h-11 rounded-xl bg-navy-800 px-4 text-sm font-semibold text-white">
                    {t.reply ? "Atualizar resposta" : "Responder"}
                  </button>
                  {t.status !== "fechado" ? (
                    <button name="acao" value="fechar" className="min-h-11 rounded-xl border border-line px-4 text-sm font-semibold text-navy-800">Marcar como resolvido</button>
                  ) : (
                    <button name="acao" value="reabrir" className="min-h-11 rounded-xl border border-line px-4 text-sm font-semibold text-navy-800">Reabrir</button>
                  )}
                </div>
              </form>
            </li>
          ))}
        </ul>
      ) : (
        <p className="rounded-2xl bg-mist p-6 text-center text-ink-soft">Nenhum chamado ainda. 🎉</p>
      )}
    </>
  );
}
