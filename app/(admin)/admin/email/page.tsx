"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import {
  Mail, Send, Clock, CheckCircle, XCircle, Loader2,
  RefreshCw, Users, Inbox, Bold, Italic, Underline,
  Link, List, Undo, Redo, Code, X, ChevronDown,
} from "lucide-react";
import { toast } from "@/lib/toast";

// ─── Types ────────────────────────────────────────────────────────────────────

type EmailLog = {
  id: string;
  to: string;
  subject: string;
  type: string;
  status: "SENT" | "FAILED";
  error?: string;
  sentAt: string;
};

type Campaign = {
  id: string;
  subject: string;
  audience: string;
  status: string;
  totalCount: number;
  sentCount: number;
  createdAt: string;
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const isValidEmail = (e: string) => EMAIL_RE.test(e.trim());

const TYPE_LABELS: Record<string, string> = {
  contact_notification: "Contact alert",
  auto_reply: "Auto-reply",
  broadcast: "Broadcast",
  other: "Other",
};

const AUDIENCE_OPTIONS = [
  { value: "submissions", label: "Contact submissions", desc: "Everyone who submitted the contact form" },
  { value: "manual", label: "Manual only", desc: "Send only to addresses you enter below" },
  { value: "both", label: "Both", desc: "Submissions + manual addresses" },
];

// ─── ChipInput ────────────────────────────────────────────────────────────────

function ChipInput({ chips, onChange }: { chips: string[]; onChange: (c: string[]) => void }) {
  const [input, setInput] = useState("");

  const add = (raw: string) => {
    const emails = raw.split(/[\n,;]+/).map((e) => e.trim().toLowerCase()).filter(isValidEmail);
    const next = Array.from(new Set([...chips, ...emails]));
    if (next.length > chips.length) onChange(next);
    setInput("");
  };

  return (
    <div className="flex flex-wrap gap-1.5 px-3 py-2 border border-gray-200 rounded-lg min-h-[42px] focus-within:ring-2 focus-within:ring-[#1F4788] bg-white">
      {chips.map((e) => (
        <span key={e} className="inline-flex items-center gap-1 px-2 py-0.5 bg-blue-50 text-blue-700 rounded text-xs font-medium">
          {e}
          <button type="button" onClick={() => onChange(chips.filter((c) => c !== e))}>
            <X className="h-3 w-3" />
          </button>
        </span>
      ))}
      <input
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={(e) => { if (["Enter", ",", "Tab"].includes(e.key)) { e.preventDefault(); if (input) add(input); } }}
        onBlur={() => { if (input) add(input); }}
        placeholder={chips.length === 0 ? "Type email + Enter…" : ""}
        className="flex-1 min-w-[160px] text-sm outline-none bg-transparent"
      />
    </div>
  );
}

// ─── RichTextEditor ───────────────────────────────────────────────────────────

function TB({ onClick, icon, title }: { onClick: () => void; icon: React.ReactNode; title: string }) {
  return (
  <button type="button" onMouseDown={(e) => { e.preventDefault(); onClick(); }} title={title}
    className="p-1.5 rounded hover:bg-gray-100 text-gray-600 transition-colors">
    {icon}
  </button>
);
}

function RichTextEditor({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const editorRef = useRef<HTMLDivElement>(null);
  const initialized = useRef(false);
  const [sourceMode, setSourceMode] = useState(false);

  useEffect(() => {
    if (editorRef.current && !initialized.current) {
      editorRef.current.innerHTML = value;
      initialized.current = true;
    }
  }, []); // eslint-disable-line

  useEffect(() => {
    if (editorRef.current && value === "" && initialized.current) editorRef.current.innerHTML = "";
  }, [value]);

  const handleInput = useCallback(() => {
    if (editorRef.current) onChange(editorRef.current.innerHTML);
  }, [onChange]);

  const exec = (cmd: string, val?: string) => {
    editorRef.current?.focus();
    document.execCommand(cmd, false, val);
    handleInput();
  };


  return (
    <div className="border border-gray-200 rounded-lg overflow-hidden">
      <div className="flex items-center gap-0.5 px-2 py-1.5 border-b border-gray-100 bg-gray-50 flex-wrap">
        {!sourceMode && (
          <>
            <TB onClick={() => exec("bold")} icon={<Bold className="h-3.5 w-3.5" />} title="Bold" />
            <TB onClick={() => exec("italic")} icon={<Italic className="h-3.5 w-3.5" />} title="Italic" />
            <TB onClick={() => exec("underline")} icon={<Underline className="h-3.5 w-3.5" />} title="Underline" />
            <div className="w-px h-4 bg-gray-200 mx-1" />
            <TB onClick={() => { const url = window.prompt("URL:", "https://"); if (url) exec("createLink", url); }}
              icon={<Link className="h-3.5 w-3.5" />} title="Link" />
            <TB onClick={() => exec("insertUnorderedList")} icon={<List className="h-3.5 w-3.5" />} title="List" />
            <div className="w-px h-4 bg-gray-200 mx-1" />
            <TB onClick={() => exec("undo")} icon={<Undo className="h-3.5 w-3.5" />} title="Undo" />
            <TB onClick={() => exec("redo")} icon={<Redo className="h-3.5 w-3.5" />} title="Redo" />
            <div className="w-px h-4 bg-gray-200 mx-1" />
          </>
        )}
        <button type="button" onMouseDown={(e) => { e.preventDefault();
          if (!sourceMode) { setSourceMode(true); }
          else {
            const ta = document.getElementById("html-source") as HTMLTextAreaElement | null;
            if (ta && editorRef.current) { editorRef.current.innerHTML = ta.value; onChange(ta.value); }
            setSourceMode(false);
          }
        }}
          className={`p-1.5 rounded transition-colors ${sourceMode ? "bg-blue-100 text-blue-700" : "hover:bg-gray-100 text-gray-600"}`}
          title={sourceMode ? "Apply HTML" : "Edit HTML source"}
        >
          <Code className="h-3.5 w-3.5" />
        </button>
        {sourceMode && <span className="text-xs text-blue-600 font-medium ml-1">HTML mode — click {"</>"} to apply</span>}
      </div>
      <div ref={editorRef} contentEditable={!sourceMode} suppressContentEditableWarning onInput={handleInput}
        className={`min-h-[240px] px-4 py-3 text-sm text-gray-800 outline-none [&_a]:text-blue-600 [&_a]:underline [&_ul]:list-disc [&_ul]:pl-5 ${sourceMode ? "hidden" : ""}`}
        style={{ whiteSpace: "pre-wrap", wordBreak: "break-word" }}
      />
      {sourceMode && (
        <textarea id="html-source" defaultValue={value}
          className="w-full min-h-[240px] px-4 py-3 text-xs font-mono bg-gray-950 text-green-400 outline-none resize-y"
          spellCheck={false} placeholder="Paste HTML here, then click </> to apply…"
        />
      )}
    </div>
  );
}

// ─── Status badge ─────────────────────────────────────────────────────────────

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { label: string; cls: string; icon: React.ReactNode }> = {
    SENT:      { label: "Sent",      cls: "bg-green-100 text-green-700",  icon: <CheckCircle className="h-3 w-3" /> },
    FAILED:    { label: "Failed",    cls: "bg-red-100 text-red-700",      icon: <XCircle className="h-3 w-3" /> },
    DRAFT:     { label: "Draft",     cls: "bg-gray-100 text-gray-600",    icon: <Clock className="h-3 w-3" /> },
    SENDING:   { label: "Sending…",  cls: "bg-blue-100 text-blue-700",    icon: <Loader2 className="h-3 w-3 animate-spin" /> },
    COMPLETED: { label: "Completed", cls: "bg-green-100 text-green-700",  icon: <CheckCircle className="h-3 w-3" /> },
  };
  const s = map[status] ?? map.SENT;
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${s.cls}`}>
      {s.icon}{s.label}
    </span>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function AdminEmailPage() {
  const [tab, setTab] = useState<"log" | "compose" | "campaigns">("log");

  // Log state
  const [logs, setLogs] = useState<EmailLog[]>([]);
  const [logTotal, setLogTotal] = useState(0);
  const [logPage, setLogPage] = useState(1);
  const [logPages, setLogPages] = useState(1);
  const [loadingLog, setLoadingLog] = useState(false);

  // Campaign state
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loadingCampaigns, setLoadingCampaigns] = useState(false);

  // Compose state
  const [subject, setSubject] = useState("");
  const [htmlBody, setHtmlBody] = useState("");
  const [audience, setAudience] = useState("submissions");
  const [manualChips, setManualChips] = useState<string[]>([]);
  const [showManual, setShowManual] = useState(false);
  const [dailyLimit, setDailyLimit] = useState(100);
  const [sending, setSending] = useState(false);
  const [savingDraft, setSavingDraft] = useState(false);

  const loadLog = async (page = 1) => {
    setLoadingLog(true);
    try {
      const res = await fetch(`/api/admin/email?view=log&page=${page}`);
      if (res.ok) {
        const data = await res.json();
        setLogs(data.logs);
        setLogTotal(data.total);
        setLogPage(data.page);
        setLogPages(data.pages);
      }
    } finally { setLoadingLog(false); }
  };

  const loadCampaigns = async () => {
    setLoadingCampaigns(true);
    try {
      const res = await fetch("/api/admin/email?view=campaigns");
      if (res.ok) setCampaigns(await res.json());
    } finally { setLoadingCampaigns(false); }
  };

  useEffect(() => { loadLog(); loadCampaigns(); }, []);

  const resetForm = () => { setSubject(""); setHtmlBody(""); setManualChips([]); };

  const handleSend = async (isDraft: boolean) => {
    if (!subject.trim()) { toast.error("Subject is required"); return; }
    if (!isDraft && !htmlBody.trim()) { toast.error("Body is required"); return; }
    if (audience === "manual" && manualChips.length === 0) { toast.error("Add at least one recipient"); return; }

    const setter = isDraft ? setSavingDraft : setSending;
    setter(true);
    try {
      const res = await fetch("/api/admin/email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subject, htmlBody, audience, manualRecipients: manualChips, dailyLimit, isDraft }),
      });
      const data = await res.json();
      if (!res.ok) { toast.error(data.error ?? "Failed"); return; }

      if (isDraft) {
        toast.success("Draft saved");
      } else if (data.status === "COMPLETED") {
        toast.success(`Sent to all ${data.sent} recipients!`);
      } else {
        toast.success(`Sent ${data.sent} of ${data.total}. Remaining will continue tomorrow.`);
      }
      resetForm();
      setTab("campaigns");
      loadCampaigns();
    } catch { toast.error("Something went wrong"); }
    finally { setter(false); }
  };

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Email</h1>
          <p className="text-gray-500 text-sm mt-1">
            {logTotal > 0 ? `${logTotal.toLocaleString()} emails sent total` : "Send campaigns and track all outgoing emails"}
          </p>
        </div>
        <div className="flex items-center gap-1 bg-gray-100 rounded-xl p-1">
          {[
            { key: "log", label: "Log", icon: <Inbox className="h-3.5 w-3.5" /> },
            { key: "compose", label: "Compose", icon: <Send className="h-3.5 w-3.5" /> },
            { key: "campaigns", label: "Campaigns", icon: <Mail className="h-3.5 w-3.5" /> },
          ].map((t) => (
            <button key={t.key} onClick={() => setTab(t.key as typeof tab)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors
                ${tab === t.key ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-700"}`}>
              {t.icon}{t.label}
            </button>
          ))}
        </div>
      </div>

      {/* ── Log Tab ── */}
      {tab === "log" && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
            <h2 className="font-semibold text-gray-800 text-sm">All outgoing emails</h2>
            <button onClick={() => loadLog(logPage)} className="flex items-center gap-1 text-xs text-gray-400 hover:text-gray-600">
              <RefreshCw className="h-3 w-3" /> Refresh
            </button>
          </div>
          {loadingLog ? (
            <div className="flex justify-center py-16"><Loader2 className="h-6 w-6 animate-spin text-gray-300" /></div>
          ) : logs.length === 0 ? (
            <div className="text-center py-16">
              <Mail className="h-10 w-10 mx-auto text-gray-200 mb-3" />
              <p className="text-gray-400 text-sm">No emails logged yet</p>
              <p className="text-gray-400 text-xs mt-1">Emails will appear here once the contact form is used or a campaign is sent.</p>
            </div>
          ) : (
            <>
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs text-gray-400 uppercase tracking-wide border-b border-gray-100">
                    <th className="px-5 py-3 font-medium">To</th>
                    <th className="px-5 py-3 font-medium">Subject</th>
                    <th className="px-5 py-3 font-medium">Type</th>
                    <th className="px-5 py-3 font-medium">Status</th>
                    <th className="px-5 py-3 font-medium">Sent</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {logs.map((log) => (
                    <tr key={log.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-5 py-3 text-gray-700 font-medium truncate max-w-[180px]">{log.to}</td>
                      <td className="px-5 py-3 text-gray-600 truncate max-w-[260px]">{log.subject}</td>
                      <td className="px-5 py-3">
                        <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded">
                          {TYPE_LABELS[log.type] ?? log.type}
                        </span>
                      </td>
                      <td className="px-5 py-3"><StatusBadge status={log.status} /></td>
                      <td className="px-5 py-3 text-gray-400 text-xs whitespace-nowrap">
                        {new Date(log.sentAt).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {logPages > 1 && (
                <div className="flex items-center justify-between px-5 py-4 border-t border-gray-100 text-sm text-gray-500">
                  <span>{logTotal.toLocaleString()} total</span>
                  <div className="flex items-center gap-2">
                    <button disabled={logPage <= 1} onClick={() => loadLog(logPage - 1)}
                      className="px-3 py-1 rounded border border-gray-200 disabled:opacity-40 hover:bg-gray-50">Prev</button>
                    <span>Page {logPage} of {logPages}</span>
                    <button disabled={logPage >= logPages} onClick={() => loadLog(logPage + 1)}
                      className="px-3 py-1 rounded border border-gray-200 disabled:opacity-40 hover:bg-gray-50">Next</button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* ── Compose Tab ── */}
      {tab === "compose" && (
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            {/* Email header fields */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm divide-y divide-gray-100">
              <div className="flex items-center gap-3 px-5 py-3 text-sm">
                <span className="w-12 text-right text-xs font-semibold text-gray-400">From</span>
                <span className="text-gray-500 text-xs">ascend360 via Resend ({process.env.NEXT_PUBLIC_EMAIL_FROM || "noreply@ascend360.org"})</span>
              </div>
              <div className="flex items-center gap-3 px-5 py-3">
                <span className="w-12 text-right text-xs font-semibold text-gray-400">Subject</span>
                <input value={subject} onChange={(e) => setSubject(e.target.value)}
                  placeholder="Email subject…"
                  className="flex-1 text-sm outline-none text-gray-900 placeholder-gray-400 bg-transparent" />
              </div>
            </div>

            {/* Body */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
              <p className="text-sm font-semibold text-gray-700 mb-3">Message</p>
              <RichTextEditor value={htmlBody} onChange={setHtmlBody} />
            </div>
          </div>

          <div className="space-y-4">
            {/* Audience */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
              <label className="block text-sm font-semibold text-gray-700 mb-3">Audience</label>
              <div className="space-y-2">
                {AUDIENCE_OPTIONS.map((opt) => (
                  <label key={opt.value} className={`flex items-start gap-3 p-3 rounded-xl border-2 cursor-pointer transition-colors
                    ${audience === opt.value ? "border-[#1F4788] bg-blue-50" : "border-gray-100 hover:border-gray-200"}`}>
                    <input type="radio" name="audience" value={opt.value} checked={audience === opt.value}
                      onChange={() => { setAudience(opt.value); setShowManual(opt.value !== "submissions"); }}
                      className="mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-gray-900">{opt.label}</p>
                      <p className="text-xs text-gray-500">{opt.desc}</p>
                    </div>
                  </label>
                ))}
              </div>
              {(audience === "manual" || audience === "both") && (
                <div className="mt-3">
                  <label className="block text-xs font-medium text-gray-600 mb-1.5">
                    Manual addresses
                    <button type="button" onClick={() => setShowManual(!showManual)} className="ml-1 text-gray-400">
                      <ChevronDown className={`h-3 w-3 inline transition-transform ${showManual ? "rotate-180" : ""}`} />
                    </button>
                  </label>
                  {showManual && <ChipInput chips={manualChips} onChange={setManualChips} />}
                </div>
              )}
            </div>

            {/* Send settings */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
              <label className="block text-sm font-semibold text-gray-700 mb-3">Daily limit</label>
              <input type="number" min={1} max={100} value={dailyLimit}
                onChange={(e) => setDailyLimit(Math.min(100, Math.max(1, Number(e.target.value))))}
                className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1F4788]" />
              <p className="text-xs text-gray-400 mt-1.5">Max 100/day on free plan. Remaining continues next day.</p>
            </div>

            {/* Actions */}
            <div className="space-y-2">
              <button onClick={() => handleSend(false)} disabled={sending || savingDraft || !subject.trim() || !htmlBody.trim()}
                className="w-full flex items-center justify-center gap-2 py-3 bg-[#1F4788] text-white rounded-xl font-semibold hover:bg-[#1a3d70] disabled:opacity-50 transition-colors">
                {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                {sending ? "Sending…" : "Send Campaign"}
              </button>
              <button onClick={() => handleSend(true)} disabled={sending || savingDraft || !subject.trim()}
                className="w-full flex items-center justify-center gap-2 py-2.5 border border-gray-200 text-gray-600 rounded-xl text-sm font-medium hover:bg-gray-50 disabled:opacity-50 transition-colors">
                {savingDraft ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                {savingDraft ? "Saving…" : "Save as Draft"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Campaigns Tab ── */}
      {tab === "campaigns" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">All Campaigns</h2>
            <button onClick={loadCampaigns} className="flex items-center gap-1 text-xs text-gray-400 hover:text-gray-600">
              <RefreshCw className="h-3 w-3" /> Refresh
            </button>
          </div>
          {loadingCampaigns ? (
            <div className="flex justify-center py-16"><Loader2 className="h-6 w-6 animate-spin text-gray-300" /></div>
          ) : campaigns.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-2xl border border-gray-100">
              <Mail className="h-10 w-10 mx-auto text-gray-200 mb-3" />
              <p className="text-gray-500 font-medium">No campaigns yet</p>
              <button onClick={() => setTab("compose")} className="mt-3 text-[#1F4788] text-sm font-medium">Compose first campaign →</button>
            </div>
          ) : (
            <div className="space-y-3">
              {campaigns.map((c) => {
                const pct = c.totalCount > 0 ? Math.round((c.sentCount / c.totalCount) * 100) : 0;
                return (
                  <div key={c.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <div>
                        <p className="font-semibold text-gray-900">{c.subject}</p>
                        <div className="flex items-center gap-3 mt-1 text-xs text-gray-400">
                          <span className="flex items-center gap-1"><Users className="h-3 w-3" />{c.audience}</span>
                          <span>{new Date(c.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}</span>
                        </div>
                      </div>
                      <StatusBadge status={c.status} />
                    </div>
                    <div className="mt-2">
                      <div className="flex justify-between text-xs text-gray-500 mb-1">
                        <span>{c.sentCount.toLocaleString()} / {c.totalCount.toLocaleString()} sent</span>
                        <span>{pct}%</span>
                      </div>
                      <div className="w-full bg-gray-100 rounded-full h-1.5">
                        <div className={`h-1.5 rounded-full ${c.status === "COMPLETED" ? "bg-green-500" : c.status === "FAILED" ? "bg-red-400" : "bg-[#1F4788]"}`}
                          style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
