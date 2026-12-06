import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";
import { SITE_URL, PROGRAMS } from "@/lib/site";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const page = (path: string, priority: number, changeFrequency: "weekly" | "monthly" | "yearly" = "monthly") => ({
    url: `${SITE_URL}${path}`,
    lastModified: now,
    changeFrequency,
    priority,
  });

  const staticPages: MetadataRoute.Sitemap = [
    page("", 1, "weekly"),
    page("/about", 0.9),
    page("/programs", 0.9),
    ...PROGRAMS.map((p) => page(p.href, p.slug === "xcel360" ? 0.9 : 0.7, p.slug === "xcel360" ? "weekly" : "monthly")),
    page("/impact", 0.8),
    page("/team", 0.7),
    page("/get-involved", 0.8),
    page("/get-involved/student", 0.7),
    page("/get-involved/volunteer", 0.6),
    page("/get-involved/mentor", 0.6),
    page("/partner", 0.8),
    page("/donate", 0.8),
    page("/transparency", 0.8),
    page("/news", 0.7, "weekly"),
    page("/contact", 0.5),
    page("/privacy-policy", 0.2, "yearly"),
    page("/terms-of-service", 0.2, "yearly"),
  ];

  let posts: MetadataRoute.Sitemap = [];
  try {
    const rows = await prisma.blogPost.findMany({ where: { status: "PUBLISHED" }, select: { slug: true, updatedAt: true } });
    posts = rows.map((p) => ({ url: `${SITE_URL}/news/${p.slug}`, lastModified: p.updatedAt, changeFrequency: "monthly" as const, priority: 0.6 }));
  } catch {
    /* DB unavailable — static pages only */
  }
  return [...staticPages, ...posts];
}
