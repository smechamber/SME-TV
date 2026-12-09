import Link from 'next/link';
import Breadcrumbs from '../../components/Breadcrumbs';
import AdSlot from '../components/AdSlot';
import ProgressiveImage from '../components/ProgressiveImage';
import MoreVideos, { VideoRow, type FeedVideo, type VideoPromo } from './VideoFeed';

const API = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';
type EventItem = {
  id: string;
  title: string;
  startsAt: string;
  location?: string | null;
  clickUrl: string;
};
type Promo = VideoPromo;

async function getVideos(params: URLSearchParams): Promise<{ data: FeedVideo[]; total: number }> {
  try {
    params.set('limit', '12');
    const response = await fetch(`${API}/api/videos?${params}`, { next: { revalidate: 60 } });
    if (!response.ok) return { data: [], total: 0 };
    const payload = (await response.json()) as {
      data?: FeedVideo[];
      pagination?: { total?: number };
    };
    const data = payload.data ?? [];
    return { data, total: payload.pagination?.total ?? data.length };
  } catch {
    return { data: [], total: 0 };
  }
}

async function getArchives(): Promise<string[]> {
  try {
    const response = await fetch(`${API}/api/videos/archives`, { next: { revalidate: 300 } });
    if (!response.ok) return [];
    const payload = (await response.json()) as { data?: string[] };
    return payload.data ?? [];
  } catch {
    return [];
  }
}

async function getEvents(): Promise<EventItem[]> {
  try {
    const response = await fetch(`${API}/api/events?limit=5`, { next: { revalidate: 60 } });
    if (!response.ok) return [];
    const payload = (await response.json()) as { data?: EventItem[] };
    return payload.data ?? [];
  } catch {
    return [];
  }
}

async function getPromos(): Promise<Promo[]> {
  try {
    const response = await fetch(`${API}/api/videos-page`, { cache: 'no-store' });
    if (!response.ok) return [];
    const payload = (await response.json()) as { data?: Promo[] };
    return payload.data ?? [];
  } catch {
    return [];
  }
}

