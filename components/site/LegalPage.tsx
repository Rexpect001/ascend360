import Placeholder from "./Placeholder";

export default function LegalPage({ title, updated, children }: { title: string; updated: string; children: React.ReactNode }) {
  return (
    <>
      <section className="bg-sand-100 pattern-sand">
        <div className="container-site max-w-4xl py-14">
          <p className="eyebrow mb-3">Legal</p>
          <h1>{title}</h1>
          <p className="mt-3 text-muted">Last updated: {updated}</p>
        </div>
      </section>
      <div className="container-site max-w-4xl py-12">
        <Placeholder className="mb-8">Draft for review — please have this checked by a Nigerian lawyer before launch.</Placeholder>
        <div className="prose prose-lg">{children}</div>
      </div>
    </>
  );
}
