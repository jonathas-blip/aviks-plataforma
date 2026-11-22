import Link from "next/link";
import { LifeBuoy, MessageSquareHeart, ShieldCheck, UserPlus, Users } from "lucide-react";
import { cn } from "@/lib/cn";

const TABS = [
  { href: "/admin/usuarios", label: "Usuários e adesão", icon: Users },
  { href: "/admin/chamados", label: "Chamados", icon: LifeBuoy },
  { href: "/admin/sugestoes", label: "Sugestões", icon: MessageSquareHeart },
  { href: "/admin/convidar", label: "Convidar", icon: UserPlus },
  { href: "/admin", label: "Conteúdo", icon: ShieldCheck },
] as const;

/** Abas do painel do administrador. */
export function AdminNav({ active, badge }: { active: (typeof TABS)[number]["href"]; badge?: number }) {
  return (
    <nav aria-label="Painel do administrador" className="-mx-4 mb-6 overflow-x-auto px-4">
      <ul className="flex min-w-max gap-2">
        {TABS.map(({ href, label, icon: Icon }) => (
          <li key={href}>
            <Link
              href={href}
              aria-current={active === href ? "page" : undefined}
              className={cn(
                "flex min-h-11 items-center gap-2 rounded-full border px-4 text-sm font-semibold",
                active === href ? "border-navy-800 bg-navy-800 text-white" : "border-line bg-surface text-navy-800 hover:border-navy-800",
              )}
            >
              <Icon className="size-4" aria-hidden /> {label}
              {href === "/admin/chamados" && badge ? (
                <span className="rounded-full bg-wine px-2 py-0.5 text-xs font-bold text-white">{badge}</span>
              ) : null}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
