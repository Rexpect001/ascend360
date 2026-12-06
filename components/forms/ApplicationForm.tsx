"use client";

import { useCallback, useRef, useState } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import { FORMS, type FormField, type FormType } from "@/lib/forms";
import { track } from "@/lib/analytics";
import Turnstile, { TURNSTILE_SITE_KEY } from "./Turnstile";

type Errors = Record<string, string>;

function validate(fields: FormField[], fd: FormData): Errors {
  const errors: Errors = {};
  for (const f of fields) {
    if (f.type === "checkboxes") {
      if (f.required && fd.getAll(f.name).length === 0) errors[f.name] = "Please choose at least one option.";
      continue;
    }
    if (f.type === "consent") {
      if (f.required && !fd.get(f.name)) errors[f.name] = "Please tick this box to continue.";
      continue;
    }
    const v = String(fd.get(f.name) ?? "").trim();
    if (f.required && !v) {
      errors[f.name] = `Please enter ${f.label.replace(/\s*\(.*\)$/, "").toLowerCase()}.`;
      continue;
    }
    if (!v) continue;
    if (f.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) errors[f.name] = "Please enter a valid email address.";
    if (f.type === "url" && !/^https?:\/\/\S+\.\S+/.test(v)) errors[f.name] = "Please enter a full link starting with https://";
    if (f.type === "tel" && !/^[+\d][\d\s()-]{6,}$/.test(v)) errors[f.name] = "Please enter a valid phone number.";
    if (f.maxLength && v.length > f.maxLength) errors[f.name] = `Please keep this under ${f.maxLength} characters.`;
  }
  return errors;
}

