import { AlertTriangle } from "lucide-react";

/**
 * Marks content the foundation must supply. Never replace with invented data.
 * Hidden in production when NEXT_PUBLIC_SHOW_PLACEHOLDERS="false".
 */
export const SHOW_PLACEHOLDERS = process.env.NEXT_PUBLIC_SHOW_PLACEHOLDERS !== "false";

export default function Placeholder({
  children,
  className = "",
  inline = false,
}: {
  children: React.ReactNode;
  className?: string;
  inline?: boolean;
}) {
  if (!SHOW_PLACEHOLDERS) return null;
  if (inline) {
    return (
      <span className={`needs-content inline-block !py-0.5 !px-2 ${className}`} data-needs-content="">
        {children}
      </span>
    );
  }
  return (
    <div className={`needs-content flex gap-2 items-start ${className}`} role="note" data-needs-content="">
      <AlertTriangle size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
      <div>
        <strong className="font-semibold">Content needed: </strong>
        {children}
      </div>
    </div>
  );
}
