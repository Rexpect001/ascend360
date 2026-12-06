/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  SINGLE SOURCE OF TRUTH for organisation facts.
 *
 *  Every number, name, date and legal detail shown on the public site comes
 *  from here (or from an admin override of the same key — see lib/settings.ts).
 *  Change a fact once, it changes everywhere.
 *
 *  Values set to `null` are NOT YET SUPPLIED. The site renders a clearly
 *  marked placeholder for them instead of inventing content.
 *  See CONTENT-NEEDED.md for the full list.
 * ─────────────────────────────────────────────────────────────────────────────
 */

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://ascend360.org").replace(/\/$/, "");

export const ORG = {
  /** Public brand */
  brand: "The AJ Foundation",
  /** Short form for running text — use this, never "ascend360" */
  short: "AJ Foundation",
  /** Registered legal name */
  legalName: "Alabi Johnson Humanitarian Foundation",
  /** Former brand, mentioned only on About + footer for continuity */
  formerName: "ascend360",
  country: "Nigeria",
  foundedYear: 2022,
  registeredYear: 2024,
  tagline: "Opening doors to global opportunity for young Nigerians.",
  mission:
    "To empower underserved young Nigerians through accessible education, economic opportunity and environmental stewardship — equipping them with the knowledge, skills and networks to thrive.",
  vision:
    "A Nigeria where every young person — regardless of geography, gender or background — has equal access to the information and mentorship needed to reach their full potential.",
  values: ["Integrity", "Equity", "Excellence", "Community", "Innovation"],
} as const;

/** Keys that admins can override from /admin/settings (stored in site_config). */
export const SETTINGS_DEFAULTS = {
  // ── Legal / registration ────────────────────────────────────────────────
  /** Full CAC number. PARTIAL until confirmed — do not publish a guess. */
  "legal.cacNumber": null as string | null,
  "legal.cacPartial": "CAC/COM/2026/17…10205",
  "legal.registeredAddress": null as string | null,

  // ── Headline impact numbers (verified per brief) ────────────────────────
  "stats.students": "500",
  "stats.scholarships": "10",
  "stats.states": "36",
  /** Number of partner organisations — not yet supplied */
  "stats.partners": null as string | null,

  // ── Contact ─────────────────────────────────────────────────────────────
  "contact.email": "info@ascend360.org",
  "contact.phone": null as string | null,
  "contact.responseTime": "within 2 working days",

  // ── Social ──────────────────────────────────────────────────────────────
  "social.x": null as string | null,
  "social.linkedin": null as string | null,
  "social.instagram": null as string | null,
  "social.facebook": null as string | null,

  // ── Donations: bank transfer ────────────────────────────────────────────
  "bank.name": null as string | null,
  "bank.accountName": null as string | null,
  "bank.accountNumber": null as string | null,
  "bank.swift": null as string | null,
  "bank.usdAccount": null as string | null,

  // ── Documents ───────────────────────────────────────────────────────────
  "docs.impactReportUrl": null as string | null,
  "docs.cacCertificateUrl": null as string | null,

  // ── Xcel360 ─────────────────────────────────────────────────────────────
  /** Fallback registration link when no session record has its own */
  "xcel.registrationUrl": null as string | null,
  "xcel.presentationDay": null as string | null,

  // ── Featured story on the home page (must be real, with consent) ────────
  "home.featuredStoryId": null as string | null,
};

export type SettingKey = keyof typeof SETTINGS_DEFAULTS;
export type Settings = { [K in SettingKey]: string | null };

