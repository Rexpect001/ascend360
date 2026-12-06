/**
 * Form definitions shared by the client (rendering) and the server
 * (validation in /api/forms/[type]). Edit a form here and both sides update.
 */

export const NG_STATES = [
  "Abia", "Adamawa", "Akwa Ibom", "Anambra", "Bauchi", "Bayelsa", "Benue", "Borno", "Cross River", "Delta",
  "Ebonyi", "Edo", "Ekiti", "Enugu", "FCT (Abuja)", "Gombe", "Imo", "Jigawa", "Kaduna", "Kano", "Katsina",
  "Kebbi", "Kogi", "Kwara", "Lagos", "Nasarawa", "Niger", "Ogun", "Ondo", "Osun", "Oyo", "Plateau", "Rivers",
  "Sokoto", "Taraba", "Yobe", "Zamfara", "Outside Nigeria",
] as const;

export type FieldType = "text" | "email" | "tel" | "url" | "select" | "textarea" | "checkboxes" | "consent";

export type FormField = {
  name: string;
  label: string;
  type: FieldType;
  required?: boolean;
  options?: readonly string[];
  hint?: string;
  placeholder?: string;
  autoComplete?: string;
  maxLength?: number;
  /** Render at half width on larger screens */
  half?: boolean;
};

export type FormType = "student" | "volunteer" | "mentor" | "partner" | "contact";

export type FormDef = {
  type: FormType;
  title: string;
  /** Used in emails: "We've received your {noun}" */
  noun: string;
  submitLabel: string;
  /** Maps to the InquiryType enum on contact_submissions */
  inquiryType: "STUDENT" | "VOLUNTEER" | "MENTOR" | "PARTNER" | "MEDIA" | "OTHER";
  success: string;
  fields: FormField[];
};

const CONSENT: FormField = {
  name: "consent",
  type: "consent",
  required: true,
  label: "I agree that The AJ Foundation may store these details and contact me about this application, as described in the privacy policy.",
};

const NAME: FormField = { name: "name", label: "Full name", type: "text", required: true, autoComplete: "name", maxLength: 120, half: true };
const EMAIL: FormField = { name: "email", label: "Email address", type: "email", required: true, autoComplete: "email", maxLength: 200, half: true };
const PHONE = (required = false): FormField => ({
  name: "phone",
  label: required ? "Phone / WhatsApp" : "Phone / WhatsApp (optional)",
  type: "tel",
  required,
  autoComplete: "tel",
  placeholder: "+234…",
  maxLength: 30,
  half: true,
});

