# Produção de conteúdo — registro de continuidade

Especificações oficiais (definidas pelo usuário) em `docs/especificacoes/`. Este arquivo registra **o estado da produção**:
o que já foi feito, a próxima peça de cada seção e as decisões editoriais. Atualize a cada lote.

Fluxo: escrever em `content/` → `node scripts/cli.mjs sync-content` (o servidor executa ao subir) → conferir no navegador.
Ferramentas de curadoria: `scripts/videos.mjs` (YouTube: título, canal, duração, capítulos), `scripts/imagens.mjs`
(Wikimedia Commons: crédito e licença). Versículos citados são conferidos no texto da NVI antes de publicar.

## Plano diário (decidido em 15/11/2026)

- 4 seções: Conhecimento específico (Formação Executiva), Aviks News, Espiritualidade, Aviks Idiomas.
- Tempo por seção definido no primeiro acesso (Jonathas: 30 / 10 / 10 / 10 min).
- Concluiu → amanhã vem o próximo conteúdo. Não concluiu → o mesmo conteúdo se repete. Vale todos os dias.
- Formação Executiva: cada aula vira etapas (teoria em partes de até 12 min, vídeos, aplicação, caso, síntese);
  o dia junta as etapas que cabem no tempo da pessoa (`src/lib/data/formacao-dia.ts`).
- Conteúdo pronto é publicado direto (o usuário é o responsável editorial e aprovou essa regra).
- Meta: material até 31/12/2026 (47 dias a partir de 15/11).

## Formação Executiva — 14 cursos, 98 aulas

