"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import {
  ArrowLeft,
  Award,
  Bell,
  BookOpen,
  BookMarked,
  Dumbbell,
  GraduationCap,
  Languages,
  LayoutDashboard,
  LifeBuoy,
  Library,
  LogOut,
  Menu,
  MessageSquareHeart,
  Newspaper,
  PanelLeftClose,
  PanelLeftOpen,
  Route,
  Settings,
  Shirt,
  Heart,
  Trophy,
  ShieldCheck,
  Users,
  X,
  type LucideIcon,
  Star,
  Rocket,
} from "lucide-react";
import { Wordmark } from "./brand";
import { ServiceWorkerRegister } from "./service-worker";
import { cn } from "@/lib/cn";

type NavItem = { href: string; label: string; icon: LucideIcon };

const NAV: NavItem[] = [
  { href: "/dashboard", label: "Rotina de hoje", icon: LayoutDashboard },
  { href: "/amigos", label: "Amigos", icon: Users },
  { href: "/mensagens", label: "Mensagens e presentes", icon: Bell },
  { href: "/treinos", label: "Treinos", icon: Dumbbell },
  { href: "/leitura", label: "Leitura Diária", icon: BookMarked },
  { href: "/trilha", label: "Minha Trilha", icon: Route },
  { href: "/cursos", label: "Meus Cursos", icon: GraduationCap },
  { href: "/impulso", label: "Vídeos de Impulso", icon: Rocket },
  { href: "/news", label: "Aviks News", icon: Newspaper },
  { href: "/espiritualidade", label: "Espiritualidade", icon: BookOpen },
  { href: "/idiomas", label: "Aviks Idiomas", icon: Languages },
  { href: "/biblioteca", label: "Biblioteca e Materiais", icon: Library },
  { href: "/estrelas", label: "Estrelas e Loja", icon: Star },
  { href: "/vicks", label: "Cuidar do Vicks", icon: Heart },
  { href: "/armario", label: "Armário do Vicks", icon: Shirt },
  { href: "/conquistas", label: "Conquistas", icon: Trophy },
  { href: "/certificados", label: "Certificados", icon: Award },
  { href: "/avaliar", label: "Avaliar e sugerir", icon: MessageSquareHeart },
  { href: "/ajuda", label: "Ajuda e chamados", icon: LifeBuoy },
  { href: "/configuracoes", label: "Configurações", icon: Settings },
];
/** Só o administrador vê (editores e alunos ficam com o menu comum). */
const ADMIN_ITEM: NavItem = { href: "/admin/usuarios", label: "Painel do administrador", icon: ShieldCheck };

const STORAGE_KEY = "aviks:sidebar-collapsed";

type Props = {
  children: ReactNode;
  userName: string;
  userEmail: string;
  roleLabel: string;
  isAdmin: boolean;
  unread: number;
};

/** Sino da caixa de mensagens (presentes, pedidos de amizade e mensagens), com o número de não lidas. */
function BellLink({ unread, light }: { unread: number; light?: boolean }) {
  return (
    <Link
      href="/mensagens"
      aria-label={unread ? `Mensagens: ${unread} não ${unread === 1 ? "lida" : "lidas"}` : "Mensagens"}
      className={cn("relative flex size-11 items-center justify-center rounded-lg", light ? "text-white hover:bg-white/10" : "text-white/80 hover:bg-white/5 hover:text-white")}
    >
      <Bell className={cn("size-6", unread && "vicks-ring")} aria-hidden />
      {unread > 0 && (
        <span className="absolute top-1 right-1 flex min-w-5 items-center justify-center rounded-full bg-wine px-1 text-[11px] leading-5 font-bold text-white">
          {unread > 9 ? "9+" : unread}
        </span>
      )}
    </Link>
  );
}

