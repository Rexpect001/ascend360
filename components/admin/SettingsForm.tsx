"use client";

import { useState } from "react";
import { Save, CheckCircle2 } from "lucide-react";
import { SETTINGS_SCHEMA, SETTINGS_DEFAULTS, type Settings } from "@/lib/site";

export default function SettingsForm({ initial, canEdit }: { initial: Settings; canEdit: boolean }) {
  const [values, setValues] = useState<Record<string, string>>(
    Object.fromEntries(Object.entries(initial).map(([k, v]) => [k, v ?? ""]))
  );
  const [state, setState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [error, setError] = useState("");

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setState("saving");
    setError("");
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || "Could not save");
      setState("saved");
      setTimeout(() => setState("idle"), 3000);
    } catch (err) {
      setError((err as Error).message);
      setState("error");
    }
  }

  return (
    <form onSubmit={save} className="max-w-3xl space-y-6">
      {!canEdit && (
        <p className="rounded border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
          Only admins can change these settings. You can view them.
        </p>
      )}
      {SETTINGS_SCHEMA.map((group) => (
        <fieldset key={group.group} className="rounded-lg border border-[#E4DDD0] bg-white p-6" disabled={!canEdit}>
          <legend className="px-2 font-bold text-[#173C8C]">{group.group}</legend>
          <div className="space-y-4">
            {group.fields.map((f) => {
              const def = SETTINGS_DEFAULTS[f.key];
              const missing = !values[f.key] && !def;
              return (
                <div key={f.key}>
                  <label htmlFor={`s-${f.key}`} className="mb-1 flex items-center gap-2 text-sm font-semibold text-[#333]">
                    {f.label}
                    {missing && <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-800">Needed</span>}
                  </label>
                  <input
                    id={`s-${f.key}`}
                    type={f.type === "number" ? "number" : f.type === "email" ? "email" : f.type === "url" ? "url" : "text"}
                    value={values[f.key] ?? ""}
                    placeholder={def ? `Default: ${def}` : ""}
                    onChange={(e) => setValues((v) => ({ ...v, [f.key]: e.target.value }))}
                    className="w-full rounded border border-[#ddd] px-3 py-2 text-sm disabled:bg-[#f7f7f7]"
                  />
                  {f.help && <p className="mt-1 text-xs text-[#5B6273]">{f.help}</p>}
                </div>
              );
            })}
          </div>
        </fieldset>
      ))}
      {canEdit && (
        <div className="sticky bottom-4 flex items-center gap-4 rounded-lg border border-[#E4DDD0] bg-white p-4 shadow-lg">
          <button type="submit" className="btn-primary text-sm" disabled={state === "saving"}>
            <Save size={16} /> {state === "saving" ? "Saving…" : "Save settings"}
          </button>
          {state === "saved" && <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-green-700"><CheckCircle2 size={16} /> Saved — live on the site now.</span>}
          {state === "error" && <span role="alert" className="text-sm text-red-700">{error}</span>}
        </div>
      )}
    </form>
  );
}