| Aula | Título | Situação | Vídeo |
|---|---|---|---|
| 01.1 | A evolução da área financeira nas empresas | Publicada | CFO Insights #02, 9:40–24:30 (capítulos oficiais) |
| 01.2 | O papel do CFO moderno | Publicada | Damodaran (NYU), *Corporate Finance: What is it?*, vídeo inteiro (17:41) |
| 01.3 | Visão de negócio para profissionais financeiros | Publicada | Sebrae, Business Model Canvas (6:45) |
| 01.4 | Maturidade da gestão financeira | Publicada | CFI, Internal Controls and Fraud Prevention (20:46). Vídeo de 5:48 descartado (nota 78) |
| 01.5 | Indicadores de desempenho da área financeira | Publicada | CFI, How Companies Set Financial Targets (17:57) |
| 01.6 | Construindo uma agenda estratégica | Publicada | IMD/Watkins (2:18) + Watkins com D. Lancefield, 13:18–27:00 (capítulos) |
| 01.7 | O perfil profissional do futuro executivo financeiro | Publicada | Fórum Econômico Mundial, What is the Future of Work? (7:59) |
| 02.1 | Fundamentos da contabilidade para gestores | Publicada | Damodaran, Financial Statements: Overview (12:39) |
| 02.2 | Balanço Patrimonial | Publicada | Damodaran, The Balance Sheet (14:05) |
| 02.3 | Demonstração do Resultado do Exercício | Publicada | Damodaran, The Income Statement (16:28) |
| 02.4 | Demonstração dos Fluxos de Caixa | Publicada | Damodaran, The Statement of Cash Flows (13:23) |
| 02.5 | Demonstrações complementares e integração contábil | Publicada | Damodaran, Accounting Inconsistencies (16:26) |
| 02.6 | Análise vertical e horizontal | Publicada | Damodaran, Financial Ratios (18:12) |
| 02.7 | Indicadores de liquidez e estrutura de capital | Publicada | Accounting Stuff, 3 Liquidity Ratios (5:37) + Financial Ratios, 14:52–17:56 (capítulos) |
| 02.8 | Indicadores de atividade e rentabilidade | Publicada | Accounting Stuff, Financial Ratios, 2:39–8:11 e 10:29–14:52 (capítulos) + Finance Storyteller, DuPont (6:20) |
| 02.9 | Análise dinâmica do capital de giro | Publicada | Prof. Quintino, Efeito tesoura e NCG, 0:04–15:17 (capítulos) |
| 02.10 | Diagnóstico econômico-financeiro integrado | Publicada | Damodaran, Session 6A: Financial Ratios (Examples) (17:07) |
| 03.1 | Fundamentos de FP&A | Publicada | Christian Wattig, What is FP&A? (10:18) |
| 03.2 | Construção de premissas financeiras | Publicada | Christian Wattig, Driver-Based Forecast (6:50) |
| 03.3 | Planejamento de receitas | Publicada | CFO Perspective, Driver-Based Forecasting (15:34) |
| 03.4 | Planejamento de custos e despesas | Publicada | Tony Bell, MA16 Cost Behavior (10:17) |
| 03.5 | Construção de uma DRE gerencial | Publicada | The Financial Controller, EBIT vs. EBITDA vs. Adjusted EBITDA (13:51) |
| 03.6 | Análise de desempenho e desvios | Publicada | Christian Wattig, Variance Analysis (7:33); The Cost Element, Sales bridge PVM (4:16) |
| 03.7 | Indicadores e performance empresarial | Publicada | Christian Wattig, 10 KPIs Every FP&A Leader Should Know (10:25) |
| 03.8 | Business Partnering | Publicada | Christian Wattig, Ultimate Beginner's Guide to Finance Business Partnering (14:10) |
| 04.1 | Fundamentos do orçamento empresarial | Publicada | Christian Wattig, Ultimate Beginner's Guide to Annual Budgeting (8:48) |
| 04.2 | Construção do orçamento operacional | Publicada | Tony Bell, MA30 Introduction to Budgeting (9:56) |
| 04.3 | Orçamento de caixa e capital de giro | Publicada | Tony Bell, MA37 Cash Budget (11:24) |
| 04.4 | Governança e controle orçamentário | Publicada | Josh Aharonoff, Budget vs Actuals, 1:46–10:38 (capítulos) |
| 04.5 | Forecast e revisões de projeção | Publicada | Accenture Academy, Budgeting vs Forecasting (5:02) |
| 04.6 | Rolling Forecast | Publicada | Clara CFO Group, Rolling Forecast vs. Budget (11:51) |
| 04.7 | Orçamento base zero e modelos alternativos | Publicada | McKinsey, What is ZBB (2:20) + Tony Bell, MA43 Flexible Budgeting (7:06) |
| 05.1 | Fundamentos de modelagem financeira | Publicada | CFI, Financial Modeling Best Practices (6:07) |
| 05.2 | Modelagem de receitas | Publicada | Josh Aharonoff, Ultimate SaaS Forecast, 2:30–11:23 (capítulos) |
| 05.3 | Modelagem de custos e despesas | Publicada | Josh Aharonoff, Headcount Planning, 0:28–7:09 (capítulos) |
| 05.4 | Modelagem integrada das demonstrações | Publicada | Josh Aharonoff, How the 3 Financial Statements Connect, 2:22–8:52 (capítulos) |
| 05.5 | Modelagem de fluxo de caixa | Publicada | Corporate Finance Academy, 13 Week Cash Flow Model (11:20) |
| 05.6 | Cenários e análise de sensibilidade | Publicada | Kenji Explains, Sensitivity & Scenario Analysis, 6:25–14:20 (capítulos) |
| 05.7 | Modelagem de decisões estratégicas | Publicada | Kenji Explains, Capital Budgeting: NPV, IRR, Payback (10:23) |
| 06.1 | Fundamentos de finanças corporativas | Publicada | Damodaran, Introduction to Corporate Finance Class (5:18) |
| 06.2 | Matemática financeira aplicada | Publicada | Damodaran, Session 6: The Time Value of Money (15:33) |
| 06.3 | Custo de capital | Publicada | Damodaran, Session 6: Cost of Debt and Capital (15:08) |
| 06.4 | CAPM e risco | Publicada | Damodaran, Session 5: Betas (13:24) |
| 06.5 | Avaliação de projetos de investimento | Publicada | Damodaran, Session 15: Investment Returns II (17:04) |
| 06.6 | Fluxo de caixa descontado | Publicada | Damodaran, Session 9: Terminal Value (10:07) |
| 06.7 | Valuation por múltiplos | Publicada | Damodaran, Session 14: Relative Valuation - First Principles (18:09) |
| 06.8 | Valuation de empresas | Publicada | Damodaran, Session 20: Private Company Valuation (15:58) |
| 06.9 | Estrutura de capital e financiamento | Publicada | CFI, Types of Debt, Equity & Returns in the Capital Stack (8:38) |
| 06.10 | Decisões de investimento e geração de valor | Publicada | Damodaran, Return on Invested Capital (ROIC): Dataset Support (8:39) |
| 07.1 | Fundamentos de capital de giro | Publicada | The Finance Storyteller, Working capital explained (4:46) + Financeable, Net Working Capital, 8:24–13:17 (capítulos) |
| 07.2 | Ciclo operacional e ciclo financeiro | Publicada | Mergers & Inquisitions / BIWS, The Cash Conversion Cycle (10:57) |
| 07.3 | Gestão de contas a receber | Publicada | The Financial Controller, How To Manage Accounts Receivable Like a CFO (10:18) |
| 07.4 | Gestão de contas a pagar | Publicada | Josh Aharonoff, Accounts Payable Explained, 2:50–11:56 (capítulos) |
| 07.5 | Tesouraria e fluxo de caixa | Publicada | CFI, Corporate Finance Explained: Cash Flow Forecasting (14:24) |
| 07.6 | Gestão de liquidez e crise de caixa | Publicada | Pam Prior, CFO, Cash Burn and Runway Explained (8:57) |
| 07.7 | Captação e relacionamento bancário | Publicada | CFI, Loan Covenants (9:43) |
| 07.8 | Gestão de caixa em grupos empresariais | Publicada | Treasury Leaders, Episode 32: What is Cash Pooling? (12:33) |
| 08.1 | Fundamentos de custos e despesas | Publicada | Tony Bell, MA3 Cost Classification Example (12:47) |
| 08.2 | Margem de contribuição | Publicada | The Finance Storyteller, Contribution Margin explained (4:53) + Tony Bell, MA51 Drop or Retain a Segment (11:30) |
| 08.3 | Ponto de equilíbrio e alavancagem operacional | Publicada | Tony Bell, MA22 CVP Analysis: Break-Even, Target Profit and Margin of Safety (13:15) |
| 08.4 | Formação de preços | Publicada | Y Combinator, How To Price For B2B, 1:19–13:42 (capítulos) |
| 08.5 | Rentabilidade por produto, unidade e segmento | Publicada | Edspira, Customer Profitability Analysis (Activity Based Costing) (10:06) |
| 08.6 | EBITDA e geração de caixa | Publicada | John Colley, EBITDA Is an Opinion. Cash Flow Is a Fact. (10:28) |
| 08.7 | ROIC e criação de valor | Publicada | The Finance Storyteller, ROIC Return On Invested Capital (9:13) |
| 09.1 | Fundamentos de estratégia empresarial | Publicada | Harvard Business Review, A Plan Is Not a Strategy (9:32) |
| 09.2 | Modelos de negócio | Publicada | Eric Andrews, Unit Economics for Startups, 0:20–13:02 (capítulos) |
| 09.3 | Planejamento estratégico e financeiro | Publicada | CFI, Corporate Finance Explained: FP&A and Business Strategy (12:25) |
| 09.4 | Gestão por indicadores e execução | Publicada | Edspira, Balanced Scorecard with Strategy Maps (6:40) |
| 09.5 | Governança corporativa | Publicada | Inside Today's Boardrooms, What is the Board's Expectation of the CFO? (9:56) |
| 09.6 | Controles internos e integridade | Publicada | Edspira, The 5 Components of Internal Control (5:00) |
| 09.7 | Estratégia de crescimento e transformação | Publicada | John Colley, Why Acquisitions Fail (and Why Buffett Succeeds) (6:36) |
| 10.1 | Fundamentos de gestão de riscos | Publicada | Optro, Fundamentals of ERM - Enterprise Risk Management (6:40) |
| 10.2 | Risco de liquidez e crédito | Publicada | The Industry Portal, Credit Risk Explained: PD, LGD, EAD (8:38) |
| 10.3 | Riscos de mercado | Publicada | Kaplan UK, Foreign Exchange Risks, 1:06–9:56 (capítulos) |
| 10.4 | Estrutura de capital e alavancagem | Publicada | Concepts by CandiMentor, Net Debt and Net Debt to EBITDA Explained (11:40) |
| 10.5 | Planejamento de contingência financeira | Publicada | Randy Helm, CPA, Cash Reserve and Contingency Planning (6:50) |
| 10.6 | Controles e monitoramento de riscos | Publicada | ERM Academy, KPI and KRI (5:08) + Finance Ratios, What Are Key Risk Indicators?, 2:01–6:20 (capítulos) |
| 10.7 | Risco estratégico e tomada de decisão | Publicada | Inc., Daniel Kahneman: Thinking Fast vs. Thinking Slow (6:36) |
| 11.1 | Fundamentos de liderança | Publicada | EPM, Situational Leadership Model Explained (10:02) |
| 11.2 | Gestão de equipes financeiras | Publicada | Financial Leadership Foundations, Building a High-Performance Finance Team (9:32) + Mike Clayton, How to Delegate (4:48) |
| 11.3 | Gestão por processos e performance | Publicada | FloQast, How To Do the Month End Close (6:16) |
| 11.4 | Feedback e desenvolvimento de talentos | Publicada | TED, The secret to giving great feedback (5:02) + The Annie E. Casey Foundation, Give Feedback with SBI (4:42) |
| 11.5 | Comunicação e influência | Publicada | William Ury, Interests Behind Negotiating Positions (3:02) + Roger Dooley, Robert Cialdini Explains the Seven Principles of Influence (5:45) |
| 11.6 | Gestão de mudanças | Publicada | Kotter, Kotter's 8 Steps for Leading Change (4:21) + Eric Kimberling, Why Do ERP Software Implementations Fail? (13:45) |
| 11.7 | O gestor como formador de líderes | Publicada | MindSpring, "Greatness" by David Marquet (9:41) |
| 12.1 | Cultura de dados em finanças | Publicada | IBM Technology, Data Quality Explained (3:53) + IBM Technology, Data Governance Explained in 5 Minutes (5:22) |
| 12.2 | Modelagem de dados e indicadores | Publicada | codebasics, What is STAR schema (6:59) |
| 12.3 | Dashboards e Business Intelligence | Publicada | Geckoboard, 12 Dashboard design tips (9:51) + Harvard Business Review, Telling Stories with Data in 3 Steps (4:47) |
| 12.4 | Automação de processos financeiros | Publicada | Simplilearn, RPA In 5 Minutes, 0:00–4:23 (capítulos) + Simply Explained, What Are APIs? (6:49) |
| 12.5 | Fundamentos de inteligência artificial | Publicada | IBM Technology, AI, Machine Learning, Deep Learning and Generative AI Explained (10:01) + Claude, Why do AI models hallucinate? (5:14) |
| 12.6 | IA aplicada a FP&A e controladoria | Publicada | Simon Sez IT, How to Do P&L Analysis and Variance Commentary With ChatGPT (6:22) + Google Cloud Tech, What is Human-in-the-Loop? (5:27) |
| 12.7 | IA aplicada à gestão e liderança | Publicada | David Burkus, AI and Leadership (11:38) + Washington Speakers Bureau, Ethan Mollick on How AI is Going to Shape the Future of Work (3:59) |
| 13.1 | Comunicação financeira executiva | Publicada | Analyst Academy, Consultant Explains the Pyramid Principle (5:38) |
| 13.2 | Construção de relatórios gerenciais | Publicada | FinGuide, Executive Reporting (12:48) |
| 13.3 | Apresentação de resultados | Publicada | Alexander Lyon, How to Answer Questions in a Presentation (5:24) + Karen Friedman, How To Give a Great Financial Presentation (2:50) |
| 13.4 | Comunicação de crises financeiras | Publicada | Crisp, Chris Voss On How To Effectively Deliver Bad News (4:50) + RapidStart Leadership, How to Deliver Bad News (3:00) |
| 13.5 – 13.6 | (matriz do Projeto Pedagógico) | A produzir, em ordem, com visão de CFO (docs/objetivo-e-metodo.md), pela rodada do CFO | — |
| 14.1 | Diagnóstico empresarial e financeiro | Publicada (segunda faixa, 21/12) | Headstar, The First 100 Days as a New CFO (3:53) + StrategyU, How to Use The Pyramid Principle (6:39) |
| 14.2 | Planejamento e projeção de resultados | Publicada (segunda faixa, 21/12) | The Financial Controller, Intro to Scenario Analysis for Financial Professionals (10:00) |
| 14.3 | Plano de caixa e capital de giro | Publicada (segunda faixa, 21/12) | TierOne CFO, The Cash Flow Forecast Every Business Owner Needs (13-Week Method) (5:53) + Cherry Bekaert, CFO Guide: Mastering the Cash Conversion Cycle (8:45) |
| 14.4 | Rentabilidade e geração de valor | Publicada (segunda faixa, 21/12) | The Finance Storyteller, Economic Value Added EVA (6:05) |
| 14.5 | Estratégia, riscos e execução | Publicada (segunda faixa, 21/12) | tutor2u, Kaplan & Norton's Balanced Scorecard (6:41) |
| 14.6 | Apresentação final ao CEO e conselho | Publicada (segunda faixa, 21/12) | The Financial Controller, How I Prep for a Board Meeting (For new CFOs) (7:32) + Bates Communications, Giving a Presentation to the Board of Directors (2:57) |

