import Image from "next/image";
import { Camera } from "lucide-react";
import { SHOW_PLACEHOLDERS } from "./Placeholder";

/**
 * A real photo when `src` is supplied; otherwise a tasteful patterned block
 * (and, pre-launch, a note saying which photo is needed).
 */
export default function PhotoSlot({
  src,
  alt,
  need,
  className = "",
  priority = false,
  sizes = "(min-width: 1024px) 50vw, 100vw",
  tone = "brand",
}: {
  src?: string | null;
  alt: string;
  need: string;
  className?: string;
  priority?: boolean;
  sizes?: string;
  tone?: "brand" | "xcel" | "sun";
}) {
  if (src) {
    return (
      <div className={`relative overflow-hidden bg-sand-100 ${className}`}>
        <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className="object-cover" />
      </div>
    );
  }
  const bg =
    tone === "xcel"
      ? "from-xcel-600 to-xcel-900"
      : tone === "sun"
        ? "from-sun-500 to-sun-600"
        : "from-brand-700 to-brand-900";
  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-br ${bg} pattern-adire flex items-end ${className}`}
      role="img"
      aria-label={alt}
    >
      {SHOW_PLACEHOLDERS && (
        <p className="m-3 inline-flex items-center gap-2 rounded-full bg-white/90 px-3 py-1.5 text-xs font-medium text-ink" data-needs-content="">
          <Camera size={14} aria-hidden="true" /> Photo needed: {need}
        </p>
      )}
    </div>
  );
}
