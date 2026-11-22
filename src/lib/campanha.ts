import { DEFAULT_LOOK, itemBySlug, kitBySlug, type AvatarLook } from "@/lib/gamificacao/catalogo";

/**
 * Campanha do Vicks do momento (troca a cada 1–2 meses: mude só este objeto).
 * Usada no banner da rotina de hoje e no Vicks da tela de entrada (`mascotKit`).
 */
export const CAMPAIGN = {
  slug: "natal-2026",
  until: "2027-01-06",
  eyebrow: "Campanha de Natal 🎄",
  title: "O Papai Noel decidiu se juntar ao mundo Vicks!",
  text: "E não veio sozinho: a Mamãe Noel e a Rena também querem um Vicks pra chamar de seu. Resgate as roupinhas personalizadas na loja antes que o trenó vá embora!",
  kits: ["kit-papai-noel", "kit-mamae-noel", "kit-rena"],
  mascotKit: "kit-duende",
  mascotTitle: "Vicks de elfinho de Natal acenando",
  cta: "Ver o Lote de Natal",
  href: "/loja?aba=conjuntos",
};

/** Um visual vestido com todas as peças do kit. */
export function withKit(look: AvatarLook, slug: string): AvatarLook {
  const kit = kitBySlug(slug);
  return { ...look, equipped: { ...look.equipped, ...Object.fromEntries((kit?.itens ?? []).map((s) => [itemBySlug(s)?.slot, s])) } };
}

/** Vicks da tela de entrada: o padrão vestido com o kit da campanha, sem fundo. */
export const mascotLook = (): AvatarLook => {
  const look = withKit(DEFAULT_LOOK, CAMPAIGN.mascotKit);
  return { ...look, equipped: { ...look.equipped, fundo: undefined } };
};