Avaliações finais (item 24 do Projeto Pedagógico): `content/avaliacoes/MM.md`, uma por módulo, com revisão, questões de aplicação e gabarito comentado. Prontas: Módulo 01 (14 questões), Módulo 02 (16 questões, caso-base Distribuidora Vale Verde) Módulo 03 (17 questões, caso-base Boa Mesa Alimentos) Módulo 04 (18 questões, caso-base Construtiva Distribuidora) Módulo 05 (18 questões, caso-base Rede Movimento Academias) e Módulo 06 (18 questões, caso-base Itaúna Embalagens) Módulo 07 (18 questões, caso-base Ipê Distribuidora), Módulo 08 (18 questões, caso-base Cosméticos Ribeirão Claro) e Módulo 09 (18 questões, caso-base Saúde Pontual), Módulo 10 (18 questões, caso-base Terra Roxa), Módulo 11 (18 questões, caso-base Serra Azul), Módulo 12 (18 questões, caso-base Rede Horizonte). Próxima: Módulo 13 (quando as aulas 13.1 a 13.6 estiverem publicadas). Avaliação do Módulo 14 (projeto integrador): pronta em 21/12 pela segunda faixa (18 questões, caso-base Vale do Sol Bebidas, com lista de conferência das seis entregas). Módulo 14 completo. Alternativas sem negrito ou itálico (o sync recusa).

Caso-base fictício usado de 02.7 a 02.10: Metalúrgica Horizonte (balanço e DRE na aula 02.7).

Caso-base do Módulo 04: Construtiva Distribuidora (materiais de construção; receita bruta 200 em 2026; orçamento 2027 com EBITDA 15,0 na 04.2; caixa do 3º tri com captação de 6,3 na 04.3; achados de governança na 04.4; forecast 4+8 de 184,6 na 04.5; rolling forecast de 179,3 na 04.6; OBZ de 2,33 na 04.7).

Caso-base do Módulo 05: Rede Movimento Academias (20 unidades, 30 mil alunos, mensalidade R$ 150, churn 4%, capacidade 1.800 alunos por unidade; erro de reajuste na 05.1; equilíbrio da base 32.500 na 05.2; unidade com EBITDA 64,65 mil/mês e equilíbrio de 1.043 alunos na 05.3; modelo integrado 2027 com lucro 4,29 e caixa 5,92 na 05.4; 13 semanas com semana crítica 10 na 05.5; sensibilidade alunos × mensalidade na 05.6; nova unidade com VPL +0,08 na 05.7).

