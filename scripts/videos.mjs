// Curadoria audiovisual: consulta o YouTube para confirmar título, canal, duração, data e capítulos.
// Nada é digitado à mão: os metadados gravados nas aulas saem desta verificação.
//
//   node scripts/videos.mjs search "termos"      lista vídeos (id · duração · canal · título)
//   node scripts/videos.mjs info <id> [<id>...]   metadados verificados + capítulos da descrição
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

export async function videoInfo(id) {
  const html = await (await fetch(`https://www.youtube.com/watch?v=${id}&hl=pt`, { headers: UA })).text();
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
