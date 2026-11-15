import { Wordmark } from "./brand";

/** Estrutura exibida enquanto a sessão é carregada (mesmas dimensões do AppShell, sem saltos de layout). */
export function ShellSkeleton() {
  return (
    <div className="min-h-dvh lg:flex" aria-busy="true" aria-label="Carregando">
      <aside className="sticky top-0 hidden h-dvh w-[248px] shrink-0 flex-col bg-navy-900 px-5 pt-6 lg:flex">
        <Wordmark />
        <div className="mt-8 space-y-3">
          {Array.from({ length: 8 }, (_, i) => (
            <div key={i} className="h-9 rounded-lg bg-white/5" />
          ))}
        </div>
      </aside>
      <header className="flex h-16 items-center bg-navy-900 px-4 lg:hidden">
        <Wordmark compact />
      </header>
      <main className="min-w-0 flex-1">
        <div className="mx-auto w-full max-w-7xl animate-pulse px-4 py-6 sm:px-6 lg:px-10 lg:py-10">
          <div className="h-4 w-24 rounded bg-line" />
          <div className="mt-3 h-8 w-2/3 max-w-lg rounded bg-line" />
          <div className="mt-8 grid gap-5 xl:grid-cols-2">
            <div className="h-72 rounded-2xl bg-surface" />
            <div className="h-72 rounded-2xl bg-paper-2" />
          </div>
        </div>
      </main>
    </div>
  );
}