Caso-base do Módulo 06: Itaúna Embalagens (capital fechado, preparando IPO; Flexíveis com ROIC 18% e Rígidas com ROIC 10%, WACC 12%, na 06.1; financiamento de máquina de R$ 10 mi, banco a 1,2% a.m. × BNDES a 13% a.a., na 06.2; WACC nominal de 16,1% na 06.3, que corrige os 12% usados na 06.1; beta bottom-up 1,09 e Ke em dólares convertido de 14,4% na 06.4; nova linha de Flexíveis com VPL +1,2 dependente do residual na 06.5; DCF com patrimônio de 229 na 06.6; múltiplos de 280 a 300 na 06.7; proposta estratégica de 330 com goodwill de 70 na 06.8; financiamento misto de 120 com alavancagem de 2,75x na 06.9; ROIC incremental de 6,2% e MVA de −81 na 06.10).

Caso-base do Módulo 07: Ipê Distribuidora Farmacêutica (receita 720, CMV 576, margem líquida 3%, dividendos 25%; clientes 120, estoques 96, fornecedores 64, salários e impostos 12, caixa 10, empréstimos de curto prazo 50; NCG 140 (19,4% da receita), CDG 100 e saldo de tesouraria −40, crescimento autofinanciável ≈ 13% contra plano de 25% na 07.1; PME 60, PMR 60, PMP 40, ciclo financeiro 80 → 45 dias liberando 60, e desconto de 2% por 30 dias ≈ 27% a.a. na 07.2; aging com 36 vencidos, atraso médio de 18 dias e perda esperada de 6,8 contra provisão de 3,0 na 07.3; semana com 18 de caixa contra 30 de compromissos e conta garantida de 5 a 2% a.m. na 07.4; fluxo de 4 semanas com saldos 5, 5, 3 e 7 contra mínimo de 8 e necessidade máxima de 5 na 07.5; crise com cliente de 10% das vendas em recuperação judicial (12 presos), corte de 20 em 60 dias, consumo de 4/mês e plano que leva o caixa a 14, 18 e 21,3 na 07.6; EBITDA 36 e dívida líquida 40, captação de 30 com CCB (CET ≈ 18,2%), cessão de recebíveis (19,6%) e nota comercial (≈ 16,8%, recomendada) na 07.7; grupo com Logística (caixa 12), Varejo (−4, minoritário de 30%) e diferença intercompany de 0,6 na 07.8).

Caso-base do Módulo 08: Cosméticos Ribeirão Claro (receita líquida 300; linhas Cabelos 150, Pele 90 e Perfumaria 60; variáveis 136, MC 164 (54,7%), fixos 106 e lucro 58 na 08.1; MC por linha 80, 62 e 22, fixos diretos 15, 9 e 12, fixos comuns 70, Perfumaria com −4 só pelo rateio e MC por mil horas de envase 2,0, 3,1 e 2,2 na 08.2; equilíbrios contábil 194, financeiro 198 e econômico 238, margem de segurança 35%, GAO 2,8 e automação com ponto de indiferença em 400 na 08.3; sérum a R$ 18 de custo, markup de R$ 54,55 e preço recomendado de R$ 69 com MC total de R$ 2,16 milhões na 08.4; canais Redes, Distribuidores e E-commerce com margens diretas de 65, 32 e 12 (custo de servir de 20, 5 e 30; fixos comuns 51) e capital de 70, 25 e 15 na 08.5; EBITDA 66 (ajustado proposto de 76 recusado), conversão de caixa de 42%, dívida líquida/EBITDA 0,9x e DSCR 1,4x antes e 0,8x depois da expansão na 08.6; capital investido 220, ROIC 17,4%, WACC 14%, EVA +7,5, fábrica no Nordeste com ROIC incremental de 9,9% e terceirização com 19,8% na 08.7).

Caso-base do Módulo 09: Saúde Pontual (18 clínicas populares no interior de SP, receita 90, ROIC 22%, WACC 15%, clínica nova de 3 com maturação de 24 meses; caminhos de 40 clínicas, foco em assinatura e telemedicina ou venda a operadora na 09.1; 30 mil assinantes, canal digital com CAC 150, MC 18/mês, churn 4%, LTV/CAC 3,0 e canal empresas com CAC 60, MC 15, churn 2%, LTV/CAC 12,5 na 09.2; meta de 70 mil assinantes em três anos, 87 mil vendas brutas, investimento de 11,6 e retorno de cerca de 32% na 09.3; mapa estratégico, indicadores antecedentes e OKRs comerciais na 09.4; sócios 60/30/10, fundador presidente do conselho e CEO, aluguéis de partes relacionadas de 4,8 contra 3,6 de mercado na 09.5; fornecedor fictício com R$ 380 mil em pagamentos fracionados abaixo da alçada de R$ 50 mil na 09.6; aquisição da Vida Já por 32 com ROIC de 9,5% e preço máximo de cerca de 19,5 contra 8 clínicas próprias com ROIC de 16,5% na 09.7).

Caso-base do Módulo 10: Terra Roxa Alimentos (café torrado e industrializado no PR; receita 1.200, 40% exportada em dólar; EBITDA 150; café verde de 600 cotado em dólar; dívida 300, sendo 200 em ACC e 100 em CDI; três redes com 45% dos recebíveis; exposição operacional vendida em dólar de cerca de 120 e alta de 30% no café com impacto de 60% a 90% do EBITDA na 10.1; maior rede com 45 de recebíveis, perda esperada de 0,8 e perda na quebra de 27, cobertura de liquidez de 2,75 meses e seguro de crédito de 1,8/ano na 10.2; dólar +10% com EBITDA −12 e dívida +20, CDI +2 pontos com −2, café +30% com +180 e hedge de futuros cobrindo 54 no semestre na 10.3; dívida líquida 240, alavancagem 1,6x no base e 3,5x no estresse (EBITDA 75), capacidade de 187,5 a 2,5x na 10.4; lacuna de liquidez de 145 no cenário adverso, alavancas de 105 e linha compromissada de 130 a 0,8% a.a. na 10.5; painel com cinco KRIs no vermelho (cliente 22,5%, liquidez 2,75 meses, dívida de curto prazo 67%, café protegido 0%, alavancagem de estresse 3,5x) na 10.6; fábrica de solúvel de 120 com VPL esperado de +15,5 e alavancagem de 4,2x no pessimista na 10.7).

Caso-base do Módulo 13: Vértice Transportes e Logística (receita anual de cerca de R$ 1,4 bilhão, 900 caminhões, lotação, carga fracionada e armazenagem; outubro com receita 118,0 contra 122,0 e EBITDA 12,4 contra 14,6, ponte diesel −1,6, cliente perdido −0,9, reajuste atrasado −1,0, outros +1,3, alavancagem 2,6x contra covenant de 3,0x e relatório de 42 páginas virando uma página na 13.1; novembro com margem de contribuição 12,6, 10,5 e 5,2 por unidade, caixa −10,0 para 75,0 e prazo de recebimento de 52 para 54 dias na 13.2; apresentação de 35 slides reduzida a sete títulos e respostas às perguntas difíceis na 13.3; crise de fevereiro com cliente em recuperação devendo 38, linha de 50 não renovada, saldo de 24 contra mínimo de 40, alavancas de 35 e covenant de 2,6x para cerca de 3,6x se a provisão entrar no EBITDA na 13.4).

