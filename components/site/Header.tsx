"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, Menu, X, Heart } from "lucide-react";
import Logo from "./Logo";
import { NAV } from "@/lib/site";

export default function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  // Close the mobile menu on navigation (derived during render, no effect needed).
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(href + "/"));

  return (
    <header className="sticky top-0 z-50 border-b border-line/80 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/85">
      <div className="container-site flex h-[4.5rem] items-center justify-between gap-2 sm:gap-4">
        <Link href="/" aria-label="The AJ Foundation — home" className="min-w-0 rounded-md">
          <Logo />
        </Link>

        <nav aria-label="Main" className="hidden xl:block">
          <ul className="flex items-center gap-0.5">
            {NAV.map((item) =>
              "children" in item ? (
                <li key={item.href} className="group relative">
                  <Link
                    href={item.href}
                    aria-current={isActive(item.href) ? "page" : undefined}
                    className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-2 text-[0.9375rem] font-medium transition-colors hover:bg-sand-100 ${
                      isActive(item.href) ? "text-brand-700" : "text-ink"
                    }`}
                  >
                    {item.label}
                    <ChevronDown size={15} aria-hidden="true" />
                  </Link>
                  <ul className="invisible absolute left-0 top-full w-56 translate-y-1 rounded-md border border-line bg-white p-2 opacity-0 shadow-card transition group-hover:visible group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100">
                    {item.children.map((c) => (
                      <li key={c.href}>
                        <Link
                          href={c.href}
                          aria-current={pathname === c.href ? "page" : undefined}
                          className="block rounded-sm px-3 py-2 text-[0.9375rem] text-ink hover:bg-sand-100"
                        >
                          {c.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </li>
              ) : (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={isActive(item.href) ? "page" : undefined}
                    className={`whitespace-nowrap rounded-full px-2.5 py-2 text-[0.9375rem] font-medium transition-colors hover:bg-sand-100 ${
                      isActive(item.href) ? "text-brand-700" : "text-ink"
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              )
            )}
          </ul>
        </nav>

        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          <Link href="/partner" className="btn btn-sm btn-outline hidden md:inline-flex xl:hidden 2xl:inline-flex whitespace-nowrap">
            Partner with us
          </Link>
          <Link href="/donate" className="btn btn-sm btn-primary">
            <Heart size={16} aria-hidden="true" className="hidden sm:block" /> Donate
          </Link>
          <button
            type="button"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full text-ink hover:bg-sand-100 xl:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {open && (
        <nav id="mobile-nav" aria-label="Mobile" className="xl:hidden fixed inset-x-0 top-[4.5rem] bottom-0 overflow-y-auto bg-white border-t border-line">
          <ul className="container-site py-4">
            {NAV.map((item) => (
              <li key={item.href} className="border-b border-line/70">
                <Link
                  href={item.href}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  className="block py-4 text-lg font-semibold text-ink"
                >
                  {item.label}
                </Link>
                {"children" in item && (
                  <ul className="pb-3 pl-4">
                    {item.children.slice(1).map((c) => (
                      <li key={c.href}>
                        <Link href={c.href} className="block py-2.5 text-ink-soft">
                          {c.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
            <li className="flex flex-col gap-3 pt-6">
              <Link href="/programs/xcel360#register" className="btn btn-xcel">Register for Xcel360</Link>
              <Link href="/partner" className="btn btn-outline">Partner with us</Link>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
