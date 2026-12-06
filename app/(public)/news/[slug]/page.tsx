import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, Calendar, Clock } from "lucide-react";
import NewsCard from "@/components/site/NewsCard";
import { JsonLd } from "@/lib/seo";
import { ORG, SITE_URL } from "@/lib/site";
import { prisma } from "@/lib/prisma";
import { formatDate, estimateReadTime } from "@/lib/utils";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await prisma.blogPost.findUnique({
    where: { slug, status: "PUBLISHED" },
    select: { title: true, excerpt: true, featuredImage: true },
  });

  if (!post) return { title: "Post Not Found" };

  return {
    title: post.title,
    description: post.excerpt || undefined,
    alternates: { canonical: `${SITE_URL}/news/${slug}` },
    openGraph: {
      type: "article",
      url: `${SITE_URL}/news/${slug}`,
      title: post.title,
      description: post.excerpt || undefined,
      images: post.featuredImage ? [post.featuredImage] : [],
    },
  };
}

async function getPost(slug: string) {
  const post = await prisma.blogPost.findUnique({
    where: { slug, status: "PUBLISHED" },
    include: {
      author: { select: { name: true } },
      category: { select: { name: true, slug: true } },
    },
  });

  if (!post) return null;

  const related = await prisma.blogPost.findMany({
    where: {
      status: "PUBLISHED",
      categoryId: post.categoryId,
      NOT: { id: post.id },
    },
    select: {
      id: true,
      title: true,
      slug: true,
      excerpt: true,
      featuredImage: true,
      publishedAt: true,
      content: true,
      category: { select: { name: true } },
    },
    orderBy: { publishedAt: "desc" },
    take: 3,
  });

  return { post, related };
}

export default async function NewsPostPage({ params }: Props) {
  const { slug } = await params;
  const data = await getPost(slug);

  if (!data) notFound();
  const { post, related } = data;
  const url = `${SITE_URL}/news/${post.slug}`;

  const articleLd = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: post.title,
    datePublished: post.publishedAt?.toISOString(),
    dateModified: post.updatedAt.toISOString(),
    author: { "@type": "Organization", name: ORG.brand },
    publisher: { "@type": "NGO", name: ORG.brand, logo: { "@type": "ImageObject", url: `${SITE_URL}/icon.svg` } },
    mainEntityOfPage: url,
    ...(post.featuredImage ? { image: [post.featuredImage] } : {}),
  };

  return (
    <>
      <JsonLd data={articleLd} />
      <article>
        <header className="bg-sand-100 pattern-sand">
          <div className="container-site max-w-4xl py-12 md:py-16">
            <Link href="/news" className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted hover:text-ink">
              <ArrowLeft size={16} aria-hidden="true" /> All news
            </Link>
            <p className="mt-6">
              <Link href={`/news?category=${post.category.slug}`} className="eyebrow">{post.category.name}</Link>
            </p>
            <h1 className="mt-3">{post.title}</h1>
            <p className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted">
              {post.publishedAt && (
                <span className="inline-flex items-center gap-1.5"><Calendar size={15} aria-hidden="true" /> <time dateTime={post.publishedAt.toISOString()}>{formatDate(post.publishedAt)}</time></span>
              )}
              <span className="inline-flex items-center gap-1.5"><Clock size={15} aria-hidden="true" /> {estimateReadTime(post.content.replace(/<[^>]+>/g, " "))} min read</span>
              <span>By {post.author.name}</span>
            </p>
          </div>
        </header>
        {post.featuredImage && (
          <div className="container-site max-w-5xl -mb-4 mt-8">
            <div className="relative aspect-[16/9] overflow-hidden rounded-xl">
              <Image src={post.featuredImage} alt="" fill priority sizes="(min-width: 1024px) 1000px, 100vw" className="object-cover" />
            </div>
          </div>
        )}
        <div className="container-site max-w-4xl py-12">
          <div className="prose prose-lg mx-auto" dangerouslySetInnerHTML={{ __html: post.content }} />
          <div className="mx-auto mt-12 flex max-w-[68ch] flex-wrap items-center gap-3 border-t border-line pt-6">
            <span className="text-sm font-semibold text-ink">Share:</span>
            <a className="btn btn-sm btn-outline" target="_blank" rel="noopener noreferrer" href={`https://x.com/intent/post?text=${encodeURIComponent(post.title)}&url=${encodeURIComponent(url)}`}>X</a>
            <a className="btn btn-sm btn-outline" target="_blank" rel="noopener noreferrer" href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`}>LinkedIn</a>
            <a className="btn btn-sm btn-outline" target="_blank" rel="noopener noreferrer" href={`https://wa.me/?text=${encodeURIComponent(`${post.title} ${url}`)}`}>WhatsApp</a>
          </div>
        </div>
      </article>

      {related.length > 0 && (
        <section className="section bg-sand-50 !py-14" aria-labelledby="related-h">
          <div className="container-site">
            <h2 id="related-h" className="mb-8">More like this</h2>
            <div className="grid gap-6 md:grid-cols-3">
              {related.map((r) => (
                <NewsCard key={r.id} post={{ ...r, category: { name: r.category.name, slug: post.category.slug } }} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