Caso-base do Módulo 12: Rede Horizonte Supermercados (35 lojas e comércio eletrônico, receita anual de cerca de R$ 2,1 bilhões; receita de novembro em três versões, 182,4 comercial, 176,5 FP&A e 174,1 contabilidade; 48.000 produtos com 6% duplicados, 8% de fornecedores com CNPJ inválido, 15% das despesas no centro de custo genérico na 12.1; modelo estrela com vendas por item de cupom, orçamento por loja × categoria × mês, ticket médio correto de R$ 87 e margem de 25,5% contra médias simples de R$ 70 e 27,5% na 12.2; painel de 38 gráficos substituído por página executiva e ponte do EBITDA 11,5 → 9,6 (volume −1,5, margem −1,6, despesas +1,1) na 12.3; conciliador de cartões com perda de 2,0 por ano, benefício líquido 1,45 e payback de cerca de 5 meses, e XML em vez de RPA para 9.000 notas por mês na 12.4; cinco propostas de IA, perdas em perecíveis de 17,6 por ano e política de uso na 12.5; pilotos de comentário de variações (48 horas por mês), previsão com MAPE de 6% contra 9% e classificação com cerca de 1.656 erros por mês sem revisão na 12.6; semana da CFO, reunião com bancos sobre linha de 150 e decisão de fechar duas lojas com 140 pessoas na 12.7).

Caso-base do Módulo 11: Serra Azul Distribuidora (atacadista de materiais de construção, receita R$ 800 milhões; nova CFO Marina, estilo modelador; área financeira de 22 pessoas; fechamento em 12 dias úteis, 7 saídas em 12 meses, 28 horas extras por pessoa, clima 58%; Ana (FP&A, delegar), Bruno (coordenador de tesouraria, orientar), Carla (crédito júnior, dirigir), Diego (contador, apoiar) na 11.1; levantamento de 3.696 horas, 70% transacional, automação libera ≈ 647 horas, alçadas e nova estrutura com três líderes na 11.2; fechamento de 12 dias redesenhado para 6, com SLAs e antecipação, na 11.3; feedback e PDI de Felipe (realocado para FP&A) e conversa difícil com Diego na 11.4; negociação do prazo de clientes de 45 para 75 dias, efeito −3,4 por ano contra +4,0 da opção de 60 dias para baixo risco, na 11.5; plano de implantação de ERP de 6,0 com entrada em produção em 2 de janeiro e patrocínio só da TI na 11.6; resultados de um ano, passagens de liderança de Renata, Bruno, Ana e Diego e sucessão da CFO na 11.7).

Caso-base do Módulo 14 (projeto integrador, segunda faixa): Vale do Sol Bebidas (fictícia; refrigerantes, sucos e água mineral no interior de MG; 2 fábricas, 1.100 funcionários; familiar, CEO Ricardo Valente, conselho consultivo com 2 independentes; nova CFO Helena Duarte; sem FP&A, fechamento em 15 dias). Últimos 12 meses (R$ mi): receita 480, CPV 336, lucro bruto 144, desp. comerciais 72, adm. 33,6, EBITDA 38,4 (8,0%; era 64 e 14,1% em 2024), D&A 18, resultado financeiro −24, prejuízo 3,6. Balanço: caixa 22, receber 77, estoques 49, imobilizado 210, fornecedores 35, empréstimos CP 88, outras CP 14, empréstimos LP 72, PL 149; dívida líquida 138 (3,6x EBITDA; covenant 3,5x); PMR 58, PME 52, PMP 38, ciclo 72 dias; ROIC ≈ 4,7%. Segmentos: refrigerantes 264 (MC 22%), sucos 144 (MC 34%, +12% a.a.), água 72 (MC 12%); fixos sem D&A 77,3. 14.1: diagnóstico e oportunidades de giro (PME 52→35 ≈ R$ 16 mi; PMR 58→48 ≈ R$ 13 mi). 14.2: cenário base receita 510,7, MC 136,7, fixos 77,8, EBITDA 58,9 (11,5%), lucro líquido 11,8 (D&A 19, financeiro −22); pessimista EBITDA 41,0; otimista 65,3; DL/EBITDA 2,3 / 3,4 / 2,1 com dívida atual; cada 1 p.p. de MC em refrigerantes ≈ R$ 2,7 mi. 14.3: caixa mínimo 25; R$ 45 mi da dívida CP vencem no trimestre (15/mês); sem ações saldo 8,5 / −2,5 / −10,8; com amortização de 3/mês 20,5 / 21,5 / 25,2; NCG 91 → 58,4 (PMR 48, PME 35, PMP 45; CPV 347), libera 32,6; ciclo 72 → 38; linha compromissada ~20 e galpão ocioso de 15; geração de caixa base ≈ 44 → DL ≈ 94 (1,6x). 14.4: margens diretas refri 37,9 (fixos diretos 30), sucos 39,6 (18), água 2,2 (9); fixos comuns 20,8; WACC 14,8% (Kd 15% antes do IR, Ke 18%, 40/60); hoje ROIC 4,7%, EVA −29; base ROIC 10,4% (NOPAT 26,3, CI 254), EVA −11; meta em 2 anos EBITDA 78 (receita 540), CI 240, ROIC 16%, EVA ≈ +3; água: testar terceirizar envase antes de vender. 14.5: objetivos (DL/EBITDA ≤ 2,5x em 12 meses; EBITDA 11,5% ano 1 e 14,4% ano 2; ciclo 38 dias; fechamento 7 dias), riscos com dono (preços, insumos, bancos, clientes, capacidade de execução), comitê de caixa semanal, executivo mensal, conselho mensal enquanto DL > 3x. 14.6: conselho com CEO Ricardo, 2 da família e 2 independentes (um ex-banqueiro); 3 decisões (plano, negociação de R$ 45 mi com waiver, R$ 4 mi para o 1º ano); objeções: vender água, bancos recusarem, cortar 10% do quadro, perda de participação com preços. Avaliação 14 pronta (21/12).

Caso-base do Módulo 03: Boa Mesa Alimentos (receita 240; linhas Tradicional e Premium; projeção de 266,6 na aula 03.3; DRE projetada com GAO ≈ 2,8 na aula 03.4; DRE gerencial de outubro na 03.5; preço/volume/mix de novembro na 03.6; painel na 03.7; desconto Premium na 03.8).

