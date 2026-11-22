import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { PageHeader } from "@/components/ui";
import { AdminNav } from "../admin-nav";
import { InviteCard } from "./invite-card";

export const metadata: Metadata = { title: "Convidar" };

export default async function ConvidarPage() {
  await requireAdmin();
  return (
    <>
      <PageHeader eyebrow="Só você vê" title="Convidar pessoas" description="Mande o convite pelo WhatsApp, pelo menu do celular ou copie o texto." />
      <AdminNav active="/admin/convidar" />
      <div className="max-w-2xl">
        <InviteCard />
      </div>
    </>
  );
}
