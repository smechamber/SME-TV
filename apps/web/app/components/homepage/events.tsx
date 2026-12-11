
import Link from 'next/link';
import type { EventItem } from '../../home-data';
import EventCard from '../EventCard';
import ProgressiveImage from '../ProgressiveImage';
import { mixedImage } from './helpers';

/* ---------------------------------
   Event Date Formatter
---------------------------------- */

function formatEventDate(date: EventItem['startsAt']) {
  return new Date(date).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

/* ---------------------------------
   Calendar Icon
---------------------------------- */

function CalendarIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="shrink-0"
      aria-hidden="true"
    >
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M16 3v4M8 3v4M3 10h18" />
    </svg>
  );
}

/* ---------------------------------
   Location Icon
---------------------------------- */

function LocationIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="shrink-0"
      aria-hidden="true"
    >
      <path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" />
      <circle cx="12" cy="10" r="2.5" />
    </svg>
  );
}

/* ---------------------------------
   Reusable Homepage Event Card
---------------------------------- */

function HomepageEventCard({
  item,
}: {
  item: EventItem;
}) {
  const image = mixedImage(item);

  return (
    <article
      className="
        group flex h-full flex-col
        overflow-hidden rounded-xl
        border border-slate-200 bg-white
        transition-all duration-200
        md:rounded-2xl md:shadow-sm
        md:hover:border-[#d8d3f2]
        md:hover:shadow-md
      "
    >
      {/* Event Image */}

      <a
        href={item.clickUrl}
        aria-label={item.title}
        className="
          relative block aspect-video
          w-full overflow-hidden
          bg-slate-100 md:aspect-auto md:h-48
        "
      >
        {image ? (
          <ProgressiveImage
            src={image}
            alt=""
            className="absolute inset-0 h-full w-full"
            imageClassName="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-[#1e1b4b] to-[#37306b]">
            <span className="text-xl font-black uppercase tracking-widest text-white">
              SME <span className="text-pink-400">TV</span>
            </span>
          </div>
        )}
      </a>

      {/* Event Content */}

      <div className="flex flex-1 flex-col p-3.5 md:p-5">
        <div className="flex-1 space-y-2">

          {/* Category & Date */}

          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5">
            <span className="text-[10px] font-bold uppercase tracking-wide text-[#d92867]">
              {item.tag || 'Business Event'}
            </span>

            <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
              <CalendarIcon />
              {formatEventDate(item.startsAt)}
            </span>
          </div>

          {/* Event Title */}

          <h3
            className="
              line-clamp-3 text-[16px]
              font-semibold leading-snug
              text-[#1e1b4b]
              transition-colors
              group-hover:text-[#d92867]
              md:text-lg md:font-bold
            "
          >
            <a href={item.clickUrl}>
              {item.title}
            </a>
          </h3>

          {/* Location */}

          {item.location && (
            <div className="flex items-start gap-1.5 text-[11px] font-medium text-slate-500 md:text-xs">
              <LocationIcon />

              <span className="min-w-0">
                {item.location}
              </span>
            </div>
          )}

          {/* Description */}

          {item.description && (
            <p className="line-clamp-2 text-xs leading-relaxed text-slate-500 md:text-sm">
              {item.description}
            </p>
          )}
        </div>

        {/* Card Footer */}

        <div className="mt-3 border-t border-slate-100 pt-3 md:mt-4 md:pt-4">
          <a
            href={item.clickUrl}
            className="
              flex items-center justify-between
              gap-3 text-xs font-semibold
              text-[#1e1b4b]
              transition-colors
              hover:text-[#d92867]
            "
          >
            <span>Event Details &amp; Registration</span>

            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="shrink-0 transition-transform group-hover:translate-x-0.5"
              aria-hidden="true"
            >
              <path d="M7 17 17 7M7 7h10v10" />
            </svg>
          </a>
        </div>
      </div>
    </article>
  );
}

/* ---------------------------------
   Upcoming Events
---------------------------------- */

export function UpcomingEventCards({
  items,
}: {
  items: EventItem[];
}) {
  if (!items.length) return null;

  return (
    <section
      className="space-y-3 md:space-y-5"
      aria-labelledby="upcoming-events"
    >
      {/* Section Header */}

      <div className="flex items-center justify-between gap-3 border-b border-slate-200 pb-3 md:gap-4 md:pb-4">
        <div className="flex min-w-0 items-center gap-2">
          <span className="h-5 w-1 shrink-0 rounded-full bg-[#d92867] md:hidden" />

          <h2
            id="upcoming-events"
            className="text-lg font-bold text-[#1e1b4b] md:text-2xl"
          >
            Upcoming Events
          </h2>
        </div>

        <Link
          href="/events"
          className="shrink-0 text-xs font-semibold text-[#1e1b4b] transition-colors hover:text-[#d92867] md:text-sm"
        >
          View All <span aria-hidden="true">→</span>
        </Link>
      </div>

      {/* Mobile Cards */}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:hidden">
        {items.slice(0, 3).map((event) => (
          <HomepageEventCard
            item={event}
            key={event.id}
          />
        ))}
      </div>

      {/* Existing Desktop Cards */}

      <div className="hidden gap-6 md:grid md:grid-cols-2 lg:grid-cols-3">
        {items.slice(0, 3).map((event) => (
          <EventCard
            item={event}
            key={event.id}
          />
        ))}
      </div>
    </section>
  );
}

/* ---------------------------------
   Business Events & Opportunities
---------------------------------- */

export function EventCards({
  items,
}: {
  items: EventItem[];
}) {
  if (!items.length) return null;

  return (
    <section className="space-y-3 md:space-y-6">

      {/* Section Header */}

      <div className="flex items-center justify-between gap-3 border-b border-slate-200 pb-3 md:flex-wrap md:gap-4 md:pb-4">
        <div className="flex min-w-0 items-center gap-2">
          <span className="h-5 w-1 shrink-0 rounded-full bg-[#d92867] md:hidden" />

          <div className="min-w-0">
            <small className="hidden text-[10px] font-black uppercase tracking-widest text-[#d92867] md:block">
              SME TV EVENTS
            </small>

            <h2 className="text-lg font-bold leading-tight text-[#1e1b4b] md:text-2xl">
              Business Events &amp; Opportunities
            </h2>
          </div>
        </div>

        <Link
          href="/events"
          className="shrink-0 text-xs font-semibold text-[#1e1b4b] transition-colors hover:text-[#d92867] md:font-bold md:uppercase md:tracking-wider"
        >
          <span className="md:hidden">
            View All →
          </span>

          <span className="hidden md:inline">
            Full Calendar →
          </span>
        </Link>
      </div>

      {/* Same Event Card Design */}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 md:gap-6">
        {items.map((event) => (
          <HomepageEventCard
            item={event}
            key={event.id}
          />
        ))}
      </div>
    </section>
  );
}

/* ---------------------------------
   Featured Event Lead
---------------------------------- */

export function MixedEventLead({
  item,
}: {
  item: EventItem;
}) {
  const image = mixedImage(item);

  return (
    <article
      className="
        group relative flex flex-col
        justify-between overflow-hidden
        rounded-xl border border-slate-200
        bg-white
        md:min-h-[500px]
        md:rounded-2xl md:border-0
        md:bg-[#1e1b4b] md:p-8
        md:text-white md:shadow-md
      "
    >
      {/* Mobile Featured Image */}

      <a
        href={item.clickUrl}
        aria-label={item.title}
        className="relative block aspect-video w-full overflow-hidden bg-[#1e1b4b] md:hidden"
      >
        {image ? (
          <ProgressiveImage
            src={image}
            alt=""
            className="absolute inset-0 h-full w-full"
            imageClassName="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-[#1e1b4b] to-[#37306b]">
            <span className="text-xl font-black uppercase tracking-widest text-white">
              SME <span className="text-pink-400">TV</span>
            </span>
          </div>
        )}
      </a>

      {/* Featured Event Content */}

      <div className="space-y-2.5 p-4 md:space-y-0 md:p-0">
        <span
          className="
            inline-block text-[10px]
            font-bold uppercase tracking-wide
            text-[#d92867]
            md:rounded md:bg-[#e11d48]
            md:px-3 md:py-1
            md:font-black md:tracking-widest
            md:text-white
          "
        >
          {item.tag || 'Event'}
        </span>

        <h1
          className="
            text-xl font-bold leading-tight
            text-[#1e1b4b]
            md:mt-5 md:text-4xl
            md:font-black md:text-white
          "
        >
          <a href={item.clickUrl}>
            {item.title}
          </a>
        </h1>

        {item.description && (
          <p
            className="
              line-clamp-3 text-xs
              leading-relaxed text-slate-500
              md:mt-4 md:line-clamp-none
              md:text-sm md:text-slate-300
            "
          >
            {item.description}
          </p>
        )}
      </div>

      {/* Event Details */}

      <div className="space-y-3 px-4 pb-4 md:mt-6 md:space-y-4 md:p-0">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px] font-medium text-slate-500 md:text-sm md:font-semibold md:text-slate-300">

          <span className="inline-flex items-center gap-1.5">
            <CalendarIcon />
            {formatEventDate(item.startsAt)}
          </span>

          {item.location && (
            <span className="inline-flex items-center gap-1.5">
              <LocationIcon />
              {item.location}
            </span>
          )}
        </div>

        {/* Registration Button */}

        <div className="border-t border-slate-100 pt-3 md:border-0 md:pt-0">
          <a
            href={item.clickUrl}
            className="
              flex items-center justify-between
              gap-2 text-xs font-semibold
              text-[#1e1b4b]
              transition-colors
              hover:text-[#d92867]
              md:inline-flex md:rounded-lg
              md:bg-[#e11d48] md:px-6 md:py-3
              md:font-bold md:uppercase
              md:tracking-wider md:text-white
              md:hover:bg-rose-700
              md:hover:text-white
            "
          >
            Event Details &amp; Registration

            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M7 17 17 7M7 7h10v10" />
            </svg>
          </a>
        </div>
      </div>
    </article>
  );
}