/** Human labels + grouping for the admin settings form. */
export const SETTINGS_SCHEMA: {
  group: string;
  fields: { key: SettingKey; label: string; help?: string; type?: "text" | "url" | "email" | "number" }[];
}[] = [
  {
    group: "Legal & registration",
    fields: [
      { key: "legal.cacNumber", label: "Full CAC registration number", help: "Shown in the footer and on the Transparency page. Leave empty until verified." },
      { key: "legal.cacPartial", label: "Partial CAC number (used until full number is set)" },
      { key: "legal.registeredAddress", label: "Registered address" },
    ],
  },
  {
    group: "Impact numbers",
    fields: [
      { key: "stats.students", label: "Students reached", type: "number", help: "Shown as “500+”. Use the verified figure only." },
      { key: "stats.scholarships", label: "Scholarships won", type: "number" },
      { key: "stats.states", label: "States covered", type: "number" },
      { key: "stats.partners", label: "Partner organisations", type: "number", help: "Leave empty to hide this stat." },
    ],
  },
  {
    group: "Contact",
    fields: [
      { key: "contact.email", label: "Public email", type: "email" },
      { key: "contact.phone", label: "Public phone / WhatsApp" },
      { key: "contact.responseTime", label: "Response-time promise", help: "e.g. “within 2 working days”" },
    ],
  },
  {
    group: "Social links",
    fields: [
      { key: "social.x", label: "X / Twitter URL", type: "url" },
      { key: "social.linkedin", label: "LinkedIn URL", type: "url" },
      { key: "social.instagram", label: "Instagram URL", type: "url" },
      { key: "social.facebook", label: "Facebook URL", type: "url" },
    ],
  },
  {
    group: "Bank transfer details (Donate page)",
    fields: [
      { key: "bank.name", label: "Bank name" },
      { key: "bank.accountName", label: "Account name", help: "Should match the legal name." },
      { key: "bank.accountNumber", label: "NGN account number" },
      { key: "bank.usdAccount", label: "Domiciliary (USD) account number" },
      { key: "bank.swift", label: "SWIFT / BIC code" },
    ],
  },
  {
    group: "Key documents",
    fields: [
      { key: "docs.cacCertificateUrl", label: "CAC certificate (PDF URL)", type: "url" },
      { key: "docs.impactReportUrl", label: "Latest impact report (PDF URL)", type: "url" },
    ],
  },
  {
    group: "Xcel360",
    fields: [
      { key: "xcel.registrationUrl", label: "Default session registration link", type: "url", help: "Used when an upcoming session has no link of its own. Leave empty to use the on-site student form." },
      { key: "xcel.presentationDay", label: "Next Annual Presentation Day (text)", help: "e.g. “Saturday 14 March 2027, Lagos & online”" },
    ],
  },
  {
    group: "Home page",
    fields: [
      { key: "home.featuredStoryId", label: "Featured impact story ID", help: "Copy the ID from Admin → Impact Stories. Only published stories with consent." },
    ],
  },
];

export const SDGS = {
  4: { num: 4, name: "Quality Education", color: "#C5192D" },
  1: { num: 1, name: "No Poverty", color: "#E5243B" },
  13: { num: 13, name: "Climate Action", color: "#3F7E44" },
} as const;

export type ProgramStatus = "active" | "launching";

export const PROGRAMS = [
  {
    slug: "xcel360",
    name: "Xcel360",
    sdg: 4 as const,
    status: "active" as ProgramStatus,
    tagline: "Free virtual sessions on scholarships, AI skills and careers.",
    summary:
      "Our flagship programme. Live sessions on X (Twitter) Spaces give any student with a smartphone the information, tools and mentorship to compete for global opportunities.",
    outcomes: [
      "Students reached in all 36 states",
      "Scholarship wins, including the Mastercard Foundation Scholars Program",
      "Annual Presentation Day for students to showcase their work",
    ],
    href: "/programs/xcel360",
    cta: "Register for Xcel360",
  },
  {
    slug: "poverty-reduction",
    name: "Poverty Reduction",
    sdg: 1 as const,
    status: "launching" as ProgramStatus,
    tagline: "Skills, financial literacy and pathways to decent work.",
    summary:
      "A programme in development that will tackle the root causes of poverty through practical skills training, financial literacy and employer partnerships in underserved communities.",
    outcomes: [
      "Programme design and pilot community selection in progress",
      "Seeking implementation and funding partners",
    ],
    href: "/programs/poverty-reduction",
    cta: "Partner on this programme",
  },
  {
    slug: "climate-action",
    name: "Climate Action",
    sdg: 13 as const,
    status: "launching" as ProgramStatus,
    tagline: "Climate literacy and community-led environmental action.",
    summary:
      "A programme in development that will build climate literacy in schools and support young people to lead practical environmental projects in their communities.",
    outcomes: [
      "Curriculum and school-partner scoping in progress",
      "Seeking implementation and funding partners",
    ],
    href: "/programs/climate-action",
    cta: "Partner on this programme",
  },
] as const;

export type Program = (typeof PROGRAMS)[number];

