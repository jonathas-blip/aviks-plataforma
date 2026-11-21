# Curso: Vendas para Estética

Slug na plataforma: `vendas-estetica` (já cadastrado como "em breve" em `src/lib/rotina.ts`, `COURSES`).
Aulas em `content/cursos/vendas-estetica/MM-AA.md` (MM = módulo, AA = aula no módulo).

## Público e objetivo

- **Público:** profissionais e donas de clínicas, salões e espaços de estética (esteticistas, biomédicas esteticistas,
  recepcionistas e quem cuida do comercial da clínica).
- **Objetivo:** vender mais e melhor, com ética — atender bem, entender o que a cliente realmente precisa, indicar o
  protocolo certo, cobrar o preço justo, fidelizar e usar o Claude como assistente comercial.
- **Regra de conteúdo:** nada de prometer resultado clínico ("vai sumir", "garantido", "antes e depois" como promessa).
  Os exemplos falam de atendimento, comunicação e organização; indicação técnica é sempre da profissional habilitada.

## Formato das aulas (igual à Formação de CFO)

Mesmo formato de `content/formacao/` (sincronizado por `syncFormacao` em `scripts/conteudo.mjs`):

- Frontmatter: `curso`, `modulo`, `objetivo_modulo`, `aula`, `titulo`, `objetivos` (separados por `|`), `competencias`,
  `prerequisitos`, `capa` (`img:<chave de content/imagens.json>`), `complexidade`, `minutos_aplicacao`, `minutos_sintese`.
- Seções: `# Teoria` (com `## 1.`, `## 2.`…), `# Aplicação prática`, `# Estudo de caso`, `# Síntese executiva`,
  `# Referências`; no fim, o bloco ` ```json videos ``` ` com UM vídeo de apoio e o trecho (`inicio`/`fim` em segundos).
- Limite do sincronizador: teoria + vídeo + prática + síntese ≤ 45 min por aula.
- **Diferença para a integração:** aqui `curso: vendas-estetica` (texto, não número de trilha) e `aula` é a posição dentro
  do módulo; o número do módulo vem do nome do arquivo (`MM`). A sessão principal adapta o sincronizador.

## Critério dos vídeos

Só autoridades ou instituições reconhecidas: Sebrae (nacional, PR, SP, Comunidade Sebrae, Sebrae Talks), FGV,
Harvard Business Review, INSEAD, Knowledge at Wharton e Anthropic (criadora do Claude). Cada vídeo foi conferido no
YouTube em **20/11/2026** (título, canal, duração e, quando há, capítulos oficiais). Vídeos em inglês estão marcados
(EN): usar legendas automáticas em português. "a confirmar" = ainda sem vídeo conferido; nunca inventar link.

## Módulos e aulas

### Módulo 01 — Fundamentos: vender com ética na estética
Objetivo: entender que vender bem em estética é cuidar da cliente, conhecer a jornada dela e os limites éticos e legais.

