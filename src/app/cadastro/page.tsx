import { redirect } from "next/navigation";

/** Link de convite: abre a tela de acesso já na aba Criar conta. */
export default function CadastroPage() {
  redirect("/login?modo=cadastro");
}
