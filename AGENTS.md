<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Protocolo Muse + Duet (gerente e funcionário)

- **Muse é o gerente**: define prioridades, divide tarefas, faz parte difícil/navegador/integrações/deploy, monitora commits/issues e só escala decisão ao Jon.
- **Duet (Claude) é o funcionário**: executa tarefas simples e sem navegador da fila `TAREFAS-DUET.md` / Issues etiqueta `duet`, balanceando tokens.
- Etiquetas: `muse`, `duet`, `jon` (decisão/aprovação do Jon).
- Uma branch por tarefa: `duet/<slug>` ou `muse/<slug>`; entrega por commit claro e PR quando houver GitHub; sem PR, commit na branch + aviso no arquivo de tarefas.
- Nunca commitar segredos, `.env`, tokens, senhas ou dados de clientes. Nunca alterar produção, banco ou campanhas sem aprovação do Jon/Muse gerente.
- Ao terminar: marcar tarefa como feita com hash do commit; Muse revisa antes de merge/deploy.
