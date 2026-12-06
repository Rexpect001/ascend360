import { headers } from "next/headers";
import AdminSidebar from "@/components/layout/AdminSidebar";

export default async function AdminShell({
  title,
  subtitle,
  actions,
  children,
}: {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}) {
  const h = await headers();
  return (
    <div className="flex min-h-screen">
      <AdminSidebar userRole={h.get("x-user-role") || "EDITOR"} userName={h.get("x-user-name") || "Admin"} userEmail={h.get("x-user-email") || ""} />
      <div className="flex-1 min-w-0 bg-[#F7F5F0]">
        <header className="bg-white border-b border-[#E4DDD0] px-6 md:px-8 py-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="!text-xl !font-sans font-bold text-[#173C8C]">{title}</h1>
            {subtitle && <p className="text-sm text-[#5B6273] max-w-3xl">{subtitle}</p>}
          </div>
          {actions}
        </header>
        <main className="p-6 md:p-8">{children}</main>
      </div>
    </div>
  );
}
