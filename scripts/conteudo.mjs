// Carrega os conteúdos editoriais da pasta content/ no banco (idempotente).
//
//   content/espiritualidade/*.md   Caderno de Formação Bíblica  → study_contents (area espiritualidade)
//   content/idiomas/*.md           Aviks Idiomas (inglês)       → study_contents (area idiomas)
//   content/frances/*.md           Aviks Français (20000+)      → study_contents (area idiomas)
//   content/news/*.md              Aviks News                   → news_editions (+ fontes e capa)
//   content/avaliacoes/*.md        avaliações finais de módulo   → assessments (+ questões)
//   content/imagens.json           catálogo de imagens (URL, crédito, licença, fonte)
//
// Formato: cabeçalho "---" com chave: valor, corpo em Markdown editorial (ver src/components/editorial.tsx).
// Imagens: ![alt](img:chave) ou ![alt](img:chave "legenda própria").
// Blocos JSON: ```json pratica``` (idiomas) e ```json fontes``` (news).
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

function parseFile(path) {
  const raw = readFileSync(path, "utf8").replace(/\r\n/g, "\n");
  const m = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!m) throw new Error(`${path}: cabeçalho "---" ausente`);
  const meta = {};
  for (const line of m[1].split("\n")) {
    const kv = line.match(/^([a-z_]+):\s*(.*)$/);
    if (kv) meta[kv[1]] = kv[2].trim();
  }
  let body = m[2];
  const blocks = {};
  body = body.replace(/```json (\w+)\n([\s\S]*?)\n```\n?/g, (_, name, json) => {
    try {
      blocks[name] = JSON.parse(json);
    } catch (e) {
      throw new Error(`${path}: bloco json ${name} inválido (${e.message})`);
    }
    return "";
  });
  return { meta, body: body.trim(), blocks };
}

function makeImageResolver(root) {
  const file = join(root, "content", "imagens.json");
  const catalog = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : {};
  const get = (key, where) => {
    const img = catalog[key];
    if (!img) throw new Error(`${where}: imagem "${key}" não está em content/imagens.json`);
    return img;
  };
  const resolve = (md, where) =>
    md.replace(/!\[([^\]]*)\]\(img:([\w-]+)(?:\s+"([^"]*)")?\)/g, (_, alt, key, caption) => {
      const img = get(key, where);
      const title = [caption ?? img.caption ?? "", img.credit ?? "", img.license ?? "", img.source ?? ""].join("||").replace(/"/g, "'");
      return `![${alt || img.alt || ""}](${img.url} "${title}")`;
    });
  return { get, resolve };
}

// ---------------------------------------------------------------------------
// Inglês: partes fixas geradas automaticamente (economiza texto repetido nas aulas).
// Se a aula NÃO tiver o bloco ":::destaque", ele é criado conforme `tipo` (aula | revisao | desafio | prova).
// Se uma aula do tipo "aula" NÃO tiver "## Revisão espaçada", a seção é montada com o campo `lembrete`
// das aulas D-1, D-3, D-7, D-14 e D-30 do mesmo nível.
// ---------------------------------------------------------------------------
const INTRO = {
  aula: (min) => `:::destaque Como estudar esta aula (${min} minutos)
1. **Escuta primeiro** — ouça o diálogo logo abaixo: primeiro sem ler, depois lendo, depois repetindo junto (*shadowing*).
2. **Foco da aula** — leia a explicação com calma.
3. **Blocos prontos e pronúncia** — leia cada frase em voz alta, três vezes.
4. **Prática** — exercícios no fim da página.
5. **Missão de conversa** — converse com a IA usando o roteiro pronto.
:::`,
  revisao: (min) => `:::destaque Como estudar esta revisão (${min} minutos)
1. **Escuta primeiro** — o diálogo logo abaixo junta tudo o que você aprendeu na semana.
2. **Revisão rápida** — as frases-chave de cada aula.
3. **Autoavaliação** — o que já está fácil e o que precisa de mais treino.
4. **Prática** — mini-teste no fim da página.
5. **Missão de conversa** — a conversa de revisão com a IA.
:::`,
  desafio: (min, lingua = "inglês") => `:::destaque Como fazer o desafio (${min} minutos)
1. **Escuta longa** — ouça o áudio logo abaixo três vezes: sem texto, com texto e repetindo junto.
2. **Leitura** — leia em ${lingua} e tente entender antes de traduzir.
3. **Desafio de fala** — grave você falando, sem ler.
4. **Prática** — exercícios no fim da página.
5. **Missão de conversa** — com a IA.
:::`,
  prova: (min) => `:::destaque Como fazer a prova (${min} minutos)
1. **Escuta** — ouça o áudio logo abaixo uma vez, sem texto, e depois mais uma vez.
2. **Leitura e uso da língua** — responda às questões no fim da página sem consultar as aulas.
3. **Escrita e fala** — faça as tarefas com a IA, que avalia com a rubrica e dá uma nota de 0 a 100.
4. **Aprovação** — 70 pontos ou mais. Abaixo disso, revise as aulas indicadas e refaça.
:::`,
};
const AGO = (d) => (d === 1 ? "ontem" : `há ${d} dias`);

