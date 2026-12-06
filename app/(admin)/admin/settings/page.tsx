import { headers } from "next/headers";
import AdminShell from "@/components/admin/AdminShell";
import SettingsForm from "@/components/admin/SettingsForm";
import { getSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const [s, h] = await Promise.all([getSettings(), headers()]);
  return (
    <AdminShell
      title="Site settings"
      subtitle="Facts shown across the public site — registration, impact numbers, contact, bank details, social links and key documents. Change once here; it updates everywhere."
    >
      <SettingsForm initial={s} canEdit={h.get("x-user-role") === "ADMIN"} />
    </AdminShell>
  );
}