Regras: teoria autoral completa; vídeo só com metadados conferidos; trecho sem minutagem confirmada (capítulos ou vídeo
inteiro ≤ 30 min) não é publicado; aula ≤ 45 min (o carregador recusa acima disso).

## Aviks News

- Numeração própria desde 20/11/2026: a primeira edição feita aqui (A Rota da Seda) é a **nº 1** (antes 72; as 71 antigas não
  estão na plataforma). Todo usuário começa pela nº 1 e recebe uma edição por dia, só depois de concluir a anterior.
- Sequência das 7 áreas: História → Ciência → Negócios → Psicologia → Geografia → Tecnologia → Personalidades → (volta).
- Pool complementar "Por Dentro das Estruturas": inserções ocasionais (tipo `estruturas`), sem mudar a posição da sequência.

| Nº | Data | Área | Tema | Personalidade |
|---|---|---|---|---|
| 1 | 15/11/2026 | História e Civilizações | A Rota da Seda | Zhang Qian |
| 2 | 16/11/2026 | Ciência e Descobertas | Os relógios biológicos | Ronald Konopka |
| 3 | 17/11/2026 | Negócios, Economia e Dinheiro | Inflação | Milton Friedman |
| 4 | 18/11/2026 | Psicologia e Comportamento Humano | A aversão à perda | Daniel Kahneman |
| 5 | 19/11/2026 | Geografia, Natureza e Mundo | O Aquífero Guarani | Aziz Ab'Sáber |
| 6 | 20/11/2026 | Tecnologia e Futuro | Pix | Carlos Eduardo Brandt |
| 7 | 21/11/2026 | Grandes Personalidades e Cultura | Visconde de Mauá | Visconde de Mauá |
| 8 | 22/11/2026 | História e Civilizações | A Revolução Industrial | James Watt |
| 9 | 23/11/2026 | Ciência e Descobertas | A penicilina e a era dos antibióticos | Alexander Fleming |
| 10 | 24/11/2026 | Negócios, Economia e Dinheiro | A VOC e o nascimento da bolsa | Isaac Le Maire |
| 11 | 25/11/2026 | Psicologia e Comportamento Humano | O efeito halo | Solomon Asch |
| 12 | 26/11/2026 | Geografia, Natureza e Mundo | O Canal do Panamá | William C. Gorgas |
| 13 | 27/11/2026 | Tecnologia e Futuro | O QR Code | Masahiro Hara |
| 14 | 28/11/2026 | Grandes Personalidades e Cultura | Peter Drucker | Peter Drucker |
| 15 | 29/11/2026 | História e Civilizações | A Quebra da Bolsa de 1929 | Irving Fisher |
| 16 | 30/11/2026 | Ciência e Descobertas | A deriva dos continentes | Alfred Wegener |
| 17 | 01/12/2026 | Negócios, Economia e Dinheiro | O mercado de limões | George Akerlof |
| 18 | 02/12/2026 | Psicologia e Comportamento Humano | O viés de confirmação | Peter Wason |
| 19 | 03/12/2026 | Geografia, Natureza e Mundo | O Cerrado | Alysson Paolinelli |
| 20 | 04/12/2026 | Tecnologia e Futuro | O GPS | Bradford Parkinson |
| 21 | 05/12/2026 | Grandes Personalidades e Cultura | Rui Barbosa (e o Encilhamento) | Rui Barbosa |
| 22 | 06/12/2026 | História e Civilizações | A Conferência de Bretton Woods | John Maynard Keynes |
| 23 | 07/12/2026 | Ciência e Descobertas | O efeito placebo | Henry K. Beecher |
| 24 | 08/12/2026 | Negócios, Economia e Dinheiro | O dilema do prisioneiro | John Nash |
| 25 | 09/12/2026 | Psicologia e Comportamento Humano | O estado de fluxo | Mihaly Csikszentmihalyi |
| 26 | 10/12/2026 | Geografia, Natureza e Mundo | O Rio Nilo | John Hanning Speke |
| 27 | 11/12/2026 | Tecnologia e Futuro | O transistor | John Bardeen |
| 28 | 12/12/2026 | Grandes Personalidades e Cultura | Santos Dumont | Santos Dumont |
| 29 | 13/12/2026 | História e Civilizações | Os Medici e o nascimento dos bancos modernos | Cosimo de' Medici |
| 30 | 14/12/2026 | Ciência e Descobertas | Os buracos negros | Stephen Hawking |
| 31 | 15/12/2026 | Negócios, Economia e Dinheiro | A Lei de Gresham | Thomas Gresham |
| 32 | 16/12/2026 | Psicologia e Comportamento Humano | O teste do marshmallow | Walter Mischel |
| 33 | 17/12/2026 | Geografia, Natureza e Mundo | A Antártida | Roald Amundsen |
| 34 | 18/12/2026 | Tecnologia e Futuro | O código de barras | Norman Joseph Woodland |
| 35 | 19/12/2026 | Grandes Personalidades e Cultura | Charles Dickens e Um Conto de Natal | Charles Dickens |
| 36 | 20/12/2026 | História e Civilizações | Gutenberg e a prensa de tipos móveis | Johannes Gutenberg |
| 37 | 21/12/2026 | Ciência e Descobertas | O solstício e as estações do ano | Eratóstenes |
| 38 | 22/12/2026 | Negócios, Economia e Dinheiro | O princípio de Pareto | Vilfredo Pareto |
| 39 | 23/12/2026 | Psicologia e Comportamento Humano | A ciência da gratidão | Robert A. Emmons |
| 40 | 24/12/2026 | Geografia, Natureza e Mundo | O Mar Morto e os manuscritos | John C. Trever |
| 41 | 25/12/2026 | Tecnologia e Futuro | As luzes de Natal | Edward H. Johnson |
| 42 | 26/12/2026 | Grandes Personalidades e Cultura | Isaac Newton | Isaac Newton |
| 43 | 27/12/2026 | História e Civilizações | O calendário gregoriano | Christopher Clavius |
| 44 | 28/12/2026 | Ciência e Descobertas | Os relógios atômicos | Louis Essen |
| 45 | 29/12/2026 | Negócios, Economia e Dinheiro | Os juros compostos | Jacob Bernoulli |
| 46 | 30/12/2026 | Psicologia e Comportamento Humano | Hábitos e resoluções de Ano Novo | Wendy Wood |
| 47 | 31/12/2026 | Geografia, Natureza e Mundo | Os fusos horários e a Linha Internacional de Data | Sandford Fleming |
| 119 | 01/01/2027 | Tecnologia e Futuro | (próximo lote) | — |

Temas e personalidades bloqueados (já estudados): ver `docs/especificacoes/aviks-news.md`, seção 5, mais as linhas acima.

## Espiritualidade — Caderno de Formação Bíblica