function englishBoilerplate(meta, body, seq, lembretes, lingua) {
  let out = body;
  const tipo = meta.tipo ?? "aula";
  const min = Number(meta.leitura) || 25;
  const hasIntro = out.includes(":::destaque");
  if (tipo === "aula" && !out.includes("## Revisão espaçada")) {
    const level = Math.floor(seq / 1000);
    const lines = [30, 14, 7, 3, 1]
      .map((d) => [d, seq - d])
      .filter(([, s]) => Math.floor(s / 1000) === level && s % 1000 > 0 && lembretes.get(s))
      .map(([d, s]) => `- Aula ${s % 1000} (${AGO(d)}): ${lembretes.get(s)}`);
    if (lines.length) out = `## Revisão espaçada\n\n${lines.join("\n")}\n\n${out}`;
  }
  if (!hasIntro && INTRO[tipo]) out = `${INTRO[tipo](min, lingua)}\n\n${out}`;
  return out;
}

const words = (s) => (s.trim() ? s.trim().split(/\s+/).length : 0);
const plainWords = (md) => words(md.replace(/!\[[^\]]*\]\([^)]*\)/g, "").replace(/[#>*_:\-]/g, " "));

async function syncStudy(sql, root, area, images, folder = area) {
  const dir = join(root, "content", folder);
  const lingua = folder === "frances" ? "francês" : "inglês";
  if (!existsSync(dir)) return 0;
  let n = 0;
  const files = readdirSync(dir).filter((x) => x.endsWith(".md")).sort();
  // Inglês: frase de lembrete de cada aula (para montar a revisão espaçada das seguintes).
  const lembretes = new Map();
  if (area === "idiomas")
    for (const f of files) {
      const { meta } = parseFile(join(dir, f));
      if (meta.lembrete) lembretes.set(Number(meta.sequencia), meta.lembrete);
    }
  for (const f of files) {
    const where = `${folder}/${f}`;
    const { meta, body: rawBody, blocks } = parseFile(join(dir, f));
    const seq = Number(meta.sequencia);
    if (!seq || !meta.slug || !meta.titulo) throw new Error(`${where}: sequencia, slug e titulo são obrigatórios`);
    if (folder === "frances" && (seq < 20000 || seq >= 30000)) throw new Error(`${where}: aulas de francês usam sequência 20000 + nível × 1000 + aula`);
    if (folder === "idiomas" && seq >= 10000) throw new Error(`${where}: sequência de francês fica em content/frances`);
    const body = area === "idiomas" ? englishBoilerplate(meta, rawBody, seq, lembretes, lingua) : rawBody;
    const md = images.resolve(body, where);
    const minutes = Number(meta.leitura) || Math.max(1, Math.round(plainWords(md) / 200));
    const extra = { ...(blocks.pratica ? { practice: blocks.pratica } : {}), ...(meta.capa ? { cover: images.get(meta.capa.replace(/^img:/, ""), where) } : {}) };
    // Capítulo completo (Bíblia Livre, CC BY 4.0) para ler antes do estudo: "capitulo: PRO 16".
    if (meta.capitulo) {
      const bible = JSON.parse(readFileSync(join(root, "content", "biblia", "blivre.json"), "utf8"));
      const verses = bible.chapters[meta.capitulo];
      if (!verses) throw new Error(`${where}: capítulo ${meta.capitulo} não encontrado em content/biblia/blivre.json`);
      extra.chapter = { ref: meta.rotulo ?? meta.capitulo, translation: bible.translation, credit: bible.credit, source: bible.source, verses };
    }
    await sql`
      insert into public.study_contents (area, sequence, slug, kicker, title, subtitle, body_md, reading_minutes, extra, published)
      values (${area}, ${seq}, ${meta.slug}, ${meta.rotulo ?? null}, ${meta.titulo}, ${meta.subtitulo ?? null}, ${md}, ${minutes}, ${sql.json(extra)}, true)
      on conflict (area, sequence) do update set
        slug = excluded.slug, kicker = excluded.kicker, title = excluded.title, subtitle = excluded.subtitle,
        body_md = excluded.body_md, reading_minutes = excluded.reading_minutes, extra = excluded.extra, published = true`;
    n++;
  }
  return n;
}

const NEWS_SECTIONS = {
  "Abertura": "introduction_md",
  "Deep Dive": "deep_dive_md",
  "Personalidade do Dia": "personality_md",
  "Curiosidades & Reflexões": "curiosities_md",
  "Resumo para Fixação": "summary_md",
  "Professor de Vida": "life_lesson_md",
  "Próxima Etapa": "next_step_md",
};

async function syncNews(sql, root, images) {
  const dir = join(root, "content", "news");
  if (!existsSync(dir)) return 0;
  let n = 0;
  for (const f of readdirSync(dir).filter((x) => x.endsWith(".md")).sort()) {
    const where = `news/${f}`;
    const { meta, body, blocks } = parseFile(join(dir, f));
    const number = Number(meta.numero);
    if (!number || !meta.data || !meta.area || !meta.titulo || !meta.capa) throw new Error(`${where}: numero, data, area, titulo e capa são obrigatórios`);
    if (meta.frase && meta.frase.length > 200) throw new Error(`${where}: frase de compartilhar com mais de 200 caracteres`);

    const cols = Object.fromEntries(Object.values(NEWS_SECTIONS).map((c) => [c, null]));
    const parts = body.split(/^# (.+)$/m);
    for (let i = 1; i < parts.length; i += 2) {
      const col = NEWS_SECTIONS[parts[i].trim()];
      if (!col) throw new Error(`${where}: seção desconhecida "# ${parts[i]}"`);
      cols[col] = images.resolve(parts[i + 1].trim(), where);
    }
    for (const [name, col] of Object.entries(NEWS_SECTIONS)) if (!cols[col]) throw new Error(`${where}: seção "# ${name}" ausente`);
    const sources = blocks.fontes ?? [];
    if (!sources.length) throw new Error(`${where}: bloco json fontes ausente`);
    const cover = images.get(meta.capa.replace(/^img:/, ""), where);
    const publishAt = `${meta.data}T00:00:00-03:00`;

    await sql.begin(async (tx) => {
      const [topic] = await tx`select id from public.news_topics where slug = ${meta.area}`;
      if (!topic) throw new Error(`${where}: área "${meta.area}" não existe`);
      const fields = {
        topic_id: topic.id,
        publication_date: meta.data,
        publish_at: publishAt,
        title: meta.titulo,
        subtitle: meta.subtitulo ?? null,
        central_question: meta.pergunta ?? null,
        personality_name: meta.personalidade ?? null,
        // Frase da imagem de compartilhar (Stories/Post): motivacional e com contexto, até 200 caracteres.
        share_quote: meta.frase ?? null,
        edition_type: meta.tipo ?? "principal",
        ...cols,
      };
      let [ed] = await tx`select id, editorial_status from public.news_editions where edition_number = ${number}`;
      if (ed) {
        await tx`update public.news_editions set ${tx(fields)} where id = ${ed.id}`;
      } else {
        [ed] = await tx`insert into public.news_editions ${tx({ ...fields, edition_number: number, editorial_status: "rascunho" })} returning id, editorial_status`;
      }
      await tx`delete from public.news_sources where edition_id = ${ed.id}`;
      for (const [i, s] of sources.entries()) {
        await tx`insert into public.news_sources (edition_id, position, source_title, organization_or_author, url, source_type, accessed_at, notes)
          values (${ed.id}, ${i + 1}, ${s.titulo}, ${s.autor}, ${s.url ?? null}, ${s.tipo}, ${s.acesso}, ${s.obs ?? null})`;
      }
      await tx`delete from public.news_images where edition_id = ${ed.id}`;
      await tx`insert into public.news_images (edition_id, role, section, position, external_url, alt_text, caption, credit, license, source_url)
        values (${ed.id}, 'capa', 'abertura', 1, ${cover.url}, ${cover.alt}, ${cover.caption ?? null}, ${cover.credit}, ${cover.license}, ${cover.source ?? null})`;
      // Conteúdo aprovado pelo responsável editorial: segue o fluxo até "agendado" (aparece na data).
      const flow = { rascunho: ["em_revisao", "aprovado", "agendado"], em_revisao: ["aprovado", "agendado"], aprovado: ["agendado"] };
      for (const status of flow[ed.editorial_status] ?? []) {
        await tx`update public.news_editions set editorial_status = ${status} where id = ${ed.id}`;
      }
    });
    n++;
  }
  return n;
}

// ---------------------------------------------------------------------------
// Formação Executiva: content/formacao/MM-AA.md (MM = curso/módulo, AA = aula)
// Seções: # Teoria, # Aplicação prática, # Estudo de caso, # Síntese executiva, # Referências
// Vídeos: ```json videos``` (metadados conferidos com scripts/videos.mjs)
// ---------------------------------------------------------------------------
const LESSON_SECTIONS = {
  "Teoria": "theory_md",
  "Aplicação prática": "practice_md",
  "Estudo de caso": "case_study_md",
  "Síntese executiva": "executive_summary_md",
  "Referências": "references_md",
};
const READING_WPM = 170;
const readMin = (md) => (md ? Math.max(1, Math.round(plainWords(md) / READING_WPM)) : 0);

async function promote(tx, table, id, current) {
  const flow = { rascunho: ["em_revisao", "aprovado", "publicado"], em_revisao: ["aprovado", "publicado"], aprovado: ["publicado"] };
  for (const status of flow[current] ?? []) await tx`update ${tx(table)} set status = ${status} where id = ${id}`;
}

// Mesmo formato vale para os outros cursos da seção Cursos: content/cursos/<slug>/MM-AA.md, trilha <slug>
// (o nº do módulo vem do nome do arquivo; `curso:` no frontmatter é o slug).
async function syncFormacao(sql, root, images, { folder = "formacao", track = "formacao-executiva" } = {}) {
  const dir = join(root, "content", ...folder.split("/"));
  if (!existsSync(dir)) return 0;
  let n = 0;
  for (const f of readdirSync(dir).filter((x) => x.endsWith(".md")).sort()) {
    const where = `${folder}/${f}`;
    const { meta, body, blocks } = parseFile(join(dir, f));
    const coursePos = Number(meta.curso) || Number(f.slice(0, 2));
    const lessonPos = Number(meta.aula);
    if (!coursePos || !lessonPos || !meta.titulo || !meta.modulo) throw new Error(`${where}: curso, modulo, aula e titulo são obrigatórios`);

    const cols = Object.fromEntries(Object.values(LESSON_SECTIONS).map((c) => [c, null]));
    const parts = body.split(/^# (.+)$/m);
    for (let i = 1; i < parts.length; i += 2) {
      const col = LESSON_SECTIONS[parts[i].trim()];
      if (!col) throw new Error(`${where}: seção desconhecida "# ${parts[i]}"`);
      cols[col] = images.resolve(parts[i + 1].trim(), where);
    }
    // Impulso é vídeo + cartão curto (aprendizado, ideias-chave, ação do dia): sem caso nem síntese.
    const required = folder === "impulso" ? ["Teoria", "Aplicação prática", "Referências"] : ["Teoria", "Aplicação prática", "Estudo de caso", "Síntese executiva", "Referências"];
    for (const name of required)
      if (!cols[LESSON_SECTIONS[name]]) throw new Error(`${where}: seção "# ${name}" ausente`);

    const videos = blocks.videos ?? [];
    const theoryMinutes = readMin(cols.theory_md);
    const practiceMinutes = Number(meta.minutos_aplicacao || readMin(cols.practice_md)) + readMin(cols.case_study_md) + 2;
    const reviewMinutes = Number(meta.minutos_sintese || readMin(cols.executive_summary_md));
    const videoMinutes = videos.flatMap((v) => v.trechos).reduce((s, t) => s + Math.ceil((t.fim - t.inicio) / 60), 0);
    const total = theoryMinutes + practiceMinutes + reviewMinutes + videoMinutes;
    if (total > 45) throw new Error(`${where}: a aula soma ${total} min (teoria ${theoryMinutes}, vídeo ${videoMinutes}, prática ${practiceMinutes}, síntese ${reviewMinutes}). Limite 45: divida a aula.`);

    await sql.begin(async (tx) => {
      const [course] = await tx`
        select c.id, c.status from public.courses c
        join public.track_courses tc on tc.course_id = c.id
        join public.tracks t on t.id = tc.track_id and t.slug = ${track}
        where tc.position = ${coursePos}`;
      if (!course) throw new Error(`${where}: curso ${coursePos} não existe`);

      let [mod] = await tx`select id, status from public.modules where course_id = ${course.id} and position = 1`;
      if (!mod) [mod] = await tx`insert into public.modules (course_id, position, title, objective) values (${course.id}, 1, ${meta.modulo}, ${meta.objetivo_modulo ?? null}) returning id, status`;
      else await tx`update public.modules set title = ${meta.modulo}, objective = coalesce(${meta.objetivo_modulo ?? null}, objective) where id = ${mod.id}`;

      const fields = {
        title: meta.titulo,
        code: `${String(coursePos).padStart(2, "0")}.${lessonPos}`,
        objectives: (meta.objetivos ?? "").split("|").map((s) => s.trim()).filter(Boolean),
        competencies: (meta.competencias ?? "").split("|").map((s) => s.trim()).filter(Boolean),
        prerequisites: meta.prerequisitos ?? null,
        complexity: meta.complexidade ?? null,
        ...cols,
        cover: meta.capa ? tx.json(images.get(meta.capa.replace(/^img:/, ""), where)) : null,
        theory_minutes: theoryMinutes,
        practice_minutes: practiceMinutes,
        review_minutes: reviewMinutes,
      };
      let [lesson] = await tx`select id, status from public.lessons where module_id = ${mod.id} and position = ${lessonPos}`;
      if (lesson?.status === "publicado") {
        await tx`update public.lessons set status = 'aprovado' where id = ${lesson.id}`;
        lesson.status = "aprovado";
      }
      if (lesson) await tx`update public.lessons set ${tx(fields)} where id = ${lesson.id}`;
      else [lesson] = await tx`insert into public.lessons ${tx({ ...fields, module_id: mod.id, position: lessonPos, status: "rascunho" })} returning id, status`;

      await tx`delete from public.lesson_video_segments where lesson_id = ${lesson.id}`;
      let position = 1;
      for (const v of videos) {
        const url = `https://www.youtube.com/watch?v=${v.id}`;
        const [s1, s2, s3, s4, s5, s6] = v.notas;
        const resource = {
          title: v.titulo, author: v.autor, institution_or_channel: v.canal, original_url: url, provider: "youtube", external_id: v.id,
          duration_seconds: v.duracao, language: v.idioma, needs_subtitles: v.idioma !== "pt", published_on: v.publicado ?? null,
          pedagogical_objective: v.objetivo, selection_reason: v.justificativa,
          score_credibility: s1, score_accuracy: s2, score_depth: s3, score_business: s4, score_clarity: s5, score_currency: s6,
          verification_status: "verificado", verification_notes: v.verificacao ?? null, verified_at: v.verificado_em,
        };
        const [res] = await tx`
          insert into public.lesson_resources ${tx(resource)}
          on conflict (original_url) do update set
            title = excluded.title, author = excluded.author, institution_or_channel = excluded.institution_or_channel,
            duration_seconds = excluded.duration_seconds, language = excluded.language, needs_subtitles = excluded.needs_subtitles,
            published_on = excluded.published_on, pedagogical_objective = excluded.pedagogical_objective, selection_reason = excluded.selection_reason,
            score_credibility = excluded.score_credibility, score_accuracy = excluded.score_accuracy, score_depth = excluded.score_depth,
            score_business = excluded.score_business, score_clarity = excluded.score_clarity, score_currency = excluded.score_currency,
            verification_notes = excluded.verification_notes, verified_at = excluded.verified_at
          returning id, quality_score`;
        if (Number(res.quality_score) < 80) throw new Error(`${where}: vídeo ${v.id} com nota ${res.quality_score} (< 80)`);
        for (const [k, t] of v.trechos.entries()) {
          await tx`insert into public.lesson_video_segments
            (lesson_id, resource_id, position, part_number, part_title, start_seconds, end_seconds, learning_objective, selection_reason, validation_status, validated_at)
            values (${lesson.id}, ${res.id}, ${position++}, ${k + 1}, ${t.titulo}, ${t.inicio}, ${t.fim}, ${t.objetivo ?? v.objetivo}, ${v.justificativa}, 'verificado', ${v.verificado_em})`;
        }
      }

      await promote(tx, "lessons", lesson.id, lesson.status);
      await promote(tx, "modules", mod.id, mod.status);
      await promote(tx, "courses", course.id, course.status);
    });
    n++;
  }
  return n;
}

// ---------------------------------------------------------------------------
// Avaliações finais de módulo: content/avaliacoes/MM.md (MM = curso da trilha)
// Corpo = revisão + instruções; questões em ```json questoes```:
//   [{ "enunciado": md, "alternativas": [..], "correta": índice (0), "comentario": md }]
// Questões e alternativas são atualizadas pela posição (ids estáveis: tentativas antigas continuam válidas).
// ---------------------------------------------------------------------------
async function syncAvaliacoes(sql, root, images) {
  const dir = join(root, "content", "avaliacoes");
  if (!existsSync(dir)) return 0;
  let n = 0;
  for (const f of readdirSync(dir).filter((x) => x.endsWith(".md")).sort()) {
    const where = `avaliacoes/${f}`;
    const { meta, body, blocks } = parseFile(join(dir, f));
    const coursePos = Number(meta.curso);
    const questions = blocks.questoes ?? [];
    if (!coursePos || !meta.titulo) throw new Error(`${where}: curso e titulo são obrigatórios`);
    if (!questions.length) throw new Error(`${where}: bloco json questoes ausente`);
    for (const [i, q] of questions.entries()) {
      const label = `${where}: questão ${i + 1}`;
      if (!q.enunciado || !q.comentario) throw new Error(`${label} sem enunciado ou comentário`);
      if (!Array.isArray(q.alternativas) || q.alternativas.length < 2) throw new Error(`${label} precisa de 2 ou mais alternativas`);
      if (!Number.isInteger(q.correta) || !q.alternativas[q.correta]) throw new Error(`${label}: "correta" fora das alternativas`);
      // Destaque visual numa alternativa entrega a resposta.
      if (q.alternativas.some((t) => /\*\*|\*[^*]+\*/.test(t))) throw new Error(`${label}: alternativas não podem ter negrito ou itálico`);
    }
    const passing = Number(meta.nota_minima || 70);

    await sql.begin(async (tx) => {
      const [mod] = await tx`
        select m.id from public.modules m
        join public.track_courses tc on tc.course_id = m.course_id
        join public.tracks t on t.id = tc.track_id and t.slug = 'formacao-executiva'
        where tc.position = ${coursePos} and m.position = 1`;
      if (!mod) throw new Error(`${where}: o módulo do curso ${coursePos} ainda não existe (sincronize as aulas antes)`);

      const fields = { title: meta.titulo, instructions: images.resolve(body, where) || null, passing_score: passing };
      let [a] = await tx`select id, status from public.assessments where module_id = ${mod.id}`;
      if (a) await tx`update public.assessments set ${tx(fields)} where id = ${a.id}`;
      else [a] = await tx`insert into public.assessments ${tx({ ...fields, module_id: mod.id, status: "rascunho" })} returning id, status`;

      for (const [i, q] of questions.entries()) {
        const [question] = await tx`
          insert into public.questions (assessment_id, position, prompt, explanation)
          values (${a.id}, ${i + 1}, ${images.resolve(q.enunciado, where)}, ${images.resolve(q.comentario, where)})
          on conflict (assessment_id, position) do update set prompt = excluded.prompt, explanation = excluded.explanation
          returning id`;
        for (const [k, text] of q.alternativas.entries()) {
          await tx`
            insert into public.question_options (question_id, position, text, is_correct)
            values (${question.id}, ${k + 1}, ${text}, ${k === q.correta})
            on conflict (question_id, position) do update set text = excluded.text, is_correct = excluded.is_correct`;
        }
        await tx`delete from public.question_options where question_id = ${question.id} and position > ${q.alternativas.length}`;
      }
      await tx`delete from public.questions where assessment_id = ${a.id} and position > ${questions.length}`;
      await promote(tx, "assessments", a.id, a.status);
    });
    n++;
  }
  return n;
}

export async function syncContent(sql, root) {
  const images = makeImageResolver(root);
  const bible = await syncStudy(sql, root, "espiritualidade", images);
  const lang = await syncStudy(sql, root, "idiomas", images);
  const frances = await syncStudy(sql, root, "idiomas", images, "frances");
  const news = await syncNews(sql, root, images);
  const lessons = await syncFormacao(sql, root, images);
  const vendas = await syncFormacao(sql, root, images, { folder: "cursos/vendas-estetica", track: "vendas-estetica" });
  const claude = await syncFormacao(sql, root, images, { folder: "cursos/claude", track: "claude" });
  const impulso = await syncFormacao(sql, root, images, { folder: "impulso", track: "impulso" });
  const comunicacao = await syncFormacao(sql, root, images, { folder: "cursos/comunicacao-oratoria", track: "comunicacao-oratoria" });
  const lideranca = await syncFormacao(sql, root, images, { folder: "cursos/lideranca-gestao", track: "lideranca-gestao" });
  const financas = await syncFormacao(sql, root, images, { folder: "cursos/financas-pessoais", track: "financas-pessoais" });
  const exams = await syncAvaliacoes(sql, root, images);
  console.log(
    `Conteúdo sincronizado: ${lessons} aula(s) da Formação Executiva, ${vendas} aula(s) de Vendas para Estética, ${claude} aula(s) do curso Claude, ${impulso} aula(s) de Vídeos de Impulso, ${comunicacao} aula(s) de Comunicação e oratória, ${lideranca} aula(s) de Liderança e gestão, ${financas} aula(s) de Finanças pessoais, ${exams} avaliação(ões), ${bible} estudo(s) bíblico(s), ${lang} aula(s) de inglês, ${frances} aula(s) de francês, ${news} edição(ões) do News.`,
  );
}
