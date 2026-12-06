import { notFound } from "next/navigation";
import AdminShell from "@/components/admin/AdminShell";
import ResourceManager from "@/components/admin/ResourceManager";
import { ADMIN_RESOURCES } from "@/lib/admin-resources";

export const dynamic = "force-dynamic";

export default async function AdminContentPage({ params }: { params: Promise<{ resource: string }> }) {
  const { resource } = await params;
  const r = ADMIN_RESOURCES[resource];
  if (!r) notFound();
  return (
    <AdminShell title={r.title}>
      <ResourceManager resource={resource} />
    </AdminShell>
  );
}
