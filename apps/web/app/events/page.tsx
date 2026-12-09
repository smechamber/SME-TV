import Breadcrumbs from '../../components/Breadcrumbs';
import type { EventCardItem } from '../components/EventCard';
import MoreEvents, { EventRow } from './EventFeed';

const API = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';

async function getEvents(
  filter: 'past' | 'upcoming',
): Promise<{ data: EventCardItem[]; total: number }> {
  try {
    const response = await fetch(`${API}/api/events?filter=${filter}&limit=12`, {
      next: { revalidate: 60 },
    });
    if (!response.ok) return { data: [], total: 0 };
    const payload = (await response.json()) as {
      data?: EventCardItem[];
      pagination?: { total?: number };
    };
    const data = payload.data ?? [];
    return { data, total: payload.pagination?.total ?? data.length };
  } catch {
    return { data: [], total: 0 };
  }
}

export default async function EventsPage({
  searchParams,
}: {
  searchParams: Promise<{ filter?: string }>;
}) {
  const params = await searchParams;
  const activeFilter = params.filter === 'past' ? 'past' : 'upcoming';
  const eventPage = await getEvents(activeFilter);
  const events = eventPage.data;

  return (
    <main className="min-h-screen bg-[#fafafd]">
      <div className="mx-auto w-full max-w-[1180px] px-4 py-4 sm:px-6 sm:py-6">
        <Breadcrumbs items={[{ label: 'Events' }]} />

        {/* Header */}
        <section>
          <span className="text-[12px] font-extrabold tracking-[.16em] text-[#d92867]">
            SME EVENTS
          </span>

          <h1 className="my-3 text-4xl font-bold leading-tight tracking-[-.05em] text-[#1b1930] sm:text-4xl">
            Business Events
          </h1>

          <p className="mb-6 max-w-3xl text-sm leading-6 text-[#6e6b7c] sm:text-base">
            Explore upcoming business events, networking opportunities and initiatives from the SME
            community.
          </p>
        </section>

        {/* Events */}
        <div className="mb-5 flex items-center justify-between gap-3 border-b border-slate-200 pb-4">
          <h2 className="text-lg font-bold text-[#1e1b4b]">
            {activeFilter === 'upcoming' ? 'Upcoming Events' : 'Past Events'}
          </h2>

          {/* Events Dropdown */}
          <details className="group relative shrink-0">
            <summary className="flex cursor-pointer list-none items-center gap-3 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-[#1e1b4b] shadow-sm transition hover:border-[#d92867] sm:px-4 sm:text-sm">
              {activeFilter === 'upcoming' ? 'Upcoming Events' : 'Past Events'}

              <svg
                className="h-4 w-4 transition-transform group-open:rotate-180"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="m6 9 6 6 6-6" />
              </svg>
            </summary>

            <div className="absolute right-0 z-30 mt-2 w-44 overflow-hidden rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg">
              <a
                href="?filter=upcoming"
                className={`block rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                  activeFilter === 'upcoming'
                    ? 'bg-rose-50 text-[#d92867]'
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                Upcoming Events
              </a>

              <a
                href="?filter=past"
                className={`block rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                  activeFilter === 'past'
                    ? 'bg-rose-50 text-[#d92867]'
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                Past Events
              </a>
            </div>
          </details>
        </div>

        {events.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {events.map((item, index) => (
              <EventRow key={item.id} item={item} index={index} filter={activeFilter} />
            ))}
            <MoreEvents
              key={activeFilter}
              initialOffset={events.length}
              total={eventPage.total}
              initialIds={events.map((item) => item.id)}
              filter={activeFilter}
            />
          </div>
        ) : (
          /* Empty State */
          <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-[#d92867]">
              <svg
                width="26"
                height="26"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <rect x="3" y="4" width="18" height="17" rx="2" />
                <path d="M16 2v4M8 2v4M3 10h18" />
              </svg>
            </div>

            <h2 className="mt-5 text-xl font-bold text-[#1e1b4b]">
              {activeFilter === 'upcoming' ? 'No upcoming events' : 'No past events'}
            </h2>

            <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">
              {activeFilter === 'upcoming'
                ? 'There are no upcoming events at the moment. Please check back soon for new opportunities.'
                : 'There are no past events available at the moment.'}
            </p>
          </div>
        )}
      </div>
    </main>
  );
}
