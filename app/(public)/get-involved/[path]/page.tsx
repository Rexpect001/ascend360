import Link from "next/link";
import { notFound } from "next/navigation";
import { Check, ArrowLeft } from "lucide-react";
import { PATHS, type PathKey } from "@/lib/paths";
import { pageMeta } from "@/lib/seo";
import PageHero from "@/components/site/PageHero";
import ApplicationForm from "@/components/forms/ApplicationForm";

type Props = { params: Promise<{ path: string }> };

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: Props) {
  const { path } = await params;
  const p = PATHS[path as PathKey];
  if (!p) return {};
  return pageMeta({ title: p.title, description: p.pitch, path: `/get-involved/${p.slug}` });
}

export default async function PathPage({ params }: Props) {
  const { path } = await params;
  const p = PATHS[path as PathKey];
  if (!p) notFound();

  return (
    <>
      <PageHero eyebrow={`Get involved · ${p.label}`} title={p.title} intro={p.pitch} tone={p.slug === "student" ? "xcel" : "sand"} />
      <section className="section">
        <div className="container-site grid gap-12 lg:grid-cols-[1fr_1.5fr]">
          <aside>
            <Link href="/get-involved" className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted hover:text-ink">
              <ArrowLeft size={16} aria-hidden="true" /> All ways to get involved
            </Link>
            <h2 className="mt-6 text-2xl">What you get</h2>
            <ul className="mt-5 space-y-3">
              {p.benefits.map((b) => (
                <li key={b} className="flex gap-3"><Check size={20} className="mt-0.5 shrink-0 text-success" aria-hidden="true" /> {b}</li>
              ))}
            </ul>
            {p.slug === "mentor" && (
              <p className="mt-6 rounded-md bg-sand-100 p-4 text-sm">
                Many of our students are under 18. All mentors agree to our <Link href="/transparency#policies" className="link">safeguarding policy and code of conduct</Link>.
              </p>
            )}
            {p.slug === "student" && (
              <p className="mt-6 rounded-md bg-xcel-50 p-4 text-sm">
                Want the full picture first? <Link href="/programs/xcel360" className="link">Read about Xcel360</Link>.
              </p>
            )}
          </aside>
          <ApplicationForm type={p.form} />
        </div>
      </section>
    </>
  );
}
