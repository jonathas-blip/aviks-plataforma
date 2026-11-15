import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/cn";

export function PageHeader({ eyebrow, title, description, actions }: { eyebrow?: string; title: string; description?: ReactNode; actions?: ReactNode }) {
  return (
    <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {eyebrow && <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-600">{eyebrow}</p>}
        <h1 className="mt-1 font-display text-2xl font-bold text-navy-800 sm:text-3xl">{title}</h1>
        {description && <div className="mt-2 max-w-3xl text-[15px] leading-relaxed text-ink-soft">{description}</div>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>}
    </header>
  );
}

export function Card({ className, ...props }: ComponentProps<"section">) {
  return <section className={cn("rounded-2xl border border-line bg-surface p-5 sm:p-6", className)} {...props} />;
}

const STATUS: Record<string, { label: string; className: string }> = {
  rascunho: { label: "Rascunho", className: "bg-mist text-ink-soft border-line" },
  em_revisao: { label: "Em revisão", className: "bg-gold-100 text-warning border-gold-500/40" },
  aprovado: { label: "Aprovado", className: "bg-navy-100 text-navy-800 border-navy-700/20" },
  agendado: { label: "Agendado", className: "bg-navy-100 text-navy-800 border-navy-700/20" },
  publicado: { label: "Publicado", className: "bg-success/10 text-success border-success/30" },
  pendente: { label: "Pendente de validação", className: "bg-gold-100 text-warning border-gold-500/40" },
  verificado: { label: "Verificado", className: "bg-success/10 text-success border-success/30" },
  reprovado: { label: "Reprovado", className: "bg-danger/5 text-danger border-danger/30" },
  indisponivel: { label: "Indisponível", className: "bg-mist text-ink-soft border-line" },
};

export function StatusBadge({ status }: { status: string }) {
  const s = STATUS[status] ?? { label: status, className: "bg-mist text-ink-soft border-line" };
  return (
    <span className={cn("inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap", s.className)}>
      {s.label}
    </span>
  );
}

export function ProgressBar({ value, label, tone = "navy" }: { value: number; label: string; tone?: "navy" | "gold" }) {
  const pct = Math.max(0, Math.min(100, Math.round(value)));
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between text-sm">
        <span className="text-ink-soft">{label}</span>
        <span className="font-semibold text-ink tabular-nums">{pct}%</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-mist" role="progressbar" aria-label={label} aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
        <div className={cn("h-full rounded-full", tone === "gold" ? "bg-gold-500" : "bg-navy-800")} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export function EmptyState({ icon: Icon, title, children, action }: { icon: LucideIcon; title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-line bg-surface px-6 py-12 text-center">
      <span className="flex size-12 items-center justify-center rounded-full bg-mist">
        <Icon className="size-6 text-navy-700" aria-hidden />
      </span>
      <h2 className="mt-4 font-display text-lg font-semibold text-navy-800">{title}</h2>
      {children && <div className="mt-2 max-w-md text-sm leading-relaxed text-ink-soft">{children}</div>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function ButtonLink({ href, variant = "primary", className, children }: { href: string; variant?: "primary" | "secondary" | "gold"; className?: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className={cn(
        "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-4 text-sm font-semibold transition-colors",
        variant === "primary" && "bg-navy-800 text-white hover:bg-navy-700",
        variant === "secondary" && "border border-line bg-surface text-navy-800 hover:bg-mist",
        variant === "gold" && "bg-gold-500 text-navy-950 hover:bg-gold-600 hover:text-white",
        className,
      )}
    >
      {children}
    </Link>
  );
}

export function Stat({ label, value, hint }: { label: string; value: ReactNode; hint?: string }) {
  return (
    <div className="rounded-2xl border border-line bg-surface p-4 sm:p-5">
      <p className="text-xs font-medium uppercase tracking-wide text-ink-soft">{label}</p>
      <p className="mt-2 font-display text-2xl font-bold text-navy-800 tabular-nums">{value}</p>
      {hint && <p className="mt-1 text-xs text-ink-soft">{hint}</p>}
    </div>
  );
}
