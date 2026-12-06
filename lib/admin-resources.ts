/**
 * Admin-managed content types. Client-safe (no Prisma import): the same
 * definitions drive the admin UI and the server-side validation in
 * /api/admin/resources/[resource].
 */

export type AdminFieldType = "text" | "textarea" | "url" | "number" | "datetime" | "checkbox" | "select" | "image" | "file";

export type AdminField = {
  name: string;
  label: string;
  type: AdminFieldType;
  required?: boolean;
  options?: { value: string; label: string }[];
  help?: string;
  /** Show in the list table */
  list?: boolean;
  default?: string | number | boolean;
};

export type AdminResource = {
  key: string;
  title: string;
  singular: string;
  description: string;
  /** Prisma model delegate name */
  model: "xcelSession" | "partner" | "document" | "donation" | "newsletterSubscriber";
  orderBy: Record<string, "asc" | "desc">[];
  fields: AdminField[];
  readOnly?: boolean;
  /** Fields included in CSV export */
  csv?: string[];
};

export const DOC_CATEGORIES = [
  { value: "registration", label: "Registration (CAC certificate)" },
  { value: "governance", label: "Governing documents (constitution)" },
  { value: "report", label: "Annual / impact report" },
  { value: "financial", label: "Financial summary" },
  { value: "policy", label: "Policy (safeguarding, code of conduct…)" },
];

export const ADMIN_RESOURCES: Record<string, AdminResource> = {
  sessions: {
    key: "sessions",
    title: "Xcel360 Sessions",
    singular: "Session",
    description: "Upcoming sessions appear with a countdown on the Home and Xcel360 pages; past sessions form the archive.",
    model: "xcelSession",
    orderBy: [{ startsAt: "desc" }],
    fields: [
      { name: "title", label: "Title", type: "text", required: true, list: true },
      { name: "startsAt", label: "Date & time (Lagos time, WAT)", type: "datetime", required: true, list: true },
      { name: "durationMins", label: "Duration (minutes)", type: "number", default: 150 },
      { name: "platform", label: "Platform", type: "text", default: "X (Twitter) Spaces" },
      { name: "description", label: "Description", type: "textarea" },
      { name: "speakers", label: "Speakers", type: "text", help: "e.g. “Jane Doe (Mastercard Scholar), John Doe”" },
      { name: "registrationUrl", label: "Registration link", type: "url", help: "Leave empty to use the on-site registration form." },
      { name: "recordingUrl", label: "Recording link (after the session)", type: "url" },
      { name: "attendees", label: "Verified attendance", type: "number", help: "Only enter a figure you can evidence.", list: true },
      { name: "imageUrl", label: "Image", type: "image" },
      { name: "isPublished", label: "Show on website", type: "checkbox", default: true, list: true },
    ],
  },
  partners: {
    key: "partners",
    title: "Partners",
    singular: "Partner",
    description: "Logos shown on the Home and Partner pages. Only add organisations that have agreed to be listed.",
    model: "partner",
    orderBy: [{ displayOrder: "asc" }, { name: "asc" }],
    fields: [
      { name: "name", label: "Organisation name", type: "text", required: true, list: true },
      {
        name: "kind",
        label: "Type",
        type: "select",
        default: "partner",
        list: true,
        options: [
          { value: "partner", label: "Partner" },
          { value: "funder", label: "Funder" },
          { value: "scholarship", label: "Scholarship provider" },
          { value: "media", label: "Media partner" },
        ],
      },
      { name: "logoUrl", label: "Logo", type: "image", help: "Transparent PNG works best." },
      { name: "websiteUrl", label: "Website", type: "url" },
      { name: "description", label: "Short description", type: "textarea" },
      { name: "displayOrder", label: "Display order", type: "number", default: 0 },
      { name: "isActive", label: "Show on website", type: "checkbox", default: true, list: true },
    ],
  },
  documents: {
    key: "documents",
    title: "Documents",
    singular: "Document",
    description: "Governance documents, reports, financials and policies listed on the Transparency page.",
    model: "document",
    orderBy: [{ category: "asc" }, { displayOrder: "asc" }],
    fields: [
      { name: "title", label: "Title", type: "text", required: true, list: true },
      { name: "category", label: "Category", type: "select", required: true, options: DOC_CATEGORIES, list: true },
      { name: "year", label: "Year", type: "number", list: true },
      { name: "fileUrl", label: "File (PDF)", type: "file", required: true },
      { name: "description", label: "Description", type: "textarea" },
      { name: "displayOrder", label: "Display order", type: "number", default: 0 },
      { name: "isPublic", label: "Public", type: "checkbox", default: true, list: true },
    ],
  },
  donations: {
    key: "donations",
    title: "Donations",
    singular: "Donation",
    description: "Online donations via Paystack. Records are created automatically; amounts are in the stated currency.",
    model: "donation",
    orderBy: [{ createdAt: "desc" }],
    readOnly: true,
    fields: [
      { name: "createdAt", label: "Date", type: "datetime", list: true },
      { name: "name", label: "Name", type: "text", list: true },
      { name: "email", label: "Email", type: "text", list: true },
      { name: "amount", label: "Amount", type: "number", list: true },
      { name: "currency", label: "Currency", type: "text", list: true },
      { name: "status", label: "Status", type: "text", list: true },
      { name: "reference", label: "Reference", type: "text", list: true },
      { name: "message", label: "Message", type: "text" },
    ],
    csv: ["createdAt", "paidAt", "name", "email", "amount", "currency", "status", "reference", "message"],
  },
  subscribers: {
    key: "subscribers",
    title: "Newsletter Subscribers",
    singular: "Subscriber",
    description: "People who signed up through the newsletter form. Export to CSV to import into your email tool.",
    model: "newsletterSubscriber",
    orderBy: [{ createdAt: "desc" }],
    readOnly: true,
    fields: [
      { name: "email", label: "Email", type: "text", list: true },
      { name: "source", label: "Signed up on", type: "text", list: true },
      { name: "status", label: "Status", type: "text", list: true },
      { name: "createdAt", label: "Date", type: "datetime", list: true },
    ],
    csv: ["email", "source", "status", "createdAt"],
  },
};

/** "YYYY-MM-DDTHH:mm" in Lagos time (UTC+1, no DST) ⇄ Date */
export function toLagosInput(d: string | Date | null | undefined): string {
  if (!d) return "";
  const t = new Date(d).getTime() + 60 * 60 * 1000;
  return new Date(t).toISOString().slice(0, 16);
}
export function fromLagosInput(v: string): Date {
  return new Date(`${v}:00+01:00`);
}
