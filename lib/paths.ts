export const PATHS = {
  student: {
    slug: "student",
    label: "Student",
    title: "Join Xcel360 as a student",
    pitch: "Free sessions, scholarship guidance, AI skills and mentors — from your phone.",
    benefits: [
      "Free live sessions on scholarships, applications, AI tools and careers",
      "Reminders and links straight to your inbox",
      "A chance to be matched with a mentor",
      "Present your work at Annual Presentation Day",
      "A community of ambitious young Nigerians",
    ],
    form: "student" as const,
    cta: "Register as a student",
  },
  volunteer: {
    slug: "volunteer",
    label: "Volunteer",
    title: "Volunteer with us",
    pitch: "Give a few hours a month to help run sessions, tell our story and reach more students.",
    benefits: [
      "Help moderate and run Xcel360 sessions",
      "Build experience in content, design, events or research",
      "Flexible, remote-friendly roles",
      "Work alongside a committed, mission-driven team",
    ],
    form: "volunteer" as const,
    cta: "Apply to volunteer",
  },
  mentor: {
    slug: "mentor",
    label: "Mentor",
    title: "Become a mentor",
    pitch: "Share what you know with a young Nigerian who's where you once were.",
    benefits: [
      "Flexible — mentor virtually, from anywhere",
      "Matched with students in your field",
      "Opportunities to speak at Xcel360 sessions",
      "Clear expectations and a safeguarding code of conduct",
      "Join a network of professionals giving back",
    ],
    form: "mentor" as const,
    cta: "Apply to mentor",
  },
} as const;

export type PathKey = keyof typeof PATHS;
