"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Plus, Pencil, Trash2, Download, X, AlertTriangle } from "lucide-react";
import ImageUpload from "@/components/ui/ImageUpload";
import FileUpload from "./FileUpload";
import { ADMIN_RESOURCES, toLagosInput, type AdminField } from "@/lib/admin-resources";

type Row = Record<string, unknown> & { id: string };

function fmt(f: AdminField, v: unknown, row: Row, resource: string) {
  if (v === null || v === undefined || v === "") return "—";
  if (f.type === "checkbox") return v ? "Yes" : "No";
  if (f.type === "datetime") return new Date(String(v)).toLocaleString("en-NG", { timeZone: "Africa/Lagos", dateStyle: "medium", timeStyle: "short" });
  if (resource === "donations" && f.name === "amount") {
    const cur = String(row.currency || "NGN");
    return new Intl.NumberFormat("en-NG", { style: "currency", currency: cur, maximumFractionDigits: 0 }).format(Number(v) / 100);
  }
  if (f.type === "select") return f.options?.find((o) => o.value === v)?.label ?? String(v);
  return String(v);
}

function csvEscape(v: unknown) {
  let s = v === null || v === undefined ? "" : String(v);
  // Neutralise spreadsheet formulas in user-supplied values (CSV injection).
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export default function ResourceManager({ resource }: { resource: string }) {
  const r = ADMIN_RESOURCES[resource];
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<string | null>(null);
  const [editing, setEditing] = useState<Row | "new" | null>(null);
  const [form, setForm] = useState<Record<string, unknown>>({});
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const listFields = useMemo(() => r.fields.filter((f) => f.list), [r]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/resources/${resource}`);
      const json = await res.json();
      setRows(json.data || []);
      setNotice(json.error || null);
    } finally {
      setLoading(false);
    }
  }, [resource]);

  useEffect(() => {
    load();
  }, [load]);

  function open(row: Row | "new") {
    const init: Record<string, unknown> = {};
    for (const f of r.fields) {
      const v = row === "new" ? f.default : row[f.name];
      init[f.name] = f.type === "datetime" ? toLagosInput(v as string) : f.type === "checkbox" ? !!(v ?? false) : v ?? "";
    }
    setForm(init);
    setError(null);
    setEditing(row);
  }

  async function save() {
    setSaving(true);
    setError(null);
    const body: Record<string, unknown> = {};
    for (const f of r.fields) {
      const v = form[f.name];
      body[f.name] = f.type === "number" ? (v === "" || v === null || v === undefined ? "" : Number(v)) : v;
    }
    try {
      const isNew = editing === "new";
      const res = await fetch(`/api/admin/resources/${resource}${isNew ? "" : `/${(editing as Row).id}`}`, {
        method: isNew ? "POST" : "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || "Could not save");
      setEditing(null);
      load();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSaving(false);
    }
  }

  async function remove(row: Row) {
    const label = String(row.title ?? row.name ?? row.email ?? "this item");
    if (!confirm(`Delete ${label}? This cannot be undone.`)) return;
    const res = await fetch(`/api/admin/resources/${resource}/${row.id}`, { method: "DELETE" });
    if (res.ok) setRows((rs) => rs.filter((x) => x.id !== row.id));
    else alert("Could not delete.");
  }

  function exportCsv() {
    const cols = r.csv ?? r.fields.map((f) => f.name);
    const lines = [cols.join(","), ...rows.map((row) => cols.map((c) => csvEscape(row[c])).join(","))];
    const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `aj-foundation-${resource}-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-[#5B6273] max-w-2xl">{r.description}</p>
        <div className="flex gap-2">
          {rows.length > 0 && (
            <button onClick={exportCsv} className="inline-flex items-center gap-2 rounded-full border border-[#ccc] bg-white px-4 py-2 text-sm font-semibold hover:bg-[#f3f3f3]">
              <Download size={15} /> Export CSV
            </button>
          )}
          {!r.readOnly && (
            <button onClick={() => open("new")} className="btn-primary text-sm !py-2 !px-4">
              <Plus size={16} /> Add {r.singular.toLowerCase()}
            </button>
          )}
        </div>
      </div>

      {notice && (
        <div className="flex gap-2 rounded border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
          <AlertTriangle size={18} className="shrink-0" /> {notice}
        </div>
      )}

      <div className="overflow-x-auto rounded-lg border border-[#E4DDD0] bg-white">
        <table className="w-full text-sm">
          <thead className="bg-[#FCFAF6] text-left text-xs uppercase tracking-wider text-[#5B6273]">
            <tr>
              {listFields.map((f) => <th key={f.name} className="px-4 py-3 font-semibold">{f.label.replace(/ \(.*\)$/, "")}</th>)}
              {!r.readOnly || resource === "subscribers" ? <th className="px-4 py-3 text-right font-semibold">Actions</th> : null}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={listFields.length + 1} className="px-4 py-10 text-center text-[#999]">Loading…</td></tr>
            ) : rows.length === 0 ? (
              <tr><td colSpan={listFields.length + 1} className="px-4 py-10 text-center text-[#999]">Nothing here yet.</td></tr>
            ) : (
              rows.map((row) => (
                <tr key={row.id} className="border-t border-[#f0ece4] hover:bg-[#FCFAF6]">
                  {listFields.map((f) => <td key={f.name} className="px-4 py-3 align-top">{fmt(f, row[f.name], row, resource)}</td>)}
                  {(!r.readOnly || resource === "subscribers") && (
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      {!r.readOnly && (
                        <button onClick={() => open(row)} className="p-1.5 text-[#555] hover:text-[#173C8C]" aria-label="Edit"><Pencil size={15} /></button>
                      )}
                      <button onClick={() => remove(row)} className="p-1.5 text-[#555] hover:text-red-600" aria-label="Delete"><Trash2 size={15} /></button>
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" role="dialog" aria-modal="true" aria-labelledby="rm-title">
          <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-lg bg-white shadow-xl">
            <div className="flex items-center justify-between border-b px-6 py-4">
              <h2 id="rm-title" className="!text-lg !font-sans font-bold text-[#173C8C]">{editing === "new" ? `Add ${r.singular.toLowerCase()}` : `Edit ${r.singular.toLowerCase()}`}</h2>
              <button onClick={() => setEditing(null)} aria-label="Close" className="p-1 hover:bg-[#f3f3f3] rounded"><X size={18} /></button>
            </div>
            <div className="space-y-4 px-6 py-5">
              {r.fields.map((f) => (
                <div key={f.name}>
                  {f.type === "checkbox" ? (
                    <label className="flex items-center gap-2 text-sm font-medium">
                      <input type="checkbox" checked={!!form[f.name]} onChange={(e) => setForm((s) => ({ ...s, [f.name]: e.target.checked }))} className="h-4 w-4" />
                      {f.label}
                    </label>
                  ) : (
                    <>
                      <label htmlFor={`rm-${f.name}`} className="mb-1 block text-sm font-semibold text-[#333]">
                        {f.label} {f.required && <span className="text-red-600">*</span>}
                      </label>
                      {f.type === "textarea" ? (
                        <textarea id={`rm-${f.name}`} rows={4} value={String(form[f.name] ?? "")} onChange={(e) => setForm((s) => ({ ...s, [f.name]: e.target.value }))} className="w-full rounded border border-[#ddd] px-3 py-2 text-sm" />
                      ) : f.type === "select" ? (
                        <select id={`rm-${f.name}`} value={String(form[f.name] ?? "")} onChange={(e) => setForm((s) => ({ ...s, [f.name]: e.target.value }))} className="w-full rounded border border-[#ddd] px-3 py-2 text-sm">
                          <option value="">Choose…</option>
                          {f.options!.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                        </select>
                      ) : f.type === "image" ? (
                        <ImageUpload value={String(form[f.name] ?? "")} onChange={(url) => setForm((s) => ({ ...s, [f.name]: url }))} folder={resource} label={f.label} />
                      ) : f.type === "file" ? (
                        <FileUpload value={String(form[f.name] ?? "")} onChange={(url) => setForm((s) => ({ ...s, [f.name]: url }))} folder={resource} />
                      ) : (
                        <input
                          id={`rm-${f.name}`}
                          type={f.type === "datetime" ? "datetime-local" : f.type === "number" ? "number" : f.type === "url" ? "url" : "text"}
                          value={String(form[f.name] ?? "")}
                          onChange={(e) => setForm((s) => ({ ...s, [f.name]: e.target.value }))}
                          className="w-full rounded border border-[#ddd] px-3 py-2 text-sm"
                        />
                      )}
                    </>
                  )}
                  {f.help && <p className="mt-1 text-xs text-[#5B6273]">{f.help}</p>}
                </div>
              ))}
              {error && <p className="rounded bg-red-50 p-3 text-sm text-red-700" role="alert">{error}</p>}
            </div>
            <div className="flex gap-3 border-t px-6 py-4">
              <button onClick={() => setEditing(null)} className="flex-1 rounded border border-[#ddd] px-4 py-2 text-sm font-medium hover:bg-[#f3f3f3]">Cancel</button>
              <button onClick={save} disabled={saving} className="flex-1 btn-primary text-sm justify-center disabled:opacity-60">{saving ? "Saving…" : "Save"}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