function monthLabel(key: string) {
  const [year, month] = key.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, 1)).toLocaleDateString('en-IN', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

function PromoCard({ promo }: { promo: Promo }) {
  return (
    <a
      href={promo.clickUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={promo.name}
      className="block aspect-video w-full overflow-hidden rounded bg-slate-100"
    >
      <ProgressiveImage
        src={promo.imageUrl}
        alt={promo.name}
        className="h-full w-full"
        imageClassName="h-full w-full object-contain"
      />
    </a>
  );
}

export default async function VideosPage({
  searchParams,
}: {
  searchParams?: { q?: string; archive?: string };
}) {
  const query = searchParams?.q?.trim() ?? '';
  const archive = searchParams?.archive?.trim() ?? '';
  const params = new URLSearchParams();
  if (query) params.set('q', query);
  if (archive) params.set('archive', archive);
  const [videoPage, events, promos, archives] = await Promise.all([
    getVideos(params),
    getEvents(),
    getPromos(),
    getArchives(),
  ]);
  const videos = videoPage.data;

  return (
    <main className="mx-auto w-full max-w-[1180px] px-4 py-6 sm:px-6">
      <Breadcrumbs items={[{ label: 'Videos' }]} />
      <AdSlot slot="VIDEO_LIST_TOP" />
      <span className="text-[12px] font-extrabold tracking-[.16em] text-[#d92867]">
        SME TV VIDEOS
      </span>
      <h1 className="my-3 text-4xl font-bold leading-tight tracking-[-.05em] text-[#1b1930] sm:text-4xl">
        Videos &amp; interviews
      </h1>
      <p className="mb-6 max-w-3xl text-sm leading-6 text-[#6e6b7c] sm:text-base">
        Business stories and conversations from across the SME community.
      </p>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
        <section aria-label="Videos" className="space-y-5">
          {videos.length ? (
            <>
              {videos.map((video, index) => (
                <VideoRow key={video.id} video={video} index={index} promos={promos} />
              ))}
              <MoreVideos
                key={JSON.stringify([query, archive])}
                initialOffset={videos.length}
                total={videoPage.total}
                initialIds={videos.map((video) => video.id)}
                query={query}
                archive={archive}
                promos={promos}
              />
            </>
          ) : (
            <p className="rounded border border-slate-200 p-5 text-sm text-[#6e6b7c]">
              {query
                ? `No videos found for “${query}”.`
                : archive
                  ? `No videos found for ${monthLabel(archive)}.`
                  : 'No videos have been published yet. Please check back soon.'}
            </p>
          )}
        </section>

        <aside className="space-y-3">
          <AdSlot slot="VIDEOS_SEARCH_TOP" />
          <form action="/videos" method="GET" role="search">
            {archive && <input type="hidden" name="archive" value={archive} />}
            <label htmlFor="video-search" className="mb-2 block text-sm font-bold text-[#1b1930]">
              Search videos
            </label>
            <div className="flex">
              <input
                id="video-search"
                name="q"
                type="search"
                defaultValue={query}
                placeholder="Search videos..."
                className="min-w-0 flex-1 border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#d92867]"
              />
              <button
                type="submit"
                className="bg-[#1e1b4b] px-4 text-sm font-bold text-white hover:bg-[#302b70]"
              >
                Search
              </button>
            </div>
          </form>
          <AdSlot slot="VIDEOS_SEARCH_BOTTOM" />
          {promos
            .filter((promo) => promo.placement === 'BELOW_SEARCH')
            .map((promo) => (
              <PromoCard key={promo.id} promo={promo} />
            ))}

          <AdSlot slot="VIDEOS_EVENTS_TOP" />
          <section>
            <h2 className="border-b-2 border-[#d92867] pb-2 text-base font-extrabold text-[#1b1930]">
              Upcoming events
            </h2>
            {events.length ? (
              <ul className="divide-y divide-slate-200">
                {events.slice(0, 5).map((event) => (
                  <li key={event.id} className="py-3">
                    <time className="text-xs font-semibold text-[#d92867]">
                      {new Date(event.startsAt).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </time>
                    <a
                      href={event.clickUrl}
                      className="mt-1 block text-sm font-bold leading-snug text-[#1b1930] hover:text-[#d92867]"
                    >
                      {event.title}
                    </a>
                    {event.location && (
                      <span className="mt-1 block text-xs text-[#777386]">{event.location}</span>
                    )}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="py-3 text-sm text-[#6e6b7c]">No upcoming events at the moment.</p>
            )}
            <Link
              href="/events"
              className="mt-2 inline-block text-xs font-bold text-[#d92867] hover:underline"
            >
              View all events
            </Link>
          </section>
          <AdSlot slot="VIDEOS_EVENTS_BOTTOM" />
          {promos
            .filter((promo) => promo.placement === 'BELOW_EVENTS')
            .map((promo) => (
              <PromoCard key={promo.id} promo={promo} />
            ))}

          <AdSlot slot="VIDEOS_ARCHIVES_TOP" />
          <section>
            <h2 className="border-b-2 border-[#d92867] pb-2 text-base font-extrabold text-[#1b1930]">
              Archives
            </h2>
            {archives.length ? (
              <ul className="divide-y divide-slate-200">
                {archives.map((month) => (
                  <li key={month}>
                    <Link
                      href={`/videos?archive=${month}`}
                      className="block py-2.5 text-sm text-[#343140] hover:text-[#d92867]"
                    >
                      {monthLabel(month)}
                    </Link> 
                  </li>
                ))}
              </ul>
            ) : (
              <p className="py-3 text-sm text-[#6e6b7c]">No archived videos yet.</p>
            )}
          </section>
          <AdSlot slot="VIDEOS_ARCHIVES_BOTTOM" />
        </aside>
      </div>
    </main>
  );
}
