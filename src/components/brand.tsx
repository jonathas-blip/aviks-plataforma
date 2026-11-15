import { cn } from "@/lib/cn";

/** Marca AVIKs em texto (wordmark). Sobre fundo escuro usa dourado; sobre fundo claro usa navy. */
export function Wordmark({ tone = "dark", compact = false, className }: { tone?: "dark" | "light"; compact?: boolean; className?: string }) {
  return (
    <div className={cn("leading-none", className)}>
      <span
        className={cn(
          "font-display text-2xl font-extrabold tracking-tight",
          tone === "dark" ? "text-gold-500" : "text-navy-800",
        )}
      >
        AVIKs
      </span>
      {!compact && (
        <span
          className={cn(
            "mt-1.5 block text-[10px] font-semibold uppercase tracking-[0.18em]",
            tone === "dark" ? "text-white/70" : "text-ink-soft",
          )}
        >
          Educação Financeira Estratégica
        </span>
      )}
    </div>
  );
}
