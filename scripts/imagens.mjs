// Cadastra imagens do Wikimedia Commons no catálogo content/imagens.json, com crédito, licença e fonte
// lidos da própria página do arquivo (nada é digitado à mão).
//
//   node scripts/imagens.mjs add <chave> "File:Nome do arquivo.jpg" ["Legenda"]
//   node scripts/imagens.mjs search "termos de busca"
//
// Só aceita licenças de domínio público ou Creative Commons.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const file = join(root, "content", "imagens.json");
const API = "https://commons.wikimedia.org/w/api.php";
const UA = { "User-Agent": "AviksEducacao/0.1 (plataforma educacional privada)" };

const strip = (html) => (html ?? "").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();

async function info(title) {
  const params = new URLSearchParams({
    action: "query", format: "json", titles: title, prop: "imageinfo",
    iiprop: "url|extmetadata|size", iiurlwidth: "1280",
  });
  let data;
  for (let attempt = 0; attempt < 5; attempt++) {
    const res = await fetch(`${API}?${params}`, { headers: UA });
    const text = await res.text();
    if (text.startsWith("{")) {
      data = JSON.parse(text);
      break;
    }
    await new Promise((r) => setTimeout(r, 4000 * (attempt + 1))); // limite de requisições da API
  }
  if (!data) throw new Error("API do Commons indisponível no momento");
  const page = Object.values(data.query.pages)[0];
  const ii = page?.imageinfo?.[0];
  if (!ii) throw new Error(`Arquivo não encontrado: ${title}`);
  const md = ii.extmetadata ?? {};
  const license = strip(md.LicenseShortName?.value);
  if (!/public domain|domínio público|^pd|cc0|cc[ -]by/i.test(license)) throw new Error(`Licença não aceita (${license || "desconhecida"}): ${title}`);
  const artist = strip(md.Artist?.value) || "Autor desconhecido";
  return {
    url: ii.thumburl ?? ii.url,
    width: ii.thumbwidth ?? ii.width,
    height: ii.thumbheight ?? ii.height,
    credit: `${artist.slice(0, 120)} / Wikimedia Commons`,
    license: license.replace(/^Public domain$/i, "Domínio público"),
    source: ii.descriptionurl,
    alt: strip(md.ObjectName?.value) || title.replace(/^File:/, "").replace(/\.\w+$/, ""),
  };
}

const [cmd, ...args] = process.argv.slice(2);
if (cmd === "add") {
  const [key, title, caption] = args;
  const catalog = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : {};
  const entry = { ...(await info(title)), ...(caption ? { caption } : {}) };
  catalog[key] = entry;
  writeFileSync(file, `${JSON.stringify(Object.fromEntries(Object.entries(catalog).sort()), null, 2)}\n`);
  console.log(`${key}: ${entry.license} · ${entry.credit}`);
} else if (cmd === "search") {
  const params = new URLSearchParams({ action: "query", format: "json", list: "search", srnamespace: "6", srlimit: "15", srsearch: args.join(" ") });
  const data = await (await fetch(`${API}?${params}`, { headers: UA })).json();
  for (const r of data.query.search) console.log(r.title);
} else {
  console.log('Uso: add <chave> "File:..." ["Legenda"] | search "termos"');
}
