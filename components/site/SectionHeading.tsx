export default function SectionHeading({
  eyebrow,
  title,
  intro,
  align = "left",
  className = "",
  as: H = "h2",
}: {
  eyebrow?: string;
  title: React.ReactNode;
  intro?: React.ReactNode;
  align?: "left" | "center";
  className?: string;
  as?: "h1" | "h2";
}) {
  return (
    <div className={`${align === "center" ? "text-center mx-auto" : ""} max-w-3xl ${className}`}>
      {eyebrow && <p className={`eyebrow mb-4 ${align === "center" ? "justify-center" : ""}`}>{eyebrow}</p>}
      <H>{title}</H>
      {intro && <div className="lead mt-5">{intro}</div>}
    </div>
  );
}
