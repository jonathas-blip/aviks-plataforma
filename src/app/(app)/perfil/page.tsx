import { redirect } from "next/navigation";

/** Endereço antigo: os dados do usuário agora ficam em Configurações. */
export default function PerfilPage() {
  redirect("/configuracoes");
}