- Um capítulo por estudo, na ordem. Provérbios 15 já estudado antes da plataforma.
- Sequência: Provérbios 16 → 31, depois Eclesiastes 1 → 12, Cantares 1 → 8, série de Natal (Isaías 9, Mateus 1, Lucas 1–2, João 1, Mateus 2), Lucas 3 → 6 e Salmo 90 em 31/12. O usuário pede o nome "Cantares" (não "Cânticos").
- Citações da NVI conferidas no texto da editora; poucos versículos por estudo (limites de citação da Biblica).
- Desde Lucas 11 (02/12/2026): citações da Bíblia Livre, copiadas de content/biblia/blivre.json (a NVI não pode ser conferida nas sessões). Publicado até Lucas 22 (seq. 163); próximo Lucas 23, depois Atos 1–28.

| Seq. | Capítulo | Título |
|---|---|---|
| 1 | Provérbios 16 | O coração planeja, o Senhor dirige |
| 2 | Provérbios 17 | A paz vale mais que a fartura |
| 3 | Provérbios 18 | A língua tem poder de vida e morte |
| 4 | Provérbios 19 | Muitos são os planos, mas prevalece o propósito do Senhor |
| 5 | Provérbios 20 | A lâmpada do Senhor sonda o coração |
| 6 | Provérbios 21 | A vitória vem do Senhor |
| 7 | Provérbios 22 | O bom nome vale mais que grandes riquezas |
| 8 | Provérbios 23 | As riquezas criam asas |
| 9 | Provérbios 24 | Com sabedoria se constrói uma casa |
| 10 | Provérbios 25 | A palavra certa no tempo certo |
| 11 | Provérbios 26 | Sem lenha, a fogueira se apaga |
| 12 | Provérbios 27 | Como o ferro afia o ferro |
| 13 | Provérbios 28 | O justo é corajoso como o leão |
| 14 | Provérbios 29 | Quem confia no Senhor está seguro |
| 15 | Provérbios 30 | Nem pobreza nem riqueza |
| 16 | Provérbios 31 | A mulher de valor |
| 17 | Eclesiastes 1 | Nada novo debaixo do sol |
| 18 | Eclesiastes 2 | O experimento do rei |
| 19 | Eclesiastes 3 | Tempo para todas as coisas |
| 20 | Eclesiastes 4 | O cordão de três dobras |
| 21 | Eclesiastes 5 | O sono do trabalhador é doce |
| 22 | Eclesiastes 6 | Ter tudo e não desfrutar nada |
| 23 | Eclesiastes 7 | O bom nome vale mais que perfume |
| 24 | Eclesiastes 8 | Há uma hora certa para agir |
| 25 | Eclesiastes 9 | Faça com toda a sua força |
| 26 | Eclesiastes 10 | Afie o machado |
| 27 | Eclesiastes 11 | Plante de manhã e à tarde |
| 28 | Eclesiastes 12 | Lembre-se do seu Criador |
| 29 | Cantares 1 | O amor é melhor do que o vinho |
| 30 | Cantares 2 | O inverno passou |
| 31 | Cantares 3 | Aquele a quem o meu coração ama |
| 32 | Cantares 4 | Você conquistou o meu coração |
| 33 | Cantares 5 | Ele se destaca entre dez mil |
| 34 | Cantares 6 | Eu sou do meu amado |
| 35 | Cantares 7 | Eu sou do meu amado, e ele me deseja |
| 36 | Cantares 8 | O amor é forte como a morte |
| 37 | Isaías 9 (Natal) | Um menino nos nasceu |
| 38 | Mateus 1 (Natal) | Deus conosco |
| 39 | Lucas 1 (Natal) | Nada é impossível para Deus |
| 40 | Lucas 2 (24/12) | Hoje nasceu o Salvador |
| 41 | João 1 (25/12) | A Palavra tornou-se carne |
| 42 | Mateus 2 (Natal) | Vimos a sua estrela |
| 43 | Lucas 3 | Deem frutos que mostrem arrependimento |
| 44 | Lucas 4 | Nem só de pão viverá o homem |
| 45 | Lucas 5 | Porque és tu quem está dizendo |
| 46 | Lucas 6 | Construa sobre a rocha |
| 47 | Salmo 90 (31/12) | Ensina-nos a contar os nossos dias |

Desde 15/11/2026 cada estudo tem: capítulo completo (Bíblia Livre, CC BY 4.0, content/biblia/blivre.json) → estudo → reflexão → oração final (seção 07).

## Aviks Idiomas — curso completo Aviks English (proposta e plano em docs/curso-ingles.md)

**Desde 16/11/2026:** curso de 18 meses (A1 → B2) em 6 níveis de 91 aulas + Nível 7 (C1) opcional.
Numeração: `sequencia = nível × 1000 + aula`; arquivos `content/idiomas/NNNN-slug.md`, slugs do A1 com prefixo `a1-`.
Teste de nivelamento em `/idiomas/nivelamento` (src/lib/ingles/nivelamento.ts). Unidade = 7 aulas (5 novas, revisão, desafio de fluência).
As aulas 1–47 abaixo foram renumeradas para 3001–3047 (início do Nível 3, B1).

| Nível | Unidade | Aulas | Tema | Situação |
|---|---|---|---|---|
| 1 (A1) | 1 | 1001–1007 | Hello! · Where are you from? · Numbers 0–20 · What do you do? · Spelling · Revisão · Desafio | Publicada |
| 1 (A1) | 2 | 1008–1014 | Family · Numbers 20–100 · Have/has · Days of the week · What time is it? · Revisão · Desafio | Publicada |
| 1 (A1) | 3 | 1015–1021 | Comida, compras e o presente simples com he/she (works, goes) | Próxima |

### Histórico (antes do curso por níveis)

Aulas reescritas no método novo em 15/11/2026 (substituem as 5 antigas):

- Aula de 30 min: escuta (diálogo em áudio + shadowing) → foco → blocos prontos → pronúncia → prática → missão de conversa por voz com IA (ChatGPT).
- Revisão espaçada: D+1, D+3, D+7, D+14, D+30.