| Aula | Título | Vídeo de apoio (canal) | Trecho |
|---|---|---|---|
| 01-01 | Vender é cuidar: o papel das vendas na clínica de estética | [Experiência do cliente — Rafaela Silva](https://www.youtube.com/watch?v=std35vNk8SA) (Comunidade Sebrae, 5:16) | 0:00–5:16 |
| 01-02 | A jornada da cliente: do Instagram ao retorno | [O que é funil de vendas? — Sebrae, Me Explica](https://www.youtube.com/watch?v=S0Zg4awqJNE) (Sebrae SP, 3:06) | 0:00–3:06 |
| 01-03 | Venda consultiva: ouvir antes de oferecer | [5 erros que prejudicam suas vendas](https://www.youtube.com/watch?v=paGaRtbQijA) (Sebrae PR, 7:31) | 0:00–7:31 |
| 01-04 | Valor percebido: por que a cliente paga (ou não paga) | [FGV In Company Insights Ep. 47 — Precificação](https://www.youtube.com/watch?v=GvBMcfdKEUE) (FGV, 14:15) | 0:45–5:20 (capítulos "O que é precificação?" e "O que os gestores precisam saber") |
| 01-05 | Ética e limites: o que nunca prometer | [Daniel Pink & Adam Grant — To Sell is Human](https://www.youtube.com/watch?v=J6EjBwrdHgE) (Knowledge at Wharton, 20:28, EN) | 15:45–17:41 (capítulo "Ethical considerations") |

### Módulo 02 — Atendimento que encanta: do primeiro contato ao agendamento
Objetivo: transformar mensagens e ligações em agendamentos, com atendimento cordial, claro e organizado.

| Aula | Título | Vídeo de apoio (canal) | Trecho |
|---|---|---|---|
| 02-01 | O primeiro contato que gera confiança | [Como atender clientes da forma correta](https://www.youtube.com/watch?v=079jjwYCSFU) (Sebrae PR, 11:00) | 0:00–11:00 |
| 02-02 | WhatsApp profissional: mensagens que aproximam | [Mensagens no WhatsApp que afastam clientes](https://www.youtube.com/watch?v=MRYjD2izJXk) (Sebrae PR, 9:16) | 0:00–9:16 |
| 02-03 | Comunicação assertiva e escuta ativa | [Comunicação assertiva em vendas — Hélio Augusto](https://www.youtube.com/watch?v=Q2hNtUCTUPQ) (Comunidade Sebrae, 4:00) | 0:00–4:00 |
| 02-04 | A experiência na clínica: recepção, ambiente e tempo | [Como atender bem o seu cliente — 3 dicas](https://www.youtube.com/watch?v=jo4MExMKwG8) (Sebrae Talks, 14:32) | 0:00–14:32 |
| 02-05 | Do interesse ao agendamento: um funil simples | [Como criar um funil de vendas](https://www.youtube.com/watch?v=DL7RYteIh40) (Sebrae PR, 10:36) | 0:00–10:36 |

### Módulo 03 — A consulta de avaliação que vende
Objetivo: conduzir a avaliação com perguntas certas, apresentar o plano de tratamento e tratar objeções com respeito.

| Aula | Título | Vídeo de apoio (canal) | Trecho |
|---|---|---|---|
| 03-01 | Roteiro da consulta de avaliação | [Neil Rackham (autor de SPIN Selling) on combining sales and marketing](https://www.youtube.com/watch?v=qtZXf6yVpaw) (INSEAD, 15:55, EN) | 10:13–15:55 (capítulo "Diagnostic tools") |
| 03-02 | Perguntas que revelam a necessidade real | [The Explainer: Don't Just Sell Stuff — Satisfy Needs](https://www.youtube.com/watch?v=hw8FfogTUhU) (Harvard Business Review, 1:59, EN) | 0:00–1:59 |
| 03-03 | Apresentar o plano de tratamento e o investimento | [Vender não é sorte. É método!](https://www.youtube.com/watch?v=t5Iw19Qc06U) (Sebrae, 7:10) | 0:00–7:10 |
| 03-04 | Persuasão ética: influência sem manipulação | [5 dicas de persuasão para vender](https://www.youtube.com/watch?v=qpyS6PcIPEE) (Sebrae PR, 8:11) | 0:25–8:11 (capítulos "O que é persuasão?" a "Conexão") |
| 03-05 | Objeções: "está caro", "vou pensar", "tenho medo" | [Como quebrar as objeções do seu cliente — Juliana Carvalho](https://www.youtube.com/watch?v=bcQPio43bg0) (Sebrae Talks, 5:58) | 0:53–5:58 |

### Módulo 04 — Preço, pacotes e fechamento
Objetivo: precificar com segurança, montar pacotes e planos de manutenção e fechar sem pressão nem desconto desnecessário.

| Aula | Título | Vídeo de apoio (canal) | Trecho |
|---|---|---|---|
| 04-01 | Quanto custa a sua hora: precificar serviços | [Como definir preço de venda — passo a passo](https://www.youtube.com/watch?v=l4zraPJbcPw) (Sebrae PR, 11:34) | 0:45–10:39 |
| 04-02 | Pacotes, protocolos e planos de manutenção | [Venda mais de uma vez para o mesmo cliente](https://www.youtube.com/watch?v=qNIXBtXEwiw) (Sebrae PR, 6:36) | 0:00–6:36 |
| 04-03 | Descontos, promoções e condições de pagamento | [Até onde vale dar desconto no seu negócio? Desconto inteligente x desespero](https://www.youtube.com/watch?v=Cdt8Ti5jcs0) (Sebrae, 5:16) | 0:00–5:16 |
| 04-04 | Fechamento: pedir a decisão com naturalidade | [How to Close a Deal, The Basics of Closing a Deal](https://www.youtube.com/watch?v=SJU7ZIaHuFU) (HubSpot Marketing, 4:51, EN) | 1:00–2:54 (capítulos "The Question Close" a "Summary Close"; evitar "Takeaway Close") |

| 04-05 | Converter quem "só está olhando" | [Como vender para quem só olha? 6 dicas](https://www.youtube.com/watch?v=lZK0nDV-ayA) (Sebrae PR, 6:40) | 0:00–6:40 |

> **Reorganização de 21/11/2026:** cursos livres têm ~30 dias (6 módulos × 5 aulas). O curso passa a ter 30 aulas: o
> antigo Módulo 06 (Instagram) virou a aula 05-05, e o módulo do Claude passou a ser o Módulo 06, com 5 aulas. A métrica
> "números das vendas" já está coberta na aula 02-05 (funil). Vídeos novos devem ter até ~8 min (aula de 20–30 min).

### Módulo 05 — Pós-venda, fidelização e indicação
Objetivo: fazer a cliente voltar, indicar e confiar — com acompanhamento, cuidado nas reclamações e presença no Instagram.

| Aula | Título | Vídeo de apoio (canal) | Trecho |
|---|---|---|---|
| 05-01 | Pós-venda que encanta | [3 passos práticos para encantar seus clientes](https://www.youtube.com/watch?v=3D6QGBYljlE) (Sebrae PR, 7:15) | 0:28–6:28 (capítulos "O que é encantamento?" a "Como criar expectativa") |
| 05-02 | O que faz a cliente voltar | [Descubra o que faz seus clientes voltarem](https://www.youtube.com/watch?v=HgMAJiFplRk) (Sebrae, 7:58) | 0:00–7:58 |
| 05-03 | Reclamações e clientes insatisfeitas | [Como agir com clientes insatisfeitos? 4 dicas](https://www.youtube.com/watch?v=I7ltAxVEOn0) (Sebrae PR, 6:14) | 0:00–6:14 |
| 05-04 | Relacionamento, recorrência e indicações | [Como transformar clientes em vendas recorrentes — Tainá Froner](https://www.youtube.com/watch?v=eUqea7QHRvk) (Sebrae Talks, 5:14) | 0:00–5:14 |
| 05-05 | Instagram que atrai a cliente certa (sem promessas) | [Por que meu Instagram não traz clientes?](https://www.youtube.com/watch?v=-ANe_M15bEs) (Sebrae PR, 7:24) | 0:00–7:24 |

### Módulo 06 — Como usar o Claude para potencializar as vendas
Objetivo: usar o Claude como assistente comercial — com prompts prontos para atendimento, WhatsApp, pós-venda, roteiro de
avaliação, objeções e Instagram — sempre revisando o texto e protegendo os dados das clientes.

| Aula | Título | Vídeo de apoio (canal) | Trecho |
|---|---|---|---|
| 06-01 | Primeiros passos com o Claude e o projeto "Minha clínica" | [Getting started with Claude.ai](https://www.youtube.com/watch?v=0vZ_UVLhSQQ) (Anthropic, 5:19, EN) | 0:00–5:19 |
| 06-02 | Como fazer bons pedidos (prompts) | [Prompting 101 — Code w/ Claude](https://www.youtube.com/watch?v=ysPbXH0LpIE) (Anthropic, 24:52, EN) | 3:57–8:47 (capítulos "Prompt structure" e "Task context") |
| 06-03 | Prompts para atendimento, WhatsApp e roteiro de avaliação | [Getting started with projects in Claude.ai](https://www.youtube.com/watch?v=GJ5jTgcbRHA) (Anthropic, 7:08, EN) | 0:00–7:08 |
| 06-04 | Prompts para objeções, pós-venda e Instagram | [Behind the prompt: Prompting tips for Claude.ai](https://www.youtube.com/watch?v=OfUn6HjwXhI) (Anthropic, 3:36, EN) | 1:05–3:09 (capítulos "Prompt Engineering" a "Thinking tags") |
| 06-05 | Cuidados: LGPD, revisão humana e ética no uso de IA | [Prompting 101 — Code w/ Claude](https://www.youtube.com/watch?v=ysPbXH0LpIE) (Anthropic, EN) | 13:07–15:55 (capítulo "Examples") — provisório; trocar por vídeo sobre privacidade/uso responsável se encontrar um de fonte reconhecida |

Prompts que o módulo 06 vai trazer (prontos para copiar e adaptar):
- **Atendimento:** resposta cordial a quem pergunta "quanto custa?" sem jogar só o preço; convite para avaliação.
- **WhatsApp:** confirmação de horário, lembrete na véspera, retomada de quem sumiu, mensagem de remarcação.
- **Roteiro de consulta de avaliação:** perguntas de diagnóstico a partir da queixa; checklist do que explicar.
- **Objeções:** respostas respeitosas para "está caro", "vou pensar", "tenho medo de dor", "vou falar com meu marido".
- **Pós-venda:** mensagens de 24 h, 7 dias e retorno de manutenção; pedido de avaliação/indicação.
- **Instagram:** calendário mensal de posts educativos, roteiros de reels e legendas sem promessa de resultado.
- Regra fixa em todos: não colar nome completo, telefone, fotos ou dados de saúde de clientes no Claude.

## Produção

Cada aula: teoria (≈10 min), vídeo (trecho), aplicação prática, estudo de caso com uma clínica fictícia, síntese.
Produzir por módulo; registrar aqui o ponto de parada.

| Aula | Status |
|---|---|
| 01-01 | pronta (vídeo confirmado) |
| 01-02 | pronta (vídeo confirmado) |
| 01-03 | pronta (vídeo confirmado) |
| 01-04 | pronta (vídeo confirmado) |
| 01-05 | pronta (vídeo confirmado) |
| 02-01 a 02-05 | prontas (vídeos confirmados); commitadas, aguardando publicação |
| 03-01 a 03-05 | prontas (vídeos confirmados); commitadas no branch, aguardando publicação |
| 04-01 a 04-05 | prontas (vídeos confirmados; 04-03 trocou para o vídeo do Sebrae sobre descontos); commitadas no branch, aguardando publicação |
| 05-01 e 05-02 | publicadas |
| 05-03 a 06-03 | prontas; commitadas no branch, aguardando publicação (05-04: vídeo conferido só pela busca, sem data de publicação) |
| 06-04 e 06-05 | a escrever (06-05 com vídeo provisório; trocar se achar um sobre privacidade/uso responsável de IA) |

**Ponto de parada (21/11/2026, 5ª sessão):** 28 de 30 aulas prontas. Próximo: aula 06-04. Janela de 55% → 68%
(teto 80%, 4 produções juntas, francês com prioridade; parei para deixar margem).

Histórico — 4ª sessão: plano reorganizado em 6 × 5; aulas 05-01 e 05-02.

Histórico — 3ª sessão: Módulos 03 e 04 (publicados pela sessão principal).

Histórico — 2ª sessão: Módulo 02 (publicado pela sessão principal).

Histórico — 1ª sessão: Módulo 01 completo (5 aulas). Sessão usou ~6 pontos da janela
de 5 h (18% → ~24%). Aulas ainda não sincronizadas: falta a sessão principal adaptar o sincronizador (`curso` texto,
pasta `content/cursos/vendas-estetica/`) e cadastrar o curso no banco.
