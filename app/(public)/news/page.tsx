import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { safe } from "@/lib/safe";
import { pageMeta } from "@/lib/seo";
import PageHero from "@/components/site/PageHero";
import NewsCard from "@/components/site/NewsCard";
import Placeholder from "@/components/site/Placeholder";

export const dynamic = "force-dynamic";

export const metadata = pageMeta({
  title: "News & stories",
  description: "Xcel360 session recaps, scholarship wins, student stories and announcements from The AJ Foundation.",
  path: "/news",
});

const PAGE_SIZE = 9;

type Props = { searchParams: Promise<{ category?: string; page?: string }> };

export default async function NewsPage({ searchParams }: Props) {
  const sp = await searchParams;
  const category = sp.category || undefined;
  const page = Math.max(1, Number(sp.page) || 1);
  const where = { status: "PUBLISHED" as const, ...(category ? { category: { slug: category } } : {}) };

  const [posts, total, categories] = await Promise.all([
    safe(
      "news.list",
      () =>
        prisma.blogPost.findMany({
          where,
          orderBy: { publishedAt: "desc" },
          skip: (page - 1) * PAGE_SIZE,
          take: PAGE_SIZE,
          select: { id: true, title: true, slug: true, excerpt: true, featuredImage: true, publishedAt: true, category: { select: { name: true, slug: true } } },
        }),
      []
    ),
    safe("news.count", () => prisma.blogPost.count({ where }), 0),
    safe(
      "news.categories",
      () =>
        prisma.category.findMany({
          where: { posts: { some: { status: "PUBLISHED" } } },
          orderBy: { name: "asc" },
          select: { name: true, slug: true },
        }),
      []
    ),
  ]);
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const qs = (p: number) => `/news?${new URLSearchParams({ ...(category ? { category } : {}), ...(p > 1 ? { page: String(p) } : {}) })}`;

  return (
    <>
      <PageHero eyebrow="News & stories" title="What's happening at The AJ Foundation" intro="Session recaps, scholarship wins, grant news and stories from our community." />
      <section className="section !pt-10">
        <div className="container-site">
          {categories.length > 0 && (
            <nav aria-label="Filter by category" className="mb-10">
              <ul className="flex flex-wrap gap-2">
                <li>
                  <Link href="/news" aria-current={!category ? "page" : undefined} className={`btn btn-sm ${!category ? "btn-brand" : "btn-outline"}`}>All</Link>
                </li>
                {categories.map((c) => (
                  <li key={c.slug}>
                    <Link
                      href={`/news?category=${c.slug}`}
                      aria-current={category === c.slug ? "page" : undefined}
                      className={`btn btn-sm ${category === c.slug ? "btn-brand" : "btn-outline"}`}
                    >
                      {c.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          )}
          {posts.length ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {posts.map((p) => <NewsCard key={p.id} post={p} />)}
            </div>
          ) : (
            <Placeholder>No published posts yet. Write news in Admin → Blog Posts (session recaps, scholarship wins, grant announcements).</Placeholder>
          )}
          {pages > 1 && (
            <nav aria-label="Pagination" className="mt-12 flex items-center justify-center gap-3">
              {page > 1 && <Link href={qs(page - 1)} className="btn btn-sm btn-outline" rel="prev">Newer</Link>}
              <span className="text-sm text-muted">Page {page} of {pages}</span>
              {page < pages && <Link href={qs(page + 1)} className="btn btn-sm btn-outline" rel="next">Older</Link>}
            </nav>
          )}
        </div>
      </section>
    </>
  );
}
