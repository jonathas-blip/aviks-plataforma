// Gera os ícones PNG do aplicativo a partir dos SVGs em public/icons.
// Uso: node scripts/gerar-icones.mjs   (rodar de novo sempre que o desenho mudar)
import sharp from "sharp";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const icons = join(root, "public", "icons");
const svg = readFileSync(join(icons, "icon.svg"));
const maskable = readFileSync(join(icons, "icon-maskable.svg"));

const render = (source, size, file) =>
  sharp(source, { density: Math.ceil((72 * size) / 512) * 2 })
    .resize(size, size)
    .png({ compressionLevel: 9 })
    .toFile(file);

await Promise.all([
  render(svg, 192, join(icons, "icon-192.png")),
  render(svg, 512, join(icons, "icon-512.png")),
  render(maskable, 512, join(icons, "icon-maskable-512.png")),
  // iPhone usa ícone quadrado sem transparência e aplica o próprio arredondamento.
  render(maskable, 180, join(root, "src", "app", "apple-icon.png")),
  render(svg, 32, join(root, "src", "app", "icon.png")),
]);
console.log("Ícones gerados.");