/** Primary navigation (header). */
export const NAV = [
  { label: "About", href: "/about" },
  {
    label: "Programs",
    href: "/programs",
    children: [
      { label: "All programs", href: "/programs" },
      { label: "Xcel360", href: "/programs/xcel360" },
      { label: "Poverty Reduction", href: "/programs/poverty-reduction" },
      { label: "Climate Action", href: "/programs/climate-action" },
    ],
  },
  { label: "Impact", href: "/impact" },
  { label: "Team", href: "/team" },
  { label: "Get Involved", href: "/get-involved" },
  { label: "News", href: "/news" },
  { label: "Transparency", href: "/transparency" },
  { label: "Contact", href: "/contact" },
] as const;

export function formatStat(value: string | null | undefined, suffix = "+"): string | null {
  if (!value) return null;
  return `${value}${suffix}`;
}

/** The nine strategic objectives (carried over from the previous site — confirm wording). */
export const OBJECTIVES = [
  { title: "Education access", body: "Equip students with information about global scholarships, AI tools and career pathways.", sdg: 4 },
  { title: "Mentorship networks", body: "Connect students with experienced professionals for mentorship and career guidance.", sdg: 4 },
  { title: "Scholarship facilitation", body: "Help students identify, apply for and win scholarships at home and abroad.", sdg: 4 },
  { title: "Skills development", body: "Deliver practical training in digital literacy, AI, entrepreneurship and professional skills.", sdg: 4 },
  { title: "Poverty reduction", body: "Design programmes that tackle root causes of poverty through education and employability.", sdg: 1 },
  { title: "Environmental stewardship", body: "Build climate awareness and community-led environmental action in schools and communities.", sdg: 13 },
  { title: "Community partnerships", body: "Partner with schools, companies and international organisations to extend our reach.", sdg: 4 },
  { title: "Research & advocacy", body: "Publish evidence on educational equity in Nigeria to inform policy and investment.", sdg: 4 },
  { title: "Sustainable operations", body: "Build a well-governed, financially sustainable organisation with diversified funding.", sdg: 1 },
] as const;

/**
 * Context statistics for the "problem" section. Each must carry a source.
 * `verified: false` shows a visible “confirm before launch” marker.
 */
export const PROBLEM_STATS = [
  {
    figure: "10.5m",
    label: "children aged 5–14 are not in school in Nigeria",
    source: "UNICEF Nigeria",
    sourceUrl: "https://www.unicef.org/nigeria/education",
    verified: false,
  },
  {
    figure: "1 in 5",
    label: "of the world's out-of-school children lives in Nigeria",
    source: "UNICEF Nigeria",
    sourceUrl: "https://www.unicef.org/nigeria/education",
    verified: false,
  },
] as const;

/** Sponsorship tiers. Amounts are set by the foundation — null = not yet decided. */
export const PARTNER_TIERS = [
  {
    name: "Session Sponsor",
    amount: null as string | null,
    for: "Companies and brands wanting direct engagement with students",
    gets: ["Co-branded Xcel360 session", "Speaking slot for your team", "Post-session report: reach and feedback", "Recognition on our website and social channels"],
  },
  {
    name: "Programme Partner",
    amount: null as string | null,
    for: "Foundations and corporates funding a year of delivery",
    gets: ["Everything in Session Sponsor", "Quarterly impact reports with SDG data", "Employee mentoring & volunteering", "Recognition at Annual Presentation Day", "Logo on our partners page and impact report"],
    featured: true,
  },
  {
    name: "Founding Partner",
    amount: null as string | null,
    for: "Funders launching Poverty Reduction or Climate Action",
    gets: ["Shape the programme design and pilot", "Seat on a programme advisory group", "Co-authored evaluation and learning report", "Naming recognition for the pilot"],
  },
] as const;

/** Suggested gift amounts (major units). `funds` must describe real costs — null = to be supplied. */
export const DONATION_TIERS = {
  NGN: [
    { amount: 5000, funds: null as string | null },
    { amount: 10000, funds: null as string | null },
    { amount: 25000, funds: null as string | null },
    { amount: 50000, funds: null as string | null },
  ],
  USD: [
    { amount: 10, funds: null as string | null },
    { amount: 25, funds: null as string | null },
    { amount: 50, funds: null as string | null },
    { amount: 100, funds: null as string | null },
  ],
} as const;
