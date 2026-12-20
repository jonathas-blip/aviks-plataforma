# Curso: Finanças pessoais

Slug na plataforma: `financas-pessoais` (trilha `financas-pessoais`, opção em `COURSES` de `src/lib/rotina.ts`, ativa
desde 14/12/2026). Aulas em `content/cursos/financas-pessoais/MM-AA.md` (MM = módulo, AA = aula no módulo),
sincronizadas por `syncFormacao` (`scripts/conteudo.mjs`), igual a Vendas para Estética.

## Público e objetivo

- **Público:** adultos brasileiros que querem pôr a vida financeira em ordem — quem vive no aperto, quem está
  endividado, quem ganha bem mas não sobra nada, casais e famílias. Não precisa saber matemática financeira.
- **Objetivo:** sair do curso com o dinheiro organizado, um plano para quitar as dívidas, a reserva de emergência
  começando e os primeiros investimentos feitos com segurança — e com hábitos que duram.
- **Regras de conteúdo:**
  - Educação financeira, **não recomendação de investimento**: a aula explica como cada produto funciona, riscos e
    custos, e a pessoa decide (cada aula de investimento traz esse aviso).
  - Nada de promessa de rentabilidade, "fique rico rápido", day trade ou criptomoeda como atalho. Golpes e pirâmides
    ganham aula própria.
  - Números e regras brasileiras (Pix, cartão rotativo, cheque especial, FGC, Tesouro Direto, IR). Taxas e limites
    mudam: a aula diz onde conferir (Banco Central, Tesouro, B3, Receita) e a data da conferência.
  - O orçamento tem lugar para contribuições e generosidade (dízimo, ofertas, doações), com respeito à fé de cada um.
  - Personagens fictícios nos estudos de caso (família Souza, a jovem Bia, o casal Marcos e Lu).

## Duração: cerca de 30 dias

Curso livre (decisão de 21/11/2026): **30 aulas de ~30 min**, uma por dia no tempo mínimo da seção Cursos.
Orçamento por aula igual ao do curso do Claude: teoria ~8 min (≈ 1.300 palavras), vídeo até 8 min, prática + caso
~10 min (`minutos_aplicacao: 6`), síntese 3 min (`minutos_sintese: 3`).

## Formato das aulas (igual a Vendas para Estética)

- Frontmatter: `curso: financas-pessoais`, `modulo`, `objetivo_modulo`, `aula`, `titulo`, `objetivos` (separados por
  `|`), `competencias`, `prerequisitos`, `capa` (`img:<chave de content/imagens.json>`), `complexidade`,
  `minutos_aplicacao`, `minutos_sintese`.
- Seções: `# Teoria` (`## 1.`, `## 2.`…), `# Aplicação prática` (exercício com a própria vida financeira: planilha,
  lista, cálculo), `# Estudo de caso`, `# Síntese executiva`, `# Referências`; no fim, o bloco ` ```json videos ``` `
  com UM vídeo de apoio e o trecho (`inicio`/`fim` em segundos).

## Critério dos vídeos

Só autoridades e instituições reconhecidas, de preferência em português:
**Banco Central do Brasil** (Cidadania Financeira, "Eu e meu dinheiro"), **CVM** (Portal do Investidor / CVM
Educacional), **B3** (B3 Educação), **Tesouro Nacional** (Tesouro Direto), **ANBIMA** (Como Investir), **Febraban**
(Meu Bolso em Dia), **Receita Federal**, **gov.br/Senacon** (Desenrola, consumidor.gov.br), **Sebrae**, **FGV**,
**Procon-SP**. Vídeo em inglês só se nenhuma fonte brasileira cobrir o tema (marcar EN, legenda em pt-BR).
Cada vídeo é conferido no YouTube (título, canal, duração e capítulos) **na produção da aula**, com a data.
Abaixo vai a **fonte preferida** de cada aula; "a confirmar" = link ainda não conferido; nunca inventar link.

## Módulos e aulas (6 módulos × 5 aulas = 30 aulas)

