import { Wordmark } from "./brand";

/** Exibida quando DATABASE_URL não está configurada. */
export function SetupNotice({ inline = false }: { inline?: boolean }) {
  const body = (
    <div className="w-full max-w-xl rounded-2xl bg-surface p-6 shadow-xl sm:p-8">
      <Wordmark tone="light" />
      <h1 className="mt-6 font-display text-xl font-bold text-navy-800">Configuração pendente</h1>
      <p className="mt-2 text-sm leading-relaxed text-ink-soft">
        A conexão com o banco de dados ainda não foi configurada. Sem ela, login e dados não funcionam.
      </p>
      <ol className="mt-5 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-ink">
        <li>
          Desenvolvimento: rode <code className="rounded bg-mist px-1">scripts\setup-db.ps1</code>, que cria o banco local e o{" "}
          <code className="rounded bg-mist px-1">.env.local</code>.
        </li>
        <li>
          Servidor: preencha <code className="rounded bg-mist px-1">deploy/.env</code> (ver{" "}
          <code className="rounded bg-mist px-1">docs/publicacao.md</code>).
        </li>
        <li>Reinicie a aplicação.</li>
      </ol>
    </div>
  );
  if (inline) return body;
  return <main className="flex min-h-dvh items-center justify-center bg-navy-900 px-4 py-10">{body}</main>;
}