| Ed. | Trilha | Tema | Foco | Revisar em |
|---|---|---|---|---|
| 1 | Entrevista | Tell Me About Yourself | presente simples; I work as / I'm responsible for / years of experience | 2, 4, 8, 15, 31 |
| 2 | Viagem | At the Airport | Can I / Could I / I'd like; perguntas do check-in | 3, 5, 9, 16, 32 |
| 3 | Entrevista | What Are You Working On? | presente simples × contínuo | 4, 6, 10, 17, 33 |
| 4 | Viagem | At the Hotel | Is there / Are there; reserva e problemas | 5, 7, 11, 18, 34 |
| 5 | Entrevista | Past Achievements | passado simples, irregulares, -ed | 6, 8, 12, 19, 35 |
| 6 | Viagem | At the Restaurant | I'll have / Could I get / check | 7, 9, 13, 20, 36 |
| 7 | Entrevista | Numbers and Results | milhões, %, increase by/to, from…to | 8, 10, 14, 21, 37 |
| 8 | Viagem | Asking for Directions | how do I get to; imperativo; pedir repetição | 9, 11, 15, 22, 38 |
| 9 | Entrevista | Strengths and Weaknesses | One of my strengths is… For example… | 10, 12, 16, 23, 39 |
| 10 | Viagem | Small Talk on the Road | present perfect de experiência (Have you ever…?) | 11, 13, 17, 24, 40 |
| 11 | Entrevista | Why Do You Want This Job? | My goal is to… / I'd like to… ; verbo + -ing após preposição | 12, 14, 18, 25, 41 |
| 12 | Viagem | Shopping and Comparing | comparativos e superlativos | 13, 15, 19, 26, 42 |
| 13 | Entrevista | Telling a STAR Story | passado contínuo × passado simples (was working… when…) | 14, 16, 20, 27, 43 |
| 14 | Revisão | Review — From the Airport to the Interview | aulas 1–13 | 15, 17, 21, 28, 44 |
| 15 | Entrevista | My Career Path | present perfect com for/since × passado simples | 16, 18, 22, 29, 45 |
| 16 | Viagem | Solving Travel Problems | reclamar com educação; voz passiva (was cancelled) | 17, 19, 23, 30, 46 |
| 17 | Entrevista | My Leadership Style | advérbios de frequência; I tend to… | 18, 20, 24, 31, 47 |
| 18 | Viagem | Invitations and Plans | Would you like to…? / How about + -ing / Let's | 19, 21, 25, 32, 48 |
| 19 | Entrevista | Do You Have Any Questions for Us? | perguntas indiretas; salário e próximos passos | 20, 22, 26, 33, 49 |
| 20 | Viagem | At the Pharmacy and the Doctor | sintomas; How long have you had…? | 21, 23, 27, 34, 50 |
| 21 | Entrevista | Talking About My Team | I report to / I'm in charge of; who/that | 22, 24, 28, 35, 51 |
| 22 | Viagem | Keeping the Conversation Going | reação + comentário + pergunta; So do I / Neither do I | 23, 25, 29, 36, 52 |
| 23 | Entrevista | Handling Difficult Questions | ganhar tempo; If I were…, I would… | 24, 26, 30, 37, 53 |
| 24 | Viagem | Renting a Car and Hitting the Road | Is … included?; full to full; gas × petrol | 25, 27, 31, 38, 54 |
| 25 | Entrevista | Explaining Results in a Meeting | rose/fell/remained stable; due to; The main driver was… | 26, 28, 32, 39, 55 |
| 26 | Viagem | At a Business Dinner | recomendar, brindar, discordar com educação | 27, 29, 33, 40, 56 |
| 27 | Entrevista | Negotiating Your Offer | I was hoping for…; Would it be possible to…? | 28, 30, 34, 41, 57 |
| 28 | Viagem | Sightseeing and Tours | How long does it take?; Is it worth it? | 29, 31, 35, 42, 58 |
| 29 | Entrevista | My Story in Two Minutes | conectores; passado + present perfect + futuro; eventually | 30, 32, 36, 43, 59 |
| 30 | Revisão | Review — The Fluency Challenge | aulas 15–29; maratona de 5 minutos | 31, 33, 37, 44, 60 |
| 31 | Entrevista | Mistakes and Lessons Learned | terceiro condicional; What I learned was… | 32, 34, 38, 45, 61 |
| 32 | Viagem | At a Christmas Market | I'm looking for a gift for…; How much are these?; gift-wrap | 33, 35, 39, 46, 62 |
| 33 | Entrevista | Video Interviews and Calls | breaking up; repeat the last part; share my screen | 34, 36, 40, 47, 63 |
| 34 | Viagem | Subway, Trains and Taxis | Which line goes to…?; change/transfer; one-way × round-trip | 35, 37, 41, 48, 64 |
| 35 | Entrevista | Explaining a Budget and a Forecast | expect… to; is likely to; assuming that; will × going to | 36, 38, 42, 49, 65 |
| 36 | Viagem | Booking and Changing Flights | change fee; fare difference; layover; aisle | 37, 39, 43, 50, 66 |
| 37 | Entrevista | Disagreeing Politely with Stakeholders | I see your point, but…; Have you considered + -ing; middle ground | 38, 40, 44, 51, 67 |
| 38 | Viagem | Holiday Season Small Talk | Are you doing anything special…?; We usually…; Same to you | 39, 41, 45, 52, 68 |
| 39 | Entrevista | Presenting to the Board | signposting: Moving on to…, The key takeaway…, To sum up | 40, 42, 46, 53, 69 |
| 40 | Viagem | Christmas Eve as a Guest (24/12) | Thank you for having me; You shouldn't have!; propor brinde | 41, 43, 47, 54, 70 |
| 41 | Entrevista | What Matters to Me — Values and Purpose (25/12) | What drives me is…; I'd rather… than…; I'm grateful for… | 42, 44, 48, 55, 71 |
| 42 | Viagem | Weather and Packing for Winter | It's supposed to…; Fahrenheit; pack, dress in layers | 43, 45, 49, 56, 72 |
| 43 | Entrevista | Leading Change and Transformation | present perfect continuous × simple; buy-in; on track | 44, 46, 50, 57, 73 |
| 44 | Viagem | Money Abroad — Exchange, ATMs and Cards | exchange rate; withdraw; card declined; local currency | 45, 47, 51, 58, 74 |
| 45 | Revisão | Review — From the Market to the Boardroom | aulas 31–44; maratona de 5 minutos | 46, 48, 52, 59, 75 |
| 46 | Viagem | New Year's Eve Plans and Celebrations | presente contínuo para planos; tradições; resolutions | 47, 49, 53, 60, 76 |
| 47 | Entrevista | Where Do You See Yourself? — Goals for Next Year (31/12) | futuro perfeito (will have + particípio); In five years, I see myself… | 48, 50, 54, 61, 77 |

Aulas 31–47 abrem a **Fase 3** (fluência): desafios de fala de 90 s a 5 min, mais conversa social e temas de dezembro (mercado de Natal, ceia, Réveillon). A aula 45 é a revisão das aulas 31–44.

Desde a aula 21, toda aula tem a seção **Fluência** (desafio de fala cronometrado de 1 a 5 minutos), atendendo ao pedido de foco em fluência.

Orientação do usuário (15/11/2026): o inglês é para **trabalho e viagem**. Manter a alternância Entrevista/Viagem e reforçar a **fluência** (mais tempo de fala, conversa social e situações de viagem além do essencial) nos próximos lotes.
