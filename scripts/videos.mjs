// Curadoria audiovisual: consulta o YouTube para confirmar título, canal, duração, data e capítulos.
// Nada é digitado à mão: os metadados gravados nas aulas saem desta verificação.
//
//   node scripts/videos.mjs search "termos"      lista vídeos (id · duração · canal · título)
//   node scripts/videos.mjs info <id> [<id>...]   metadados verificados + capítulos da descrição
//
// Fonte: primeiro a YouTube Data API v3 (oficial; funciona também na nuvem, onde a página do YouTube é bloqueada
// para servidores). A chave vem de YOUTUBE_API_KEY ou é posta pelo proxy da nuvem no cabeçalho X-Goog-Api-Key.
// Sem chave (a API recusa com 400/403), cai na leitura da página do YouTube, como antes.
// Na nuvem, rode com NODE_USE_ENV_PROXY=1 para o Node passar pelo proxy.
const UA = { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)", "Accept-Language": "pt-BR,pt;q=0.9,en;q=0.8" };

function extractJson(html, marker) {
  const i = html.indexOf(marker);
  if (i < 0) return null;
  let depth = 0;
  const start = html.indexOf("{", i);
  for (let j = start; j < html.length; j++) {
    if (html[j] === "{") depth++;
    else if (html[j] === "}" && --depth === 0) return JSON.parse(html.slice(start, j + 1));
  }
  return null;
}

const fmt = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

const API = "https://www.googleapis.com/youtube/v3";
let apiOff = false;

/** Chamada à Data API; devolve null quando não há chave (aí o script usa a página do YouTube). */
async function api(path, params) {
  if (apiOff) return null;
  const q = new URLSearchParams(params);
  if (process.env.YOUTUBE_API_KEY) q.set("key", process.env.YOUTUBE_API_KEY);
  try {
    const r = await fetch(`${API}/${path}?${q}`);
    if (r.status === 400 || r.status === 401 || r.status === 403) {
      apiOff = true;
      return null;
    }
    if (!r.ok) throw new Error(`YouTube API ${r.status}`);
    return r.json();
  } catch (e) {
    if (String(e.message).startsWith("YouTube API")) throw e;
    apiOff = true;
    return null;
  }
}

/** PT1H2M3S → segundos. */
const isoSecs = (iso) => {
  const m = /P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/.exec(iso ?? "") ?? [];
  return ((+m[1] || 0) * 24 + (+m[2] || 0)) * 3600 + (+m[3] || 0) * 60 + (+m[4] || 0);
};

const parseChapters = (desc) =>
  [...desc.matchAll(/^\s*\(?((?:\d{1,2}:)?\d{1,2}:\d{2})\)?\s*[-–—:]?\s*(.+)$/gm)].map((m) => {
    const secs = m[1].split(":").map(Number).reduce((a, b) => a * 60 + b, 0);
    return { start: secs, title: m[2].trim() };
  });

async function apiInfo(ids) {
  const data = await api("videos", { part: "snippet,contentDetails,status", id: ids.join(","), hl: "pt" });
  if (!data) return null;
  const byId = new Map(data.items.map((v) => [v.id, v]));
  return ids.map((id) => {
    const v = byId.get(id);
    if (!v) return { id, ok: false, status: "não encontrado" };
    if (v.status?.privacyStatus === "private" || v.status?.embeddable === false) return { id, ok: false, status: v.status?.embeddable === false ? "incorporação bloqueada" : "privado" };
    const desc = v.snippet.description ?? "";
    return {
      id,
      ok: true,
      url: `https://www.youtube.com/watch?v=${id}`,
      title: v.snippet.title,
      channel: v.snippet.channelTitle,
      channelId: v.snippet.channelId,
      seconds: isoSecs(v.contentDetails.duration),
      published: v.snippet.publishedAt?.slice(0, 10) ?? null,
      language: v.snippet.defaultAudioLanguage ?? v.snippet.defaultLanguage ?? null,
      captions: v.contentDetails.caption === "true" ? ["sim"] : [],
      chapters: parseChapters(desc),
      description: desc.slice(0, 600),
    };
  });
}