export function AppShell({ children, userName, userEmail, roleLabel, isAdmin, unread }: Props) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const items = isAdmin ? [ADMIN_ITEM, ...NAV] : NAV;

  // Preferência local do usuário (conveniência; a página funciona sem ela).
  useEffect(() => {
    try {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- leitura única de preferência local após hidratação
      setCollapsed(localStorage.getItem(STORAGE_KEY) === "1");
    } catch {}
  }, []);

  function toggleCollapsed() {
    setCollapsed((c) => {
      try {
        localStorage.setItem(STORAGE_KEY, c ? "0" : "1");
      } catch {}
      return !c;
    });
  }

  // Fecha o menu móvel ao navegar e com a tecla Esc.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sincroniza o menu com a rota
    setMobileOpen(false);
    // Garante que a página nunca fique travada sem rolagem depois de navegar pelo menu.
    document.body.style.overflow = "";
  }, [pathname]);
  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMobileOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  const navList = (compact: boolean) => (
    <nav aria-label="Menu principal" className="flex-1 overflow-y-auto px-3 py-4">
      <ul className="space-y-1">
        {items.map(({ href, label, icon: Icon }) => {
          const active = isActive(href);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                aria-label={compact ? label : undefined}
                title={compact ? label : undefined}
                className={cn(
                  "flex min-h-11 items-center gap-3 rounded-lg px-3 text-[15px] font-medium transition-colors",
                  active ? "bg-white/10 text-white" : "text-white/70 hover:bg-white/5 hover:text-white",
                  compact && "justify-center px-0",
                )}
              >
                <Icon className={cn("size-5 shrink-0", active ? "text-gold-500" : "")} aria-hidden />
                {!compact && <span className="truncate">{label}</span>}
                {active && !compact && <span aria-hidden className="ml-auto h-5 w-0.5 rounded bg-gold-500" />}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );

  const userBlock = (compact: boolean) => (
    <div className="border-t border-white/10 p-3">
      {!compact && (
        <div className="mb-2 px-3">
          <p className="truncate text-sm font-semibold text-white">{userName}</p>
          <p className="truncate text-xs text-white/60">
            {roleLabel} · {userEmail}
          </p>
        </div>
      )}
      <form action="/auth/signout" method="post">
        <button
          type="submit"
          aria-label="Sair da plataforma"
          title={compact ? "Sair" : undefined}
          className={cn(
            "flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-[15px] text-white/70 hover:bg-white/5 hover:text-white",
            compact && "justify-center px-0",
          )}
        >
          <LogOut className="size-5" aria-hidden />
          {!compact && "Sair"}
        </button>
      </form>
    </div>
  );

  return (
    <div className="min-h-dvh lg:flex">
      <ServiceWorkerRegister />
      {/* Sidebar desktop */}
      <aside
        className={cn(
          "sticky top-0 hidden h-dvh shrink-0 flex-col bg-navy-900 transition-[width] duration-200 lg:flex print:hidden",
          collapsed ? "w-[76px]" : "w-[248px]",
        )}
      >
        <div className={cn("flex items-center gap-2 px-5 pt-6 pb-4", collapsed && "justify-center px-0")}>
          {!collapsed && <Wordmark className="flex-1" />}
          {!collapsed && <BellLink unread={unread} />}
          <button
            type="button"
            onClick={toggleCollapsed}
            aria-label={collapsed ? "Expandir menu" : "Recolher menu"}
            aria-expanded={!collapsed}
            className="flex size-10 items-center justify-center rounded-lg text-white/70 hover:bg-white/5 hover:text-white"
          >
            {collapsed ? <PanelLeftOpen className="size-5" /> : <PanelLeftClose className="size-5" />}
          </button>
        </div>
        {navList(collapsed)}
        {userBlock(collapsed)}
      </aside>

      {/* Barra superior mobile/tablet */}
      <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-2 bg-navy-900 px-3 lg:hidden print:hidden">
        <div className="flex min-w-0 items-center gap-1">
          {pathname !== "/dashboard" && <BackButton />}
          <Link href="/dashboard" aria-label="Aviks, ir para a rotina de hoje" className="min-w-0">
            <Wordmark compact />
          </Link>
        </div>
        <div className="flex items-center">
        <BellLink unread={unread} light />
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          aria-label="Abrir menu"
          aria-expanded={mobileOpen}
          aria-controls="menu-movel"
          className="flex size-11 items-center justify-center rounded-lg text-white hover:bg-white/10"
        >
          <Menu className="size-6" />
        </button>
        </div>
      </header>

      {/* Menu móvel (gaveta) */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu" id="menu-movel">
          <button
            type="button"
            aria-label="Fechar menu"
            onClick={() => setMobileOpen(false)}
            className="absolute inset-0 bg-navy-950/60"
          />
          <div className="absolute inset-y-0 left-0 flex w-[min(86vw,320px)] flex-col bg-navy-900 shadow-2xl">
            <div className="flex items-center justify-between px-5 pt-5 pb-3">
              <Wordmark />
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Fechar menu"
                className="flex size-11 items-center justify-center rounded-lg text-white/80 hover:bg-white/10"
              >
                <X className="size-6" />
              </button>
            </div>
            {navList(false)}
            {userBlock(false)}
          </div>
        </div>
      )}

      {/* overflow-x-clip: nada escapa para os lados (no iPhone isso "afasta" a página e desloca o que é fixo). */}
      <main id="conteudo" className="min-w-0 flex-1 overflow-x-clip">
        <div className="mx-auto w-full max-w-7xl px-4 pt-6 pb-[calc(7rem+env(safe-area-inset-bottom))] sm:px-6 lg:px-10 lg:py-10">{children}</div>
      </main>
    </div>
  );
}

/** Volta para a tela anterior; se a página foi aberta direto, vai para o estudo de hoje. */
function BackButton() {
  const router = useRouter();
  return (
    <button
      type="button"
      onClick={() => (window.history.length > 1 ? router.back() : router.push("/dashboard"))}
      aria-label="Voltar"
      className="flex size-11 shrink-0 items-center justify-center rounded-lg text-white hover:bg-white/10"
    >
      <ArrowLeft className="size-6" aria-hidden />
    </button>
  );
}
