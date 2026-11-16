// Testes do banco Aviks Formação: aplica as migrations num PostgreSQL embutido (PGlite),
// executa as consultas com o papel da aplicação (educacao_app, sujeito à RLS) e valida
// permissões e regras de negócio.
// Uso: npm run test:db
import { PGlite } from "@electric-sql/pglite";
import { readFileSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const migrationsDir = join(root, "db", "migrations");
const db = new PGlite();

let passed = 0;
let failed = 0;
function ok(name) { passed++; console.log(`  ✓ ${name}`); }
function bad(name, detail) { failed++; console.log(`  ✗ ${name}\n      ${detail}`); }

async function expectOk(name, fn) {
  try { await fn(); ok(name); } catch (e) { bad(name, e.message); }
}
async function expectError(name, fn, pattern) {
  try { await fn(); bad(name, "esperava erro, mas a operação foi aceita"); }
  catch (e) {
    if (pattern && !pattern.test(e.message)) bad(name, `erro inesperado: ${e.message}`);
    else ok(name);
  }
}
async function expectEq(name, fn, expected) {
  try {
    const got = await fn();
    if (JSON.stringify(got) === JSON.stringify(expected)) ok(name);
    else bad(name, `esperado ${JSON.stringify(expected)}, obtido ${JSON.stringify(got)}`);
  } catch (e) { bad(name, e.message); }
}

// Executa SQL como um usuário autenticado (RLS ativa).
async function as(userId, sql, params = []) {
  await db.exec(`reset role;`);
  await db.query(`select set_config('app.user_id', $1, false)`, [userId]);
  await db.exec(`set role educacao_app;`);
  try { return await db.query(sql, params); }
  finally { await db.exec(`reset role;`); }
}
const su = (sql, params = []) => db.query(sql, params);

// --- Papel da aplicação (no servidor é criado pela infraestrutura) -------------
await db.exec(`create role educacao_app nologin nosuperuser nobypassrls;`);

console.log("\nMigrations");
const files = readdirSync(migrationsDir).filter((f) => f.endsWith(".sql")).sort();
for (const f of files) {
  await expectOk(f, () => db.exec(readFileSync(join(migrationsDir, f), "utf8")));
}
if (failed) { console.log(`\nMigrations falharam — testes interrompidos.\n`); process.exit(1); }

// --- Usuários -------------------------------------------------------------------
const ADMIN = "11111111-1111-1111-1111-111111111111";
const ALUNO = "22222222-2222-2222-2222-222222222222";
const OUTRO = "33333333-3333-3333-3333-333333333333";
await su(`insert into auth.users (id, email, password_hash, raw_user_meta_data) values
  ($1, 'admin@teste.local', 'x', '{"full_name":"Admin Teste"}'),
  ($2, 'aluno@teste.local', 'x', '{"full_name":"Aluno Teste"}'),
  ($3, 'outro@teste.local', 'x', '{}')`, [ADMIN, ALUNO, OUTRO]);
await su(`select public.grant_role_by_email('admin@teste.local', 'admin')`);

console.log("\nUsuários e papéis");
await expectEq("novo usuário recebe perfil e papel aluno", async () =>
  (await su(`select p.full_name, array_agg(r.role_id order by r.role_id) roles from profiles p
             join user_roles r on r.user_id = p.id where p.id = $1 group by p.full_name`, [ALUNO])).rows[0],
  { full_name: "Aluno Teste", roles: ["aluno"] });
await expectError("aluno não consegue se promover a admin", () =>
  as(ALUNO, `insert into user_roles (user_id, role_id) values ($1, 'admin')`, [ALUNO]));
await expectError("aluno não executa grant_role_by_email", () =>
  as(ALUNO, `select public.grant_role_by_email('aluno@teste.local', 'admin')`));
await expectEq("sem usuário na sessão, nenhum perfil é visível", async () => {
  await db.exec(`reset role;`);
  await db.query(`select set_config('app.user_id', '', false)`);
  await db.exec(`set role educacao_app;`);
  try { return (await db.query(`select count(*)::int n from profiles`)).rows[0].n; } finally { await db.exec(`reset role;`); }
}, 0);
await expectError("e-mail com maiúsculas é recusado (normalização obrigatória)", () =>
  su(`insert into auth.users (email, password_hash) values ('Fulano@Teste.local', 'x')`));
await expectEq("aluno não lê perfil de outro aluno", async () =>
  (await as(ALUNO, `select count(*)::int n from profiles where id = $1`, [OUTRO])).rows[0].n, 0);
await expectEq("admin lê todos os perfis", async () =>
  (await as(ADMIN, `select count(*)::int n from profiles`)).rows[0].n, 3);

console.log("\nMatriz curricular");
await expectEq("trilha com 14 cursos em ordem", async () =>
  (await su(`select count(*)::int n, min(position) mi, max(position) ma from track_courses`)).rows[0],
  { n: 14, mi: 1, ma: 14 });
await expectEq("aluno não vê cursos em rascunho", async () =>
  (await as(ALUNO, `select count(*)::int n from courses`)).rows[0].n, 0);
await expectEq("trilha sem curso publicado fica invisível ao aluno", async () =>
  (await as(ALUNO, `select count(*)::int n from tracks`)).rows[0].n, 0);
await expectEq("admin vê os 14 cursos em rascunho", async () =>
  (await as(ADMIN, `select count(*)::int n from courses where status = 'rascunho'`)).rows[0].n, 14);
await expectError("aluno não cria curso", () =>
  as(ALUNO, `insert into courses (slug, title) values ('x', 'X')`));

console.log("\nFluxo editorial da formação");
const courseId = (await su(`select id from courses where slug = 'capital-de-giro-e-gestao-de-caixa'`)).rows[0].id;
await expectError("não publica curso direto do rascunho", () =>
  as(ADMIN, `update courses set status = 'publicado' where id = $1`, [courseId]), /Transição/);
await expectOk("rascunho → revisão → aprovado → publicado", async () => {
  for (const s of ["em_revisao", "aprovado", "publicado"])
    await as(ADMIN, `update courses set status = $2 where id = $1`, [courseId, s]);
});
await expectEq("aprovação registra quem aprovou", async () =>
  (await su(`select approved_by from courses where id = $1`, [courseId])).rows[0].approved_by, ADMIN);

const moduleId = (await as(ADMIN, `insert into modules (course_id, position, title) values ($1, 1, 'Fundamentos do capital de giro') returning id`, [courseId])).rows[0].id;
for (const s of ["em_revisao", "aprovado", "publicado"])
  await as(ADMIN, `update modules set status = $2 where id = $1`, [moduleId, s]);

const lessonId = (await as(ADMIN, `insert into lessons (module_id, position, title, theory_md, theory_minutes, practice_minutes, review_minutes)
  values ($1, 1, 'Aula de teste', 'Conteúdo teórico de teste', 12, 6, 3) returning id`, [moduleId])).rows[0].id;
const resId = (await as(ADMIN, `insert into lesson_resources (title, original_url, duration_seconds)
  values ('Vídeo de teste', 'https://www.youtube.com/watch?v=TESTE', 4500) returning id`)).rows[0].id;

console.log("\nRegras de vídeo e tempo");
await expectError("trecho acima de 30 min é recusado", () =>
  as(ADMIN, `insert into lesson_video_segments (lesson_id, resource_id, position, part_number, part_title, start_seconds, end_seconds)
             values ($1, $2, 1, 1, 'Parte longa', 0, 1801)`, [lessonId, resId]), /segments_max_30_minutes/);
await expectError("trecho além do fim do vídeo é recusado", () =>
  as(ADMIN, `insert into lesson_video_segments (lesson_id, resource_id, position, part_number, part_title, start_seconds, end_seconds)
             values ($1, $2, 1, 1, 'Fora', 4000, 4600)`, [lessonId, resId]), /após o fim/);
await expectOk("trecho de 25 min aceito", () =>
  as(ADMIN, `insert into lesson_video_segments (lesson_id, resource_id, position, part_number, part_title, start_seconds, end_seconds)
             values ($1, $2, 1, 1, 'Parte 1', 0, 1500)`, [lessonId, resId]));
await expectEq("tempo total da aula = 25 + 12 + 6 + 3", async () =>
  (await su(`select public.lesson_total_minutes($1) t`, [lessonId])).rows[0].t, 46);
await as(ADMIN, `update lessons set status = 'em_revisao' where id = $1`, [lessonId]);
await as(ADMIN, `update lessons set status = 'aprovado' where id = $1`, [lessonId]);
await expectError("aula com 46 min não publica", () =>
  as(ADMIN, `update lessons set status = 'publicado' where id = $1`, [lessonId]), /limite é 45/);
await as(ADMIN, `update lessons set practice_minutes = 5 where id = $1`, [lessonId]);
await expectError("aula com vídeo pendente de curadoria não publica", () =>
  as(ADMIN, `update lessons set status = 'publicado' where id = $1`, [lessonId]), /curadoria pendente/);
await expectError("vídeo não fica 'verificado' sem metadados e nota", () =>
  as(ADMIN, `update lesson_resources set verification_status = 'verificado' where id = $1`, [resId]), /verified_requirements/);
await as(ADMIN, `update lesson_resources set verification_status = 'verificado', verified_at = now(), author = 'Autor',
  institution_or_channel = 'Canal', language = 'pt-BR', score_credibility = 90, score_accuracy = 90, score_depth = 85,
  score_business = 85, score_clarity = 80, score_currency = 80 where id = $1`, [resId]);
await expectEq("nota ponderada calculada (rubrica 25/25/20/15/10/5)", async () =>
  Number((await su(`select quality_score q from lesson_resources where id = $1`, [resId])).rows[0].q), 86.75);
await as(ADMIN, `update lesson_video_segments set validation_status = 'verificado' where lesson_id = $1`, [lessonId]);
await expectOk("aula com 45 min e curadoria validada publica", () =>
  as(ADMIN, `update lessons set status = 'publicado' where id = $1`, [lessonId]));
await expectError("novo trecho que estoura 45 min numa aula publicada é recusado", () =>
  as(ADMIN, `insert into lesson_video_segments (lesson_id, resource_id, position, part_number, part_title, start_seconds, end_seconds, validation_status)
             values ($1, $2, 2, 2, 'Parte 2', 1500, 1800, 'verificado')`, [lessonId, resId]), /limite é 45/);
await expectError("vídeo em aula publicada não volta a pendente", () =>
  as(ADMIN, `update lesson_resources set verification_status = 'pendente' where id = $1`, [resId]), /aula publicada/);

console.log("\nVisibilidade e progresso do aluno");
await expectEq("aluno vê o curso publicado", async () =>
  (await as(ALUNO, `select count(*)::int n from courses`)).rows[0].n, 1);
await expectEq("trilha em rascunho aparece quando tem curso publicado", async () =>
  (await as(ALUNO, `select count(*)::int n from tracks`)).rows[0].n, 1);
await expectEq("aluno vê só o vínculo do curso publicado na trilha", async () =>
  (await as(ALUNO, `select count(*)::int n from track_courses`)).rows[0].n, 1);
await expectEq("aluno vê aula, trecho e vídeo publicados", async () => {
  const r = await as(ALUNO, `select (select count(*) from lessons)::int l, (select count(*) from lesson_video_segments)::int s,
                                    (select count(*) from lesson_resources)::int r`);
  return r.rows[0];
}, { l: 1, s: 1, r: 1 });
await expectOk("aluno se matricula no curso publicado", () =>
  as(ALUNO, `insert into enrollments (user_id, course_id) values ($1, $2)`, [ALUNO, courseId]));
await expectOk("aluno registra o próprio progresso", () =>
  as(ALUNO, `insert into lesson_progress (user_id, lesson_id, last_position_seconds) values ($1, $2, 300)`, [ALUNO, lessonId]));
await expectError("aluno não grava progresso em nome de outro", () =>
  as(ALUNO, `insert into lesson_progress (user_id, lesson_id) values ($1, $2)`, [OUTRO, lessonId]));
await expectEq("outro aluno não vê progresso alheio", async () =>
  (await as(OUTRO, `select count(*)::int n from lesson_progress`)).rows[0].n, 0);
await expectOk("aluno conclui a aula", () =>
  as(ALUNO, `update lesson_progress set status = 'concluida', completed_at = now() where user_id = $1 and lesson_id = $2`, [ALUNO, lessonId]));
await expectEq("admin consulta progresso dos alunos", async () =>
  (await as(ADMIN, `select count(*)::int n from lesson_progress where status = 'concluida'`)).rows[0].n, 1);
const draftCourse = (await su(`select id from courses where status = 'rascunho' limit 1`)).rows[0].id;
await expectError("aluno não se matricula em curso em rascunho", () =>
  as(ALUNO, `insert into enrollments (user_id, course_id) values ($1, $2)`, [ALUNO, draftCourse]));

console.log("\nAviks News — fluxo editorial");
const topic = (await su(`select id from news_topics where slug = 'historia'`)).rows[0].id;
const ed = (await as(ADMIN, `insert into news_editions (title, topic_id, publication_date) values ('Edição de teste', $1, current_date) returning id`, [topic])).rows[0].id;
await expectEq("aluno não vê rascunho", async () =>
  (await as(ALUNO, `select count(*)::int n from news_editions`)).rows[0].n, 0);
await expectError("edição não nasce publicada", () =>
  as(ADMIN, `insert into news_editions (title, editorial_status) values ('X', 'publicado')`));
await as(ADMIN, `update news_editions set editorial_status = 'em_revisao' where id = $1`, [ed]);
await expectError("não aprova sem número da edição", () =>
  as(ADMIN, `update news_editions set editorial_status = 'aprovado' where id = $1`, [ed]), /número da edição/);
await as(ADMIN, `update news_editions set edition_number = 69 where id = $1`, [ed]);
await expectError("não aprova sem as 7 seções", () =>
  as(ADMIN, `update news_editions set editorial_status = 'aprovado' where id = $1`, [ed]), /7 seções/);
const words = (n) => Array.from({ length: n }, () => "palavra").join(" ");
await as(ADMIN, `update news_editions set introduction_md = $2, deep_dive_md = $3, personality_name = 'Pessoa',
  personality_md = $4, curiosities_md = $4, summary_md = $4, life_lesson_md = $4, next_step_md = $4 where id = $1`,
  [ed, words(150), words(1050), words(100)]);
await expectEq("tempo de leitura calculado (1700 palavras ≈ 9 min)", async () =>
  (await su(`select word_count, reading_time_minutes from news_editions where id = $1`, [ed])).rows[0],
  { word_count: 1700, reading_time_minutes: 9 });
await expectError("não aprova sem fontes", () =>
  as(ADMIN, `update news_editions set editorial_status = 'aprovado' where id = $1`, [ed]), /fonte/);
await as(ADMIN, `insert into news_sources (edition_id, source_title, organization_or_author, source_type, accessed_at)
  values ($1, 'Fonte', 'Instituição', 'universidade', current_date)`, [ed]);
await expectError("não aprova sem capa com crédito e licença", () =>
  as(ADMIN, `update news_editions set editorial_status = 'aprovado' where id = $1`, [ed]), /capa/);
await as(ADMIN, `insert into news_images (edition_id, role, external_url, alt_text, credit, license)
  values ($1, 'capa', 'https://exemplo.org/capa.jpg', 'Descrição', 'Crédito', 'Domínio público')`, [ed]);
await expectOk("aprova edição completa", () =>
  as(ADMIN, `update news_editions set editorial_status = 'aprovado' where id = $1`, [ed]));
await expectError("não agenda sem data/hora", () =>
  as(ADMIN, `update news_editions set editorial_status = 'agendado' where id = $1`, [ed]), /data\/hora/);
await as(ADMIN, `update news_editions set editorial_status = 'agendado', publish_at = now() + interval '1 day' where id = $1`, [ed]);
await expectEq("agendada para o futuro fica invisível ao aluno", async () =>
  (await as(ALUNO, `select count(*)::int n from news_editions`)).rows[0].n, 0);
await su(`update news_editions set publish_at = now() - interval '1 minute' where id = $1`, [ed]);
await expectEq("agendada com data vencida aparece ao aluno (sem job)", async () =>
  (await as(ALUNO, `select count(*)::int n from news_editions`)).rows[0].n, 1);
await expectEq("aluno vê fontes e capa da edição visível", async () =>
  (await as(ALUNO, `select (select count(*) from news_sources)::int s, (select count(*) from news_images)::int i`)).rows[0], { s: 1, i: 1 });
await expectOk("aluno registra progresso de leitura", () =>
  as(ALUNO, `insert into news_reading_progress (user_id, edition_id, progress_percent) values ($1, $2, 40)`, [ALUNO, ed]));
await expectError("aluno não acessa o calendário editorial", async () => {
  const r = await as(ALUNO, `insert into news_editorial_calendar (planned_date) values (current_date)`);
  return r;
});

console.log("\nNumeração contínua");
const ed2 = (await as(ADMIN, `insert into news_editions (title, topic_id, publication_date, edition_number, introduction_md, deep_dive_md,
  personality_name, personality_md, curiosities_md, summary_md, life_lesson_md, next_step_md)
  values ('Edição 2', $1, current_date, 75, 'a', 'b', 'c', 'd', 'e', 'f', 'g', 'h') returning id`, [topic])).rows[0].id;
await as(ADMIN, `insert into news_sources (edition_id, source_title, organization_or_author, source_type, accessed_at) values ($1, 'F', 'I', 'museu', current_date)`, [ed2]);
await as(ADMIN, `insert into news_images (edition_id, role, external_url, alt_text, credit, license) values ($1, 'capa', 'https://exemplo.org/c.jpg', 'x', 'c', 'l')`, [ed2]);
await as(ADMIN, `update news_editions set editorial_status = 'em_revisao' where id = $1`, [ed2]);
await as(ADMIN, `update news_editions set editorial_status = 'aprovado' where id = $1`, [ed2]);
await expectError("lacuna na numeração (69 → 75) exige justificativa", () =>
  as(ADMIN, `update news_editions set editorial_status = 'publicado' where id = $1`, [ed2]), /deveria ser nº 70/);
await expectOk("com número 70 publica normalmente", () =>
  as(ADMIN, `update news_editions set edition_number = 70, editorial_status = 'publicado' where id = $1`, [ed2]));
await expectError("número de edição repetido é recusado", () =>
  as(ADMIN, `insert into news_editions (title, edition_number) values ('Dup', 70)`));

console.log("\nAvaliações (estrutura P1)");
const asmt = (await as(ADMIN, `insert into assessments (lesson_id, title) values ($1, 'Teste') returning id`, [lessonId])).rows[0].id;
await su(`insert into questions (assessment_id, position, prompt) values ($1, 1, 'Q?')`, [asmt]);
await expectError("aluno não lê o gabarito (is_correct)", () =>
  as(ALUNO, `select is_correct from question_options`), /permission denied/);
await expectError("aluno não grava a própria nota", () =>
  as(ALUNO, `insert into assessment_attempts (assessment_id, user_id, score) values ($1, $2, 100)`, [asmt, ALUNO]));

console.log("\nAvaliações: correção no servidor e gabarito");
const q1 = (await su(`select id from questions where assessment_id = $1 and position = 1`, [asmt])).rows[0].id;
await su(`update questions set explanation = 'Porque sim.' where id = $1`, [q1]);
const q2 = (await su(`insert into questions (assessment_id, position, prompt, explanation) values ($1, 2, 'Q2?', 'C2') returning id`, [asmt])).rows[0].id;
const opt = async (q, p, ok) => (await su(`insert into question_options (question_id, position, text, is_correct) values ($1, $2, 'x', $3) returning id`, [q, p, ok])).rows[0].id;
const q1ok = await opt(q1, 1, true); await opt(q1, 2, false);
const q2bad = await opt(q2, 1, false); await opt(q2, 2, true);
await expectError("avaliação em rascunho não aceita envio", () =>
  as(ALUNO, `select * from submit_assessment($1, $2)`, [asmt, { [q1]: q1ok }]), /indisponível/);
for (const s of ["em_revisao", "aprovado", "publicado"]) await as(ADMIN, `update assessments set status = $1 where id = $2`, [s, asmt]);
await expectError("aluno não lê o comentário antes de enviar", () =>
  as(ALUNO, `select explanation from questions`), /permission denied/);
await expectEq("aluno sem tentativa não recebe o gabarito", async () =>
  (await as(ALUNO, `select * from assessment_key($1)`, [asmt])).rows.length, 0);
await expectEq("correção no servidor: 1 de 2 = 50, reprovado (mínimo 70)", async () => {
  const r = (await as(ALUNO, `select score, passed, correct, total from submit_assessment($1, $2)`, [asmt, { [q1]: q1ok, [q2]: q2bad, intrusa: "x" }])).rows[0];
  return [r.score, r.passed, r.correct, r.total];
}, [50, false, 1, 2]);
await expectEq("tentativa gravada só com respostas da avaliação", async () =>
  Object.keys((await as(ALUNO, `select answers from assessment_attempts where user_id = $1`, [ALUNO])).rows[0].answers).length, 2);
await expectEq("depois do envio o aluno recebe o gabarito comentado", async () =>
  (await as(ALUNO, `select * from assessment_key($1)`, [asmt])).rows.map((r) => r.explanation), ["Porque sim.", "C2"]);
await expectEq("outro aluno continua sem gabarito", async () =>
  (await as(OUTRO, `select * from assessment_key($1)`, [asmt])).rows.length, 0);
await expectEq("equipe vê o gabarito sem enviar", async () =>
  (await as(ADMIN, `select * from assessment_key($1)`, [asmt])).rows.length, 2);

console.log("\nEstrelas, moedas e loja");
// Dia 1: 4 seções (ouro, 10) · dia 2: 3 (prata, 6) · dia 3: 2 (bronze, 3) · dia 4: 1 (azul, 1) = 20 moedas.
for (const [dia, feitas] of [[1, 4], [2, 3], [3, 2], [4, 1]]) {
  for (const [k, area] of ["financeiro", "news", "espiritualidade", "idiomas"].entries()) {
    await su(`insert into study_assignments (user_id, area, study_date, completed_at) values ($1, $2, date '2026-01-01' + $3::int, $4)`,
      [ALUNO, area, dia, k < feitas ? new Date() : null]);
  }
}
await expectEq("saldo soma ouro + prata + bronze + azul = 20", async () =>
  (await as(ALUNO, `select earned, spent, balance from star_balance()`)).rows[0], { earned: 20, spent: 0, balance: 20 });
await expectOk("aluno compra item (registra o preço pago)", () =>
  as(ALUNO, `insert into avatar_purchases (user_id, item_slug, price) values ($1, 'gorro-noel', 15)`, [ALUNO]));
await expectEq("compra desconta do saldo", async () => (await as(ALUNO, `select balance from star_balance()`)).rows[0].balance, 5);
await expectEq("outro aluno não vê as compras", async () => (await as(OUTRO, `select * from avatar_purchases`)).rows.length, 0);
await expectEq("outro aluno tem saldo próprio (zero)", async () => (await as(OUTRO, `select balance from star_balance()`)).rows[0].balance, 0);
await expectEq("aluno não apaga a compra para recuperar moedas", async () => {
  await as(ALUNO, `delete from avatar_purchases where user_id = $1`, [ALUNO]);
  return (await as(ALUNO, `select balance from star_balance()`)).rows[0].balance;
}, 5);
await expectError("aluno não registra compra em nome de outro", () =>
  as(ALUNO, `insert into avatar_purchases (user_id, item_slug, price) values ($1, 'tiara-rena', 12)`, [OUTRO]));
await expectOk("aluno salva o próprio avatar", () =>
  as(ALUNO, `insert into avatars (user_id, base, hair, color, hair_color, equipped) values ($1, 'mulher', 'chanel', 'rosa', 'ruivo', '{"cabeca":"gorro-noel"}')`, [ALUNO]));
await expectEq("outro aluno não vê o avatar alheio", async () => (await as(OUTRO, `select * from avatars`)).rows.length, 0);

console.log(`\n${passed} passaram, ${failed} falharam\n`);
process.exit(failed ? 1 : 0);
