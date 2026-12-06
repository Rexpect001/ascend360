"use client";

import { useRef, useState } from "react";
import { Upload, FileText, X } from "lucide-react";

/** Upload a PDF to storage via /api/upload, or paste a URL. */
export default function FileUpload({ value, onChange, folder = "documents" }: { value: string; onChange: (url: string) => void; folder?: string }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function upload(file: File) {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contentType: file.type, size: file.size, folder }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || "Upload failed");
      const put = await fetch(json.uploadUrl, { method: "PUT", headers: { "Content-Type": file.type }, body: file });
      if (!put.ok) throw new Error("Upload to storage failed");
      onChange(json.publicUrl);
    } catch (e) {
      setError((e as Error).message + " — you can paste a link (e.g. Google Drive share link) instead.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-2">
      {value ? (
        <div className="flex items-center gap-2 rounded border border-[#ddd] bg-white px-3 py-2 text-sm">
          <FileText size={16} className="text-[#173C8C]" />
          <a href={value} target="_blank" rel="noopener noreferrer" className="truncate text-[#173C8C] underline flex-1">{value}</a>
          <button type="button" onClick={() => onChange("")} aria-label="Remove file" className="p-1 hover:text-red-600"><X size={14} /></button>
        </div>
      ) : (
        <button type="button" onClick={() => inputRef.current?.click()} disabled={busy} className="flex w-full items-center justify-center gap-2 rounded border-2 border-dashed border-[#ccc] bg-white px-3 py-4 text-sm text-[#555] hover:border-[#173C8C]">
          <Upload size={16} /> {busy ? "Uploading…" : "Upload PDF (max 20 MB)"}
        </button>
      )}
      <input ref={inputRef} type="file" accept="application/pdf" className="hidden" onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
      <input type="url" value={value} onChange={(e) => onChange(e.target.value)} placeholder="…or paste a link https://" className="w-full rounded border border-[#ddd] px-3 py-2 text-sm" />
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}
