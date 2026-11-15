import { cn } from "@/lib/cn";

/** Logo do Aviks (mesmo desenho do ícone do app). */
export function LogoMark({ className }: { className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- SVG estático do próprio app
    <img src="/icons/icon.svg" alt="" aria-hidden className={cn("size-9 shrink-0 rounded-[10px] shadow-sm", className)} />
  );
}

/** Marca Aviks: logo + nome. Sobre fundo escuro usa dourado; sobre fundo claro usa navy. */
export function Wordmark({ tone = "dark", compact = false, className }: { tone?: "dark" | "light"; compact?: boolean; className?: string }) {
  return (
    <div className={cn("flex items-center gap-2.5 leading-none", className)}>
      <LogoMark className={compact ? "size-9" : "size-10"} />
      <div className="min-w-0">
        <span className={cn("font-display text-2xl font-extrabold tracking-tight", tone === "dark" ? "text-gold-500" : "text-navy-800")}>Aviks</span>
        {!compact && (
          <span className={cn("mt-1 block text-[9px] font-semibold tracking-[0.16em] uppercase", tone === "dark" ? "text-white/70" : "text-ink-soft")}>
            Educação Financeira Estratégica
          </span>
        )}
      </div>
    </div>
  );
}