### Módulo 01 — Dinheiro e você: o ponto de partida
Objetivo: entender a própria relação com o dinheiro, descobrir para onde ele vai e definir metas.

| Aula | Título | Vídeo de apoio (fonte preferida) | Trecho |
|---|---|---|---|
| 01-01 | Por que o dinheiro some: comportamento e hábitos | [Eu vou levar — série "Eu e meu dinheiro"](https://www.youtube.com/watch?v=FdTip4SdWMw) (Banco Central do Brasil, 4:20, PT) | inteiro |
| 01-02 | Raio-X financeiro: quanto entra, quanto sai, quanto deve | [BC te Explica #148 — Área logada do Meu BC](https://www.youtube.com/watch?v=jMLzWWiAYH0) (Banco Central do Brasil, 2:07, PT) | inteiro |
| 01-03 | Anotar os gastos por 30 dias (app, planilha ou caderno) | [BC te Explica #153 — A Armadilha do Orçamento Mental](https://www.youtube.com/watch?v=AavioxdeiLY) (Banco Central do Brasil, 4:24, PT) | inteiro |
| 01-04 | Sonhos viram metas: curto, médio e longo prazo | [Você tem metas financeiras? — Sigrid Guimarães (CFP)](https://www.youtube.com/watch?v=bvSt64M0Avk) (CVM Educacional, 4:11, PT) | inteiro |
| 01-05 | Dinheiro em família: conversar sem brigar | [BC te Explica #141 — Como ensinar finanças na adolescência?](https://www.youtube.com/watch?v=BcjojHO5840) (Banco Central do Brasil, 5:16, PT) | inteiro |

### Módulo 02 — Orçamento que funciona
Objetivo: montar um orçamento mensal simples, cortar desperdícios sem sofrimento e gastar com consciência.

| Aula | Título | Vídeo de apoio (fonte preferida) | Trecho |
|---|---|---|---|
| 02-01 | O orçamento em três caixas: essencial, escolhas e futuro | [Para que serve um Orçamento Doméstico?](https://www.youtube.com/watch?v=b57_miG2hPc) (CVM Educacional, 8:41, PT) | inteiro |
| 02-02 | Contas fixas: aluguel, energia, internet, assinaturas | [Pílula sobre Orçamento Familiar — 5ª Semana ENEF](https://www.youtube.com/watch?v=Qi6lLBx1qoY) (CVM Educacional, 10:03, PT) | inteiro |
| 02-03 | Generosidade no orçamento: dízimo, ofertas e doações | [How to buy happiness — Michael Norton](https://www.youtube.com/watch?v=PsihkFWDt3Y) (TED, 10:59, EN; sem vídeo oficial brasileiro sobre o tema) | inteiro |
| 02-04 | Compras por impulso, cartão e o "só desta vez" | [Duas vezes Judite — série "Eu e meu dinheiro"](https://www.youtube.com/watch?v=k6O554uP2Kc) (Banco Central, 6:08, PT) | inteiro |
| 02-05 | Renda extra: aumentar a entrada com o que você já sabe | [5 ideias de negócios lucrativos para trabalhar em casa](https://www.youtube.com/watch?v=TbPUEx70RvM) (Sebrae, 5:13, PT) | inteiro |

### Módulo 03 — Sair das dívidas
Objetivo: conhecer o custo real de cada dívida, priorizar, negociar e não voltar a se endividar.

| Aula | Título | Vídeo de apoio (fonte preferida) | Trecho |
|---|---|---|---|
| 03-01 | Juros compostos contra você: rotativo, cheque especial e empréstimos | [BC te Explica #166 — Por que o rotativo do cartão é tão caro e como evitar?](https://www.youtube.com/watch?v=8_dnQeaC5mI) (Banco Central, 4:31, PT) | inteiro |
| 03-02 | Lista de dívidas e ordem de ataque (a mais cara primeiro) | [BC te Explica #94 — sair do superendividamento](https://www.youtube.com/watch?v=NxnjrjFG-7Y) (Banco Central, 5:30, PT) | inteiro |
| 03-03 | Negociar com o banco: portabilidade, Registrato e Desenrola | [BC te Explica #127 — Como diminuir o valor de uma dívida bancária](https://www.youtube.com/watch?v=2Rob35liw2I) (Banco Central, 3:13, PT) | inteiro |
| 03-04 | Nome sujo, cadastro positivo e score | [BC te Explica #183 — Dívida de mais de 5 anos ainda pode ser cobrada?](https://www.youtube.com/watch?v=PycqY5daGfA) (Banco Central, 6:28, PT) | inteiro |
| 03-05 | Golpes e pirâmides: Pix falso, "investimento garantido" e falso parente | [BC te Explica #186 — Guia prático para nunca mais cair em golpes financeiros](https://www.youtube.com/watch?v=PW8vZVVC350) (Banco Central, 5:28, PT) | inteiro |

### Módulo 04 — Reserva de emergência e proteção
Objetivo: montar a reserva de emergência, saber onde guardá-la e proteger a família contra imprevistos.

| Aula | Título | Vídeo de apoio (fonte preferida) | Trecho |
|---|---|---|---|
| 04-01 | Quanto guardar: o tamanho da sua reserva | [BC te Explica #79 — Como construir uma reserva de emergência](https://www.youtube.com/watch?v=eesZ68jPuag) (Banco Central, 5:51, PT) | inteiro |
| 04-02 | Onde deixar a reserva: liquidez, segurança e o FGC | [BC te Explica #31 — Se seu banco quebrar, você perde seu dinheiro?](https://www.youtube.com/watch?v=h8RouWzG-Yg) (Banco Central, 4:50, PT) | inteiro |
| 04-03 | Poupança, CDB de liquidez diária e Tesouro Selic | [Entenda tudo sobre Tesouro Direto!](https://www.youtube.com/watch?v=ZesT12GyVHg) (Nath Finanças, 8:58, PT; sem vídeo oficial recente do Tesouro) | inteiro |
| 04-04 | Seguros e plano de saúde: quando valem a pena | [Há um momento certo para você contratar o seguro de pessoas?](https://www.youtube.com/watch?v=ZH3fM4amDDI) (Canal CNseg, série ENEF, 14:22, PT) | inteiro |
| 04-05 | Previdência: INSS, aposentadoria e planos privados | [Seguro na Rua — Ep. 2 (Previdência Privada Aberta)](https://www.youtube.com/watch?v=ZjZXQbguGDY) (FenaPrevi/CNseg, 3:09, PT) | inteiro |

### Módulo 05 — Começar a investir com segurança
Objetivo: entender os investimentos básicos, risco e prazo, e fazer o primeiro investimento sem medo.

| Aula | Título | Vídeo de apoio (fonte preferida) | Trecho |
|---|---|---|---|
| 05-01 | Risco, retorno, prazo e liquidez: o tripé de qualquer investimento | [ANBIMA Explica: Perfil do Investidor](https://www.youtube.com/watch?v=TssjUIsyeXY) (Anbima, 6:24, PT) | inteiro |
| 05-02 | Renda fixa: Tesouro Direto, CDB, LCI e LCA | [O que é renda fixa? — Descomplicaê](https://www.youtube.com/watch?v=4DcS0J9p05A) (B3, 2:05, PT) | inteiro |
| 05-03 | Fundos e previdência privada: taxas que comem o rendimento | [ANBIMA Explica: Fundos de investimento](https://www.youtube.com/watch?v=CDkSJv-s1aY) (Anbima, 8:43, PT) | inteiro |
| 05-04 | Ações, FIIs e ETFs: o básico da renda variável | [Renda Fixa e Renda Variável, qual a diferença? — Descomplicaê](https://www.youtube.com/watch?v=_2ofTSJX13Y) (B3, 2:16, PT) | inteiro |
| 05-05 | Abrir conta na corretora e fazer o primeiro investimento | [O que é volatilidade? — Descomplicaê](https://www.youtube.com/watch?v=4KWPl3zuj_I) (B3, 1:55, PT) | inteiro |

### Módulo 06 — Plano financeiro para a vida
Objetivo: juntar tudo num plano de longo prazo — impostos, grandes compras, aposentadoria e legado.

| Aula | Título | Vídeo de apoio (fonte preferida) | Trecho |
|---|---|---|---|
| 06-01 | Imposto de Renda sem medo: declarar e aproveitar deduções | [Declaração Pré-preenchida](https://www.youtube.com/watch?v=wK2Oqcr0yaI) (Receita Federal, 0:58, PT) | inteiro |
| 06-02 | Casa própria, carro e grandes compras: financiar, consórcio ou juntar | [BC te Explica #35 — Consórcio: como não entrar numa furada?](https://www.youtube.com/watch?v=JG7PU6etqNQ) (Banco Central, 2:39, PT) | inteiro |
| 06-03 | Aposentadoria: quanto juntar para a independência financeira | [O que é previdência? — Dindim por Dindim #04](https://www.youtube.com/watch?v=pU9JaZZAyGQ) (Anbima, 5:15, PT) | inteiro |
| 06-04 | Ensinar os filhos sobre dinheiro e deixar legado | [BC te Explica #132 — Como ensinar uma criança a lidar com dinheiro](https://www.youtube.com/watch?v=KvXhMSkbNis) (Banco Central, 3:50, PT) | inteiro |
| 06-05 | Seu plano financeiro de 12 meses (com revisão mensal) | a confirmar (Banco Central / Sebrae) | — |

## Produção

Cada aula ≈ 30 min (ver orçamento acima). Fila: **depois do curso do Claude** (item 9 do backlog). Produzir por
módulo; registrar aqui o ponto de parada.

| Aula | Status |
|---|---|
| 01-01 e 01-02 | prontas e publicadas em 14/12/2026; curso ligado (sincronizador, `ativo: true`, página e caixa com progresso via `src/lib/cursos-livres.ts`) |
| 01-03 a 01-05 | prontas e publicadas em 14/12/2026, 2ª rodada (vídeos do Banco Central e da CVM conferidos pela YouTube Data API) |
| 02-01 a 02-03 | prontas e publicadas em 14/12/2026, 3ª rodada (vídeos CVM e TED conferidos pela YouTube Data API) |
| 02-04, 02-05 e 03-01 | prontas e publicadas em 19/12/2026 (vídeos do Banco Central e do Sebrae conferidos pela YouTube Data API) |
| 03-02 a 03-04 | prontas e publicadas em 19/12/2026, 2ª rodada (vídeos do Banco Central conferidos pela YouTube Data API) |
| 03-05, 04-01 e 04-02 | prontas e publicadas em 20/12/2026 (vídeos do Banco Central conferidos pela YouTube Data API) |
| 04-03 a 04-05 | prontas e publicadas em 20/12/2026, 2ª rodada (vídeos Nath Finanças, CNseg e FenaPrevi conferidos pela YouTube Data API) |
| 05-01 a 05-03 | prontas e publicadas em 20/12/2026, 3ª rodada (vídeos ANBIMA e B3 conferidos pela YouTube Data API) |
| 05-04, 05-05 e 06-01 | prontas e publicadas em 20/12/2026, 4ª rodada (vídeos B3 e Receita Federal conferidos pela YouTube Data API) |
| 06-02 a 06-04 | prontas e publicadas em 20/12/2026, 5ª rodada (vídeos do Banco Central e da ANBIMA conferidos pela YouTube Data API) |
| 06-05 | a escrever (vídeo a confirmar na produção) |

**Ponto de parada (20/12/2026, 5ª rodada):** Módulos 01 a 05 e aulas 06-01 a 06-04 no ar (29 aulas). **Próxima: aula 06-05** (seu plano financeiro de 12 meses), a última do curso. Candidato já visto: BC te Explica #141 `BcjojHO5840` finanças na adolescência (5:16), mais adequado a outro uso; procurar vídeo oficial (Banco Central / Sebrae) sobre planejamento financeiro anual.
