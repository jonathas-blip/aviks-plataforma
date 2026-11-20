# Backlog de melhorias (pedidos do Jonathas, 17 a 20/11/2026)

Fonte única da lista. Toda sessão nova começa por aqui e atualiza o status ao terminar um item.
Legenda: ✅ feito e publicado · 🔨 em andamento · ⬜ a fazer · 🔎 conferir se já está pronto

## Rotina e painel
- ✅ **Painel superior com 6 seções**: esporte e leitura contam como seção, além de Financeiro, News, Bíblia e Inglês.
- ✅ **Rotina personalizada no cadastro**: a pessoa informa o tempo disponível. O app mostra as seções do catálogo que
  cabem nesse tempo (sem baixar o mínimo de cada uma), a rotina ideal para o conteúdo completo, e explica que ela pode
  fazer cada etapa em um momento diferente do dia.
- ✅ **Inglês na trilha inicial**: quem escolhe inglês faz o exame de proficiência logo depois de montar a rotina.
- ✅ Seção "Cursos" (antes Financeiro): a pessoa escolhe um curso por vez na lista (COURSES em src/lib/rotina.ts; vendas para estética aparece como em breve). Idiomas segue a mesma lógica, um idioma por vez (espanhol e francês em breve). Falta: o painel e a trilha usarem o curso escolhido quando houver mais de um curso ativo.
- ✅ Curso livre amarra a rotina ao curso (troca custa 20 Vicoins, COURSE_SWITCH_PRICE). Trocar de curso salva o progresso, retoma o outro de onde parou e custa Vicoins.
- ✅ Lição não feita repete no dia seguinte com frase de incentivo do Vicks ("Poxa, vi que você não treinou ontem…").
- ✅ Lembrete do Vicks na página inicial: concluir as tarefas do dia libera as próximas edições.

## Aviks News
- ✅ Renumerar as edições: a primeira feita aqui vira a nº 1, e todo usuário novo começa por ela.
- ✅ Não mostrar edições futuras: só as já lidas (consulta) e a do dia. Sem concluir, a próxima não libera.
- ✅ News e Bíblia: card com frase curta impactante + logo Aviks + botão de compartilhar no Instagram.
- ✅ News e Bíblia: botão de compartilhar o estudo em PDF (WhatsApp).

## Cursos, trilha e avaliações
- ✅ Meus cursos: primeiro a caixa do curso; o clique abre os detalhes (/cursos/formacao-cfo).
- ✅ Meus cursos: contador não avançava (a aula só contava ao terminar a última etapa). Agora a barra avança por etapas
  dos dias concluídos (`getFinanceBlockProgress` em plano.ts).
- ✅ Renomear para "Curso de Formação de CFO" em todos os textos.
- ✅ Minha trilha: blocos com as seções escolhidas e o progresso pessoal de cada uma; o clique abre os detalhes.
- ✅ Avaliações sem aba própria: aparecem no módulo só depois de concluir as aulas dele.
- ⬜ Mais cursos na lista de cursos iniciais.
- 🔨 Curso de vendas para estética (esposa): NO AR com o Módulo 01 (5 aulas); próxima aula 02-01 (ver docs/cursos/vendas-estetica.md). Produção segue aos poucos, até 50%. em Conhecimento específico e nos cursos iniciais, um vídeo de apoio por aula
  (só autoridades e escolas renomadas) e um módulo de como usar o Claude para vender mais.
- ⬜ Vídeos de impulso: seção de vídeos que abrem a mente, cada vídeo com uma aula elaborada.

## Produção de conteúdo (sessões de produção, uma por vez, até 50% da janela de 5h)
Os itens de conteúdo grande (curso de vendas para estética, mais cursos iniciais, vídeos de impulso e Provérbios)
são produzidos pelo mesmo sistema das aulas de inglês: skill `aula-ingles` + regras de economia da `melhoria-plataforma`,
parada automática em 50% e ponto de parada registrado aqui. Fila: inglês (níveis em andamento) → Curso de Formação de CFO → Provérbios → curso de
vendas para estética → vídeos de impulso → novos cursos iniciais.

- ⬜ **Curso de Formação de CFO (continuação)**: subtarefa exclusiva de produção, até 50% da janela. Curso longo, com profundidade de pós-graduação (14 módulos da matriz em docs/especificacoes/ e registro em docs/producao-conteudo.md; hoje 25 aulas publicadas). Mesmo formato de content/formacao/MM-AA.md (teoria, vídeo de apoio verificado, aplicação, caso, síntese, referências).

## Espiritualidade
- ⬜ Curso de Provérbios desde o capítulo 1: produzir os capítulos que faltam antes do ponto atual, para quem começa
  não entrar pela metade. Os novos vêm primeiro na sequência; quem já estuda segue de onde está.

## Gamificação e Vicks
- ✅ Subida de nível bonificada: conquistas de nível 2, 3, 5, 10, 15, 20 e 30 (+5 a +70 Vicoins), coletadas no painel do topo.
- ✅ Atalhos no bloco azul do topo do painel: coletar recompensas de conquistas e fazer o check-in de presença (mini quadrados, sutis).
- ✅ Leitura (meta do dia) e esporte (check-in) também geram a estrela azul de participação do dia, com os Vicoins dela.
- ✅ Presença: 23 check-ins no mês = presente do mês (roupa ou cenário grátis, escolhido na loja); bônus semanal crescente já existia. Original: média mínima de acessos no mês, prêmios crescentes; 23 check-ins no mês = roupinha ou fundo da loja.
- ✅ (v1) Vicks como bichinho virtual (tela /vicks; regras em src/lib/gamificacao/pet.ts): barras de energia, alegria, saúde e fome; loja com mercado (comida), farmácia
  (remédios) e brincar (joguinho simples, ex.: chute a gol).
- ✅ Cabelos novos do Vicks: topete e careca.
- ✅ Chapéus e bonés na loja (lote Chapéus e bonés: boné Aviks, aba reta, panamá, cowboy, boina, pescador).

## Já entregue
- ✅ Livro cadastrado aparece na rotina do painel, com botão "Leitura realizada" que gera os Vicoins do dia.
- ✅ Caminhada nos exercícios físicos.
- ✅ Leitura Diária (livro, capa, meta de páginas, sequência, bônus, lista de lidos).
- ✅ Duolingo abre o aplicativo no celular e o site no computador.
- ✅ Reconhecimento de voz em inglês mais tolerante.
- ✅ Gravador de voz em inglês: o usuário confirmou que melhorou no celular.
