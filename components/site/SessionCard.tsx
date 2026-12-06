import Link from "next/link";
import { CalendarDays, Clock, Mic, PlayCircle, ExternalLink } from "lucide-react";
import Countdown from "./Countdown";
import type { SessionItem } from "@/lib/content";

const dateFmt = new Intl.DateTimeFormat("en-NG", { weekday: "short", day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Lagos" });
const timeFmt = new Intl.DateTimeFormat("en-NG", { hour: "numeric", minute: "2-digit", timeZone: "Africa/Lagos" });

export function formatSessionDate(d: Date) {
  return `${dateFmt.format(d)} · ${timeFmt.format(d)} WAT`;
}

export default function SessionCard({
  session,
  fallbackRegistration,
  variant = "upcoming",
}: {
  session: SessionItem;
  fallbackRegistration: string | null;
  variant?: "upcoming" | "past";
}) {
  const reg = session.registrationUrl || fallbackRegistration;
  const isExternal = !!reg && /^https?:/.test(reg);
  return (
    <article className="card flex h-full flex-col p-6">
      <p className="flex items-center gap-2 text-sm font-semibold text-xcel-700">
        <CalendarDays size={16} aria-hidden="true" />
        <time dateTime={new Date(session.startsAt).toISOString()}>{formatSessionDate(new Date(session.startsAt))}</time>
      </p>
      <h3 className="mt-3 text-xl">{session.title}</h3>
      {session.description && <p className="mt-2 line-clamp-3 text-ink-soft">{session.description}</p>}
      <ul className="mt-4 space-y-1.5 text-sm text-muted">
        <li className="flex items-center gap-2"><Mic size={15} aria-hidden="true" /> {session.platform}</li>
        <li className="flex items-center gap-2"><Clock size={15} aria-hidden="true" /> {Math.round(session.durationMins / 6) / 10} hours</li>
        {session.speakers && <li>With {session.speakers}</li>}
        {variant === "past" && session.attendees ? <li>{session.attendees.toLocaleString("en-NG")} attendees</li> : null}
      </ul>
      <div className="mt-auto pt-6">
        {variant === "upcoming" ? (
          <div className="space-y-4">
            <Countdown to={new Date(session.startsAt).toISOString()} />
            {isExternal ? (
              <a href={reg!} target="_blank" rel="noopener noreferrer" className="btn btn-xcel w-full">
                Register <ExternalLink size={16} aria-hidden="true" />
              </a>
            ) : (
              <Link href={reg || "/get-involved/student"} className="btn btn-xcel w-full">
                Register
              </Link>
            )}
          </div>
        ) : session.recordingUrl ? (
          <a href={session.recordingUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 font-semibold text-xcel-700 hover:underline">
            <PlayCircle size={18} aria-hidden="true" /> Listen to the recording
          </a>
        ) : null}
      </div>
    </article>
  );
}