export default function ApplicationForm({ type, id }: { type: FormType; id?: string }) {
  const def = FORMS[type];
  const startedAt = useRef(Date.now());
  const formRef = useRef<HTMLFormElement>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [serverMsg, setServerMsg] = useState("");
  const [token, setToken] = useState("");
  const [resetKey, setResetKey] = useState(0);
  const onToken = useCallback((t: string) => setToken(t), []);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const errs = validate(def.fields, fd);
    setErrors(errs);
    if (Object.keys(errs).length) {
      const first = def.fields.find((f) => errs[f.name]);
      if (first) formRef.current?.querySelector<HTMLElement>(`[name="${first.name}"]`)?.focus();
      return;
    }
    if (TURNSTILE_SITE_KEY && !token) {
      setServerMsg("Please wait a moment while we check you're not a robot, then try again.");
      setStatus("error");
      return;
    }

    const payload: Record<string, unknown> = {};
    for (const f of def.fields) {
      payload[f.name] = f.type === "checkboxes" ? fd.getAll(f.name) : f.type === "consent" ? !!fd.get(f.name) : String(fd.get(f.name) ?? "").trim();
    }
    payload.website = fd.get("website"); // honeypot
    payload.elapsedMs = Date.now() - startedAt.current;
    payload.turnstileToken = token;

    setStatus("sending");
    setServerMsg("");
    try {
      const res = await fetch(`/api/forms/${type}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (json.fieldErrors) setErrors(json.fieldErrors);
        throw new Error(json.error || "Something went wrong. Please try again.");
      }
      setStatus("done");
      track("form_submit", { form: type });
    } catch (err) {
      setStatus("error");
      setServerMsg((err as Error).message);
      setResetKey((k) => k + 1);
      setToken("");
    }
  }

  if (status === "done") {
    return (
      <div id={id} role="status" className="card flex flex-col items-start gap-4 p-8" tabIndex={-1} ref={(el) => el?.focus()}>
        <CheckCircle2 size={40} className="text-success" aria-hidden="true" />
        <h3 className="text-2xl">Thank you</h3>
        <p className="text-ink-soft">{def.success}</p>
      </div>
    );
  }

  const errCount = Object.keys(errors).length;

  return (
    <form id={id} ref={formRef} onSubmit={onSubmit} noValidate className="card p-6 md:p-8" aria-label={def.title}>
      {errCount > 0 && (
        <div role="alert" className="mb-6 rounded-md border-l-4 border-danger bg-danger/5 p-4 text-sm text-danger">
          Please fix {errCount === 1 ? "the highlighted field" : `the ${errCount} highlighted fields`} below.
        </div>
      )}
      <div className="grid gap-5 md:grid-cols-2">
        {def.fields.map((f) => (
          <Field key={f.name} f={f} error={errors[f.name]} formType={type} />
        ))}
      </div>

      {/* Honeypot — hidden from people */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor={`${type}-website`}>Leave this empty</label>
        <input id={`${type}-website`} type="text" name="website" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="mt-6">
        <Turnstile onToken={onToken} resetKey={resetKey} />
      </div>

      {status === "error" && serverMsg && (
        <p role="alert" className="field-error mt-4">
          {serverMsg}
        </p>
      )}

      <button type="submit" className="btn btn-primary mt-6 w-full sm:w-auto" disabled={status === "sending"}>
        {status === "sending" ? (
          <>
            <Loader2 size={18} className="animate-spin" aria-hidden="true" /> Sending…
          </>
        ) : (
          def.submitLabel
        )}
      </button>
    </form>
  );
}

function Field({ f, error, formType }: { f: FormField; error?: string; formType: string }) {
  const id = `${formType}-${f.name}`;
  const describedBy = [f.hint ? `${id}-hint` : null, error ? `${id}-err` : null].filter(Boolean).join(" ") || undefined;
  const span = f.half ? "" : "md:col-span-2";
  const req = f.required ? <span className="text-danger" aria-hidden="true"> *</span> : null;

  if (f.type === "checkboxes") {
    return (
      <fieldset className={span} aria-describedby={describedBy}>
        <legend className="label">
          {f.label}
          {req}
        </legend>
        <div className="mt-1 grid gap-2 sm:grid-cols-2">
          {f.options!.map((o) => (
            <label key={o} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-md border border-sand-300 px-3 py-2 hover:border-brand-300 has-[:checked]:border-brand-600 has-[:checked]:bg-brand-50">
              <input type="checkbox" name={f.name} value={o} className="h-5 w-5 accent-brand-700" />
              <span className="text-[0.9375rem] text-ink">{o}</span>
            </label>
          ))}
        </div>
        {error && <p id={`${id}-err`} className="field-error">{error}</p>}
      </fieldset>
    );
  }

  if (f.type === "consent") {
    return (
      <div className="md:col-span-2">
        <label className="flex cursor-pointer items-start gap-3 text-[0.9375rem] text-ink-soft">
          <input
            type="checkbox"
            name={f.name}
            value="yes"
            className="mt-0.5 h-5 w-5 shrink-0 accent-brand-700"
            aria-invalid={!!error}
            aria-describedby={describedBy}
            aria-required={f.required}
          />
          <span>
            {f.label}
            {req}
          </span>
        </label>
        {error && <p id={`${id}-err`} className="field-error">{error}</p>}
      </div>
    );
  }

  const common = {
    id,
    name: f.name,
    "aria-invalid": !!error,
    "aria-describedby": describedBy,
    "aria-required": f.required,
    className: "input",
    autoComplete: f.autoComplete,
    placeholder: f.placeholder,
    maxLength: f.maxLength,
  };

  return (
    <div className={span}>
      <label htmlFor={id} className="label">
        {f.label}
        {req}
      </label>
      {f.type === "select" ? (
        <select {...common} defaultValue="">
          <option value="" disabled>
            Choose…
          </option>
          {f.options!.map((o) => (
            <option key={o}>{o}</option>
          ))}
        </select>
      ) : f.type === "textarea" ? (
        <textarea {...common} rows={5} className="input min-h-32" />
      ) : (
        <input {...common} type={f.type} inputMode={f.type === "tel" ? "tel" : undefined} />
      )}
      {f.hint && <p id={`${id}-hint`} className="hint">{f.hint}</p>}
      {error && <p id={`${id}-err`} className="field-error">{error}</p>}
    </div>
  );
}
