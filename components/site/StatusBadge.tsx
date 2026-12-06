export default function StatusBadge({ status }: { status: "active" | "launching" }) {
  return status === "active" ? (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-success/10 px-2.5 py-1 text-xs font-bold text-success">
      <span className="h-2 w-2 rounded-full bg-success" aria-hidden="true" /> Active
    </span>
  ) : (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-sun-100 px-2.5 py-1 text-xs font-bold text-sun-700">
      <span className="h-2 w-2 rounded-full bg-sun-500" aria-hidden="true" /> Launching — seeking partners
    </span>
  );
}
