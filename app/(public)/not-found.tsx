import Link from "next/link";

export default function NotFound() {
  return (
    <section className="section">
      <div className="container-site max-w-2xl text-center">
        <p className="eyebrow justify-center">Error 404</p>
        <h1 className="mt-4">We can&apos;t find that page.</h1>
        <p className="lead mt-4">It may have moved when we became The AJ Foundation. Try one of these instead:</p>
        <ul className="mt-8 flex flex-wrap justify-center gap-3">
          <li><Link href="/" className="btn btn-primary">Home</Link></li>
          <li><Link href="/programs/xcel360" className="btn btn-outline">Xcel360</Link></li>
          <li><Link href="/news" className="btn btn-outline">News</Link></li>
          <li><Link href="/contact" className="btn btn-outline">Contact</Link></li>
        </ul>
      </div>
    </section>
  );
}
