import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function CtaBand({
  title,
  body,
  primary,
  secondary,
}: {
  title: string;
  body?: string;
  primary: { label: string; href: string };
  secondary?: { label: string; href: string };
}) {
  return (
    <section className="section !py-16 md:!py-20">
      <div className="container-site">
        <div className="on-dark relative overflow-hidden rounded-xl bg-brand-800 px-6 py-12 md:px-14 md:py-16 pattern-adire">
          <div className="relative grid gap-8 md:grid-cols-[1.4fr_1fr] md:items-center">
            <div>
              <h2 className="text-white">{title}</h2>
              {body && <p className="lead mt-4 max-w-xl">{body}</p>}
            </div>
            <div className="flex flex-wrap gap-3 md:justify-end">
              <Link href={primary.href} className="btn btn-primary">
                {primary.label} <ArrowRight size={18} aria-hidden="true" />
              </Link>
              {secondary && (
                <Link href={secondary.href} className="btn btn-on-dark">
                  {secondary.label}
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
