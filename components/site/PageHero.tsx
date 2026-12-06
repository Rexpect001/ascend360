export default function PageHero({
  eyebrow,
  title,
  intro,
  children,
  tone = "sand",
}: {
  eyebrow: string;
  title: React.ReactNode;
  intro?: React.ReactNode;
  children?: React.ReactNode;
  tone?: "sand" | "dark" | "xcel";
}) {
  const dark = tone !== "sand";
  const bg =
    tone === "dark" ? "bg-brand-900 pattern-adire" : tone === "xcel" ? "bg-xcel-900 pattern-adire" : "bg-sand-100 pattern-sand";
  return (
    <section className={`${bg} ${dark ? "on-dark" : ""} relative overflow-hidden`}>
      <div className="container-site py-16 md:py-24">
        <div className="max-w-3xl">
          <p className="eyebrow mb-4">{eyebrow}</p>
          <h1 className={dark ? "text-white" : ""}>{title}</h1>
          {intro && <div className="lead mt-5">{intro}</div>}
          {children && <div className="mt-8">{children}</div>}
        </div>
      </div>
    </section>
  );
}
