import Image from "next/image";
import { Quote } from "lucide-react";

export default function Testimonial({
  quote,
  name,
  detail,
  imageUrl,
}: {
  quote: string;
  name: string;
  detail?: string | null;
  imageUrl?: string | null;
}) {
  return (
    <figure className="card p-8 md:p-10 h-full flex flex-col">
      <Quote size={32} className="text-sun-500" aria-hidden="true" />
      <blockquote className="mt-4 flex-1 font-display text-xl md:text-2xl leading-snug text-ink">
        &ldquo;{quote}&rdquo;
      </blockquote>
      <figcaption className="mt-6 flex items-center gap-4">
        {imageUrl ? (
          <Image src={imageUrl} alt="" width={56} height={56} className="h-14 w-14 rounded-full object-cover" />
        ) : (
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-100 font-display text-xl font-semibold text-brand-700" aria-hidden="true">
            {name.charAt(0)}
          </span>
        )}
        <span>
          <span className="block font-semibold text-ink">{name}</span>
          {detail && <span className="block text-sm text-muted">{detail}</span>}
        </span>
      </figcaption>
    </figure>
  );
}
