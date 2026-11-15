-- AVIKs — Migration 006: matriz curricular inicial e áreas temáticas do AVIKs News.
-- Dados estruturais reais definidos no documento-mestre (não são dados demonstrativos).
-- Todos os cursos entram como RASCUNHO: não aparecem para alunos até serem produzidos,
-- revisados, aprovados e publicados. Nenhum módulo ou aula é criado aqui.

insert into public.news_topics (slug, name) values
  ('historia', 'História'),
  ('ciencia', 'Ciência'),
  ('negocios', 'Negócios'),
  ('psicologia', 'Psicologia'),
  ('geografia', 'Geografia'),
  ('filosofia', 'Filosofia'),
  ('tecnologia', 'Tecnologia'),
  ('economia', 'Economia'),
  ('cultura', 'Cultura'),
  ('comportamento', 'Comportamento'),
  ('inovacao', 'Inovação'),
  ('grandes-personalidades', 'Grandes personalidades'),
  ('por-dentro-das-estruturas', 'Por Dentro das Estruturas'),
  ('descobertas-e-invencoes', 'Descobertas e invenções');

insert into public.tracks (slug, title, description) values (
  'formacao-executiva',
  'AVIKs Formação Executiva',
  'Trilha de desenvolvimento para profissionais financeiros que desejam evoluir de uma atuação operacional e gerencial para uma atuação estratégica e executiva, rumo a posições de Head Financeiro, Diretor Financeiro e CFO.'
);

with c (pos, slug, title, topics) as (
  values
  (1, 'novo-papel-do-executivo-financeiro', 'O Novo Papel do Executivo Financeiro', array[
    'Evolução da área financeira', 'Diferença entre financeiro operacional, gerencial e estratégico',
    'Papel do CFO moderno', 'Relação entre finanças e estratégia', 'Competências do executivo financeiro',
    'Relacionamento com CEO, diretoria e conselho', 'Construção de visão de negócio']),
  (2, 'contabilidade-gerencial-e-demonstracoes', 'Contabilidade Gerencial e Análise das Demonstrações Financeiras', array[
    'Balanço patrimonial', 'Demonstração do resultado do exercício', 'Demonstração dos fluxos de caixa',
    'Demonstração das mutações do patrimônio líquido', 'Análise vertical e horizontal', 'Indicadores financeiros',
    'Liquidez, endividamento e rentabilidade', 'Interpretação gerencial das demonstrações']),
  (3, 'fpa-e-planejamento-financeiro', 'FP&A e Planejamento Financeiro', array[
    'Fundamentos de FP&A', 'Planejamento financeiro estratégico', 'Orçamento empresarial', 'Análise de desempenho',
    'Indicadores e KPIs', 'Análise de desvios', 'Planejamento integrado', 'Business partnering']),
  (4, 'budget-forecast-e-rolling-forecast', 'Budget, Forecast e Rolling Forecast', array[
    'Orçamento empresarial', 'Construção de premissas', 'Forecast', 'Rolling Forecast', 'Revisões orçamentárias',
    'Análise de variações', 'Gestão de cenários', 'Comunicação de resultados']),
  (5, 'modelagem-financeira-e-cenarios', 'Modelagem Financeira e Cenários', array[
    'Fundamentos de modelagem financeira', 'Construção de modelos', 'Premissas operacionais', 'Projeções de receitas',
    'Projeções de custos e despesas', 'Fluxo de caixa projetado', 'Cenários otimista, base e pessimista',
    'Sensibilidade e análise de riscos']),
  (6, 'financas-corporativas-e-valuation', 'Finanças Corporativas e Valuation', array[
    'Valor do dinheiro no tempo', 'Taxa de desconto', 'Custo de capital', 'WACC', 'CAPM', 'VPL e TIR',
    'Fluxo de caixa descontado', 'Valuation', 'Decisões de investimento']),
  (7, 'capital-de-giro-e-gestao-de-caixa', 'Capital de Giro e Gestão de Caixa', array[
    'Capital de giro', 'Ciclo operacional', 'Ciclo financeiro', 'Necessidade de capital de giro', 'Fluxo de caixa',
    'Gestão de tesouraria', 'Contas a pagar e receber', 'Gestão de liquidez', 'Captação e relacionamento bancário']),
  (8, 'rentabilidade-e-geracao-de-valor', 'Rentabilidade e Geração de Valor', array[
    'Margem de contribuição', 'Margem EBITDA', 'Ponto de equilíbrio', 'Formação de preços', 'Custos fixos e variáveis',
    'Rentabilidade por produto, unidade e segmento', 'Análise de lucratividade', 'ROIC e criação de valor',
    'Tomada de decisão baseada em rentabilidade']),
  (9, 'estrategia-empresarial-e-governanca', 'Estratégia Empresarial e Governança', array[
    'Planejamento estratégico', 'Modelos de negócio', 'Governança corporativa', 'Gestão por indicadores',
    'Balanced Scorecard', 'Estratégia financeira', 'Alocação de recursos', 'Relação entre estratégia e desempenho']),
  (10, 'gestao-de-riscos-e-estrutura-de-capital', 'Gestão de Riscos e Estrutura de Capital', array[
    'Riscos financeiros', 'Riscos operacionais', 'Risco de crédito', 'Risco de liquidez', 'Estrutura de capital',
    'Endividamento', 'Alavancagem financeira', 'Gestão de riscos e controles internos']),
  (11, 'lideranca-e-influencia-executiva', 'Liderança e Influência Executiva', array[
    'Liderança de equipes financeiras', 'Desenvolvimento de pessoas', 'Gestão de conflitos', 'Delegação',
    'Comunicação executiva', 'Negociação', 'Gestão de mudanças', 'Construção de credibilidade']),
  (12, 'dados-bi-e-ia-em-financas', 'Dados, BI e Inteligência Artificial em Finanças', array[
    'Cultura orientada a dados', 'Indicadores e dashboards', 'Power BI e ferramentas analíticas', 'Automação financeira',
    'Inteligência artificial aplicada às finanças', 'Análise preditiva', 'Governança de dados',
    'Uso estratégico de IA na gestão']),
  (13, 'comunicacao-com-ceo-e-conselho', 'Comunicação com CEO e Conselho', array[
    'Comunicação financeira executiva', 'Apresentação de resultados', 'Narrativa financeira', 'Relatórios gerenciais',
    'Apresentação de riscos e oportunidades', 'Argumentação baseada em dados', 'Recomendação de decisões',
    'Comunicação de cenários']),
  (14, 'projeto-integrador-executivo', 'Projeto Integrador Executivo', array[
    'Diagnóstico financeiro', 'Análise das demonstrações', 'Planejamento financeiro', 'Projeção de resultados',
    'Gestão de caixa', 'Análise de rentabilidade', 'Identificação de riscos', 'Recomendações estratégicas',
    'Apresentação executiva para a diretoria'])
),
ins as (
  insert into public.courses (slug, title, curriculum_topics)
  select slug, title, topics from c
  returning id, slug
)
insert into public.track_courses (track_id, course_id, position)
select t.id, ins.id, c.pos
from ins
join c on c.slug = ins.slug
cross join (select id from public.tracks where slug = 'formacao-executiva') t;
