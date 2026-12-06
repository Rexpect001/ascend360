// Branded 404 for URLs that match no route at all. Needed because the app has
// separate root layouts for (public) and (admin), so there is no shared layout
// to wrap a normal not-found.tsx. Enabled via experimental.globalNotFound.
import "./globals.css";
import { Fraunces, Inter } from "next/font/google";
import type { Metadata } from "next";
import Header from "@/components/site/Header";
import Footer from "@/components/site/Footer";
import NotFoundContent from "./(public)/not-found";
import { ORG } from "@/lib/site";

const display = Fraunces({ subsets: ["latin"], variable: "--font-heading", display: "swap", axes: ["opsz"] });
const body = Inter({ subsets: ["latin"], variable: "--font-body", display: "swap" });

export const metadata: Metadata = {
  title: `Page not found | ${ORG.brand}`,
  robots: { index: false, follow: true },
};

export default function GlobalNotFound() {
  return (
    <html lang="en-NG" className={`${display.variable} ${body.variable}`}>
      <body className="flex min-h-screen flex-col">
        <Header />
        <main id="main-content" className="flex-1" tabIndex={-1}>
          <NotFoundContent />
        </main>
        <Footer />
      </body>
    </html>
  );
}
