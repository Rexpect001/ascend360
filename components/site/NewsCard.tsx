import Link from "next/link";
import Image from "next/image";
import type { PostCard } from "@/lib/content";

const fmt = new Intl.DateTimeFormat("en-NG", { day: "numeric", month: "short", year: "numeric" });

export default function NewsCard({ post }: { post: PostCard }) {
  return (
    <article className="card card-hover group relative flex h-full flex-col overflow-hidden">
      <div className="relative aspect-[16/9] bg-sand-100 pattern-sand">
        {post.featuredImage && (
          <Image src={post.featuredImage} alt="" fill sizes="(min-width: 1024px) 33vw, 100vw" className="object-cover" />
        )}
      </div>
      <div className="flex flex-1 flex-col p-6">
        <p className="text-xs font-bold uppercase tracking-wider text-sun-700">{post.category.name}</p>
        <h3 className="mt-2 text-xl leading-snug">
          <Link href={`/news/${post.slug}`} className="after:absolute after:inset-0">
            {post.title}
          </Link>
        </h3>
        {post.excerpt && <p className="mt-2 line-clamp-3 text-ink-soft">{post.excerpt}</p>}
        {post.publishedAt && (
          <time className="mt-auto pt-4 text-sm text-muted" dateTime={new Date(post.publishedAt).toISOString()}>
            {fmt.format(new Date(post.publishedAt))}
          </time>
        )}
      </div>
    </article>
  );
}