export const FORMS: Record<FormType, FormDef> = {
  student: {
    type: "student",
    title: "Register for Xcel360",
    noun: "Xcel360 registration",
    submitLabel: "Register",
    inquiryType: "STUDENT",
    success:
      "You're registered! We'll email you the session details and link. Follow us on X so you don't miss the Space when it goes live.",
    fields: [
      NAME,
      EMAIL,
      PHONE(false),
      { name: "state", label: "State", type: "select", required: true, options: NG_STATES, half: true },
      {
        name: "level",
        label: "Current level",
        type: "select",
        required: true,
        options: ["Secondary school", "Recent school leaver", "Undergraduate", "Graduate / NYSC", "Postgraduate", "Working professional", "Other"],
        half: true,
      },
      { name: "institution", label: "School or university (optional)", type: "text", maxLength: 160, half: true },
      {
        name: "interests",
        label: "What do you want help with?",
        type: "checkboxes",
        required: true,
        options: ["Finding scholarships", "Writing applications & essays", "AI tools & digital skills", "Career guidance", "A mentor"],
      },
      { name: "xHandle", label: "X (Twitter) handle (optional)", type: "text", placeholder: "@yourhandle", maxLength: 40, half: true },
      {
        name: "heardFrom",
        label: "How did you hear about us?",
        type: "select",
        options: ["X (Twitter)", "Instagram", "LinkedIn", "WhatsApp", "A friend", "My school", "Other"],
        half: true,
      },
      CONSENT,
    ],
  },

  volunteer: {
    type: "volunteer",
    title: "Volunteer application",
    noun: "volunteer application",
    submitLabel: "Send application",
    inquiryType: "VOLUNTEER",
    success: "Thank you for offering your time! Our team will review your application and get back to you.",
    fields: [
      NAME,
      EMAIL,
      PHONE(true),
      { name: "state", label: "Where are you based?", type: "select", required: true, options: NG_STATES, half: true },
      {
        name: "roles",
        label: "How would you like to help?",
        type: "checkboxes",
        required: true,
        options: ["Session facilitation & moderation", "Social media & content", "Design & video", "Events & logistics", "Student outreach", "Research & grant writing", "Web & tech"],
      },
      { name: "hours", label: "Time you can give each month", type: "select", required: true, options: ["2–4 hours", "5–10 hours", "10+ hours"], half: true },
      { name: "linkedin", label: "LinkedIn profile (optional)", type: "url", maxLength: 300, half: true, placeholder: "https://linkedin.com/in/…" },
      { name: "experience", label: "Tell us about relevant experience and why you want to volunteer", type: "textarea", required: true, maxLength: 2000 },
      CONSENT,
    ],
  },

  mentor: {
    type: "mentor",
    title: "Mentor application",
    noun: "mentor application",
    submitLabel: "Apply to mentor",
    inquiryType: "MENTOR",
    success: "Thank you! We'll review your application and arrange a short introductory call.",
    fields: [
      NAME,
      EMAIL,
      { name: "role", label: "Current role and organisation", type: "text", required: true, maxLength: 200, half: true },
      {
        name: "field",
        label: "Field",
        type: "select",
        required: true,
        options: ["Technology & AI", "Engineering", "Medicine & health", "Law", "Business & finance", "Academia & research", "Public sector & policy", "Development & NGOs", "Creative industries", "Other"],
        half: true,
      },
      { name: "years", label: "Years of experience", type: "select", required: true, options: ["2–5", "6–10", "11–20", "20+"], half: true },
      { name: "linkedin", label: "LinkedIn profile", type: "url", required: true, maxLength: 300, half: true, placeholder: "https://linkedin.com/in/…" },
      {
        name: "scholarshipAlum",
        label: "Are you a scholarship alumnus/alumna?",
        type: "select",
        options: ["Yes", "No", "Prefer not to say"],
        half: true,
      },
      { name: "hours", label: "Time you can give each month", type: "select", required: true, options: ["1–2 hours", "3–5 hours", "5+ hours"], half: true },
      { name: "help", label: "How could you help students?", type: "textarea", required: true, maxLength: 2000 },
      {
        name: "safeguarding",
        type: "consent",
        required: true,
        label: "I agree to follow The AJ Foundation's safeguarding policy and code of conduct when working with students, including that many are under 18.",
      },
      CONSENT,
    ],
  },

  partner: {
    type: "partner",
    title: "Partnership enquiry",
    noun: "partnership enquiry",
    submitLabel: "Send enquiry",
    inquiryType: "PARTNER",
    success: "Thank you for your interest in partnering with us. A member of our partnerships team will be in touch.",
    fields: [
      NAME,
      EMAIL,
      { name: "organization", label: "Organisation", type: "text", required: true, autoComplete: "organization", maxLength: 200, half: true },
      { name: "jobTitle", label: "Your role", type: "text", maxLength: 120, half: true },
      {
        name: "orgType",
        label: "Organisation type",
        type: "select",
        required: true,
        options: ["Company / corporate", "Foundation / grant-maker", "NGO / non-profit", "University / school", "Government / multilateral", "Media", "Other"],
        half: true,
      },
      PHONE(false),
      {
        name: "interests",
        label: "Areas of interest",
        type: "checkboxes",
        required: true,
        options: ["Sponsor Xcel360 sessions", "Fund a programme", "Fund scholarships", "Employee volunteering / mentoring", "In-kind support", "Research & data partnership", "Co-hosted event"],
      },
      {
        name: "budget",
        label: "Indicative budget (optional)",
        type: "select",
        options: ["Not sure yet", "Under ₦1m", "₦1m–₦5m", "₦5m–₦20m", "Over ₦20m", "International grant (USD/GBP/EUR)"],
        half: true,
      },
      { name: "message", label: "Tell us what you have in mind", type: "textarea", required: true, maxLength: 3000 },
      CONSENT,
    ],
  },

  contact: {
    type: "contact",
    title: "Send us a message",
    noun: "message",
    submitLabel: "Send message",
    inquiryType: "OTHER",
    success: "Thanks for getting in touch — we've received your message.",
    fields: [
      NAME,
      EMAIL,
      {
        name: "topic",
        label: "What is this about?",
        type: "select",
        required: true,
        options: ["General question", "Xcel360 / students", "Volunteering", "Partnership", "Media", "Donations", "Other"],
      },
      { name: "message", label: "Message", type: "textarea", required: true, maxLength: 4000 },
      CONSENT,
    ],
  },
};

export const TOPIC_TO_INQUIRY: Record<string, FormDef["inquiryType"]> = {
  "Xcel360 / students": "STUDENT",
  Volunteering: "VOLUNTEER",
  Partnership: "PARTNER",
  Media: "MEDIA",
};