export async function videoInfo(id) {
  const viaApi = await apiInfo([id]);
  if (viaApi) return viaApi[0];
  let html;
  try {
    html = await (await fetch(`https://www.youtube.com/watch?v=${id}&hl=pt`, { headers: UA })).text();
  } catch (e) {
    return { id, ok: false, status: `sem acesso ao YouTube (${e.cause?.code ?? e.message})` };
  }
  const player = extractJson(html, "ytInitialPlayerResponse");
  const d = player?.videoDetails;
  if (!d || player?.playabilityStatus?.status !== "OK") return { id, ok: false, status: player?.playabilityStatus?.status ?? "desconhecido" };
  const micro = player.microformat?.playerMicroformatRenderer ?? {};
  const desc = d.shortDescription ?? "";
  const chapters = [...desc.matchAll(/^\s*\(?((?:\d{1,2}:)?\d{1,2}:\d{2})\)?\s*[-–—:]?\s*(.+)$/gm)].map((m) => {
    const parts = m[1].split(":").map(Number);
    const secs = parts.reduce((a, b) => a * 60 + b, 0);
    return { start: secs, title: m[2].trim() };
  });
  const captions = (player.captions?.playerCaptionsTracklistRenderer?.captionTracks ?? []).map((c) => c.languageCode);
  return {
    id,
    ok: true,
    url: `https://www.youtube.com/watch?v=${id}`,
    title: d.title,
    channel: d.author,
    channelId: d.channelId,
    seconds: Number(d.lengthSeconds),
    published: micro.publishDate?.slice(0, 10) ?? null,
    language: micro.defaultAudioLanguage ?? null,
    captions,
    chapters,
    description: desc.slice(0, 600),
  };
}

async function search(q) {
  const found = await api("search", { part: "snippet", type: "video", maxResults: "15", q, relevanceLanguage: "pt" });
  if (found) {
    const ids = found.items.map((i) => i.id.videoId).filter(Boolean);
    const info = ids.length ? await apiInfo(ids) : [];
    return info.filter((v) => v.ok).map((v) => `${v.id} · ${fmt(v.seconds)} · ${v.channel} · ${v.title}`);
  }
  const html = await (await fetch(`https://www.youtube.com/results?search_query=${encodeURIComponent(q)}&hl=pt`, { headers: UA })).text();
  const data = extractJson(html, "ytInitialData");
  const out = [];
  const walk = (o) => {
    if (!o || typeof o !== "object") return;
    if (o.videoRenderer) {
      const v = o.videoRenderer;
      out.push(`${v.videoId} · ${v.lengthText?.simpleText ?? "?"} · ${v.ownerText?.runs?.[0]?.text ?? "?"} · ${v.title?.runs?.[0]?.text ?? ""}`);
      return;
    }
    for (const k in o) walk(o[k]);
  };
  walk(data);
  return out;
}

const [cmd, ...args] = process.argv.slice(2);
if (cmd === "search") {
  for (const line of (await search(args.join(" "))).slice(0, 15)) console.log(line);
} else if (cmd === "info") {
  for (const id of args) {
    const v = await videoInfo(id);
    if (!v.ok) {
      console.log(`${id}: INDISPONÍVEL (${v.status})`);
      continue;
    }
    console.log(`\n${v.id} · ${fmt(v.seconds)} · ${v.channel} · ${v.published} · áudio ${v.language ?? "?"} · legendas ${v.captions.join(",") || "-"}`);
    console.log(`  ${v.title}`);
    if (v.chapters.length) for (const c of v.chapters) console.log(`  [${fmt(c.start)}] ${c.title}`);
    else console.log(`  ${v.description.replace(/\n+/g, " ").slice(0, 300)}`);
  }
}
