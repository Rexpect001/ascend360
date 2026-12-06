import { cache } from "react";
import { prisma } from "@/lib/prisma";
import { safe } from "@/lib/safe";

/* Public-site reads. Every function degrades to an empty result if the
   database (or a not-yet-created table) is unavailable. */

export type SessionItem = {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  speakers: string | null;
  startsAt: Date;
  durationMins: number;
  platform: string;
  registrationUrl: string | null;
  recordingUrl: string | null;
  imageUrl: string | null;
  attendees: number | null;
};

export const getUpcomingSessions = cache(async (take = 3): Promise<SessionItem[]> =>
  safe(
    "sessions.upcoming",
    () =>
      prisma.xcelSession.findMany({
        where: { isPublished: true, startsAt: { gte: new Date(Date.now() - 3 * 60 * 60 * 1000) } },
        orderBy: { startsAt: "asc" },
        take,
      }),
    []
  )
);

export const getPastSessions = cache(async (take = 24): Promise<SessionItem[]> =>
  safe(
    "sessions.past",
    () =>
      prisma.xcelSession.findMany({
        where: { isPublished: true, startsAt: { lt: new Date() } },
        orderBy: { startsAt: "desc" },
        take,
      }),
    []
  )
);

export type PartnerItem = { id: string; name: string; logoUrl: string | null; websiteUrl: string | null; kind: string; description: string | null };

export const getPartners = cache(async (): Promise<PartnerItem[]> =>
  safe(
    "partners",
    () =>
      prisma.partner.findMany({
        where: { isActive: true },
        orderBy: [{ displayOrder: "asc" }, { name: "asc" }],
        select: { id: true, name: true, logoUrl: true, websiteUrl: true, kind: true, description: true },
      }),
    []
  )
);

export type DocumentItem = { id: string; title: string; category: string; year: number | null; description: string | null; fileUrl: string };

export const getDocuments = cache(async (): Promise<DocumentItem[]> =>
  safe(
    "documents",
    () =>
      prisma.document.findMany({
        where: { isPublic: true },
        orderBy: [{ category: "asc" }, { displayOrder: "asc" }, { year: "desc" }],
        select: { id: true, title: true, category: true, year: true, description: true, fileUrl: true },
      }),
    []
  )
);

export type StoryItem = {
  id: string;
  studentName: string;
  storyTitle: string;
  storyContent: string;
  imageUrl: string | null;
  outcome: string | null;
};

export const getStories = cache(async (): Promise<StoryItem[]> =>
  safe(
    "stories",
    () =>
      prisma.impactStory.findMany({
        // Only stories an admin has verified with written consent. If the column
        // does not exist yet (db push pending) this throws and we show none.
        where: { isPublished: true, consentConfirmed: true },
        orderBy: { publishedAt: "desc" },
        select: { id: true, studentName: true, storyTitle: true, storyContent: true, imageUrl: true, outcome: true },
      }),
    []
  )
);

export type TeamItem = {
  id: string;
  name: string;
  title: string;
  roleType: "TRUSTEE" | "STAFF" | "MENTOR";
  bio: string | null;
  imageUrl: string | null;
  linkedinUrl: string | null;
};

export const getTeam = cache(async (): Promise<TeamItem[]> =>
  safe(
    "team",
    () =>
      prisma.teamMember.findMany({
        where: { isActive: true },
        orderBy: [{ displayOrder: "asc" }, { name: "asc" }],
        select: { id: true, name: true, title: true, roleType: true, bio: true, imageUrl: true, linkedinUrl: true },
      }),
    []
  )
);

export type PostCard = {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  featuredImage: string | null;
  publishedAt: Date | null;
  category: { name: string; slug: string };
};

export const getLatestPosts = cache(async (take = 3): Promise<PostCard[]> =>
  safe(
    "posts.latest",
    () =>
      prisma.blogPost.findMany({
        where: { status: "PUBLISHED" },
        orderBy: { publishedAt: "desc" },
        take,
        select: {
          id: true,
          title: true,
          slug: true,
          excerpt: true,
          featuredImage: true,
          publishedAt: true,
          category: { select: { name: true, slug: true } },
        },
      }),
    []
  )
);

/** Strips HTML from rich text for excerpts / meta descriptions. */
export function plainText(html: string, max = 220): string {
  const t = html.replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
  return t.length > max ? t.slice(0, max).replace(/\s+\S*$/, "") + "…" : t;
}
