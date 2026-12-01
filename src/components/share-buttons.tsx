"use client";

import { useState } from "react";
import { Camera, FileDown, Loader2 } from "lucide-react";

/**
 * Compartilhar o estudo: imagem pronta para o Instagram, nos Stories (9:16) ou no feed (4:5), sem nada cortado
 * (no celular abre a folha de compartilhar com a imagem; no computador baixa o PNG), e o estudo em PDF
 * (impressão do navegador → "Salvar como PDF", folha A4 limpa, bom para o WhatsApp).
 */
export function ShareButtons({ imageUrl, fileName, title }: { imageUrl: string; fileName: string; title: string }) {
  const [busy, setBusy] = useState<"story" | "post" | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  async function shareImage(formato: "story" | "post") {
    setBusy(formato);
    setMsg(null);
    try {
      const res = await fetch(`${imageUrl}?formato=${formato}`);
      if (!res.ok) throw new Error();
      const blob = await res.blob();
      const file = new File([blob], `${fileName}-${formato}.png`, { type: "image/png" });
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title });
      } else {
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = file.name;
        a.click();
        URL.revokeObjectURL(a.href);
        setMsg("Imagem baixada. Agora é só postar no Instagram.");
      }
    } catch (e) {
      if ((e as Error)?.name !== "AbortError") setMsg("Não foi possível gerar a imagem agora. Tente de novo.");
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="my-8 rounded-2xl border border-line bg-surface p-4 print:hidden">
      <p className="text-sm font-semibold text-navy-800">Gostou? Compartilhe</p>
      <div className="mt-3 grid grid-cols-2 gap-2">
        {(
          [
            ["story", "Stories"],
            ["post", "Post no feed"],
          ] as const
        ).map(([f, label]) => (
          <button
            key={f}
            type="button"
            onClick={() => shareImage(f)}
            disabled={!!busy}
            className="flex min-h-12 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#833ab4] via-[#e1306c] to-[#f77737] px-3 text-sm font-bold text-white shadow disabled:opacity-70"
          >
            {busy === f ? <Loader2 className="size-5 shrink-0 animate-spin" aria-hidden /> : <Camera className="size-5 shrink-0" aria-hidden />}
            {label}
          </button>
        ))}
        <button
          type="button"
          onClick={() => window.print()}
          className="col-span-2 flex min-h-12 items-center justify-center gap-2 rounded-xl border border-line bg-white px-4 text-sm font-bold text-navy-800 hover:bg-mist"
        >
          <FileDown className="size-5" aria-hidden /> Baixar em PDF (WhatsApp)
        </button>
      </div>
      <p className="mt-2 text-xs text-ink-soft">No PDF, escolha &quot;Salvar como PDF&quot; e envie o arquivo pelo WhatsApp.</p>
      {msg && (
        <p role="status" className="mt-2 text-xs text-navy-800">
          {msg}
        </p>
      )}
    </div>
  );
}
