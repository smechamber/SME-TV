import Link from 'next/link';
import Breadcrumbs from '../../components/Breadcrumbs';
import AdSlot from '../components/AdSlot';
import ProgressiveImage from '../components/ProgressiveImage';
import MoreNews, { ArticleRow, type NewsArticle, type InlineNewsAd } from './NewsFeed';

const API = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';
type EventItem = {
  id: string;
  title: string;
  slug: string;
  startsAt: string;
  location?: string | null;
  clickUrl: string;
};
type NewsPageAd = InlineNewsAd;

async function getNewsPageAds(): Promise<NewsPageAd[]> {
  try {
    const response = await fetch(`${API}/api/news-page`, { cache: 'no-store' });
    if (!response.ok) return [];
    const payload = (await response.json()) as { data?: NewsPageAd[] };
    return payload.data ?? [];
  } catch {
    return [];
  }
}

async function getArticles(
  params: URLSearchParams,
): Promise<{ data: NewsArticle[]; total: number }> {
  try {
    params.set('limit', '12');
    params.set('summaryOnly', 'true');
    const response = await fetch(`${API}/api/news?${params}`, { next: { revalidate: 60 } });
    if (!response.ok) return { data: [], total: 0 };
    const payload = (await response.json()) as {
      data?: NewsArticle[];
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
    const response = await fetch(`${API}/api/news/archives`, { next: { revalidate: 300 } });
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

function monthLabel(key: string) {
  const [year, month] = key.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, 1)).toLocaleDateString('en-IN', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

function NewsPagePromo({ ad }: { ad: NewsPageAd }) {
  return (
    <a
      href={ad.clickUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={ad.name}
      className="block aspect-video w-full overflow-hidden rounded bg-slate-100"
    >
      <ProgressiveImage
        src={ad.imageUrl}
        alt={ad.name}
        className="h-full w-full"
        imageClassName="h-full w-full object-contain"
      />
    </a>
  );
}

export default async function NewsPage({
  searchParams,
}: {
  searchParams?: { category?: string; q?: string; archive?: string };
}) {
  const category = searchParams?.category?.trim();
  const query = searchParams?.q?.trim() ?? '';
  const archive = searchParams?.archive?.trim() ?? '';
  const params = new URLSearchParams();
  if (category) params.set('category', category);
  if (query) params.set('q', query);
  if (archive) params.set('archive', archive);
  const [articlePage, events, newsPageAds, archives] = await Promise.all([
    getArticles(params),
    getEvents(),
    getNewsPageAds(),
    getArchives(),
  ]);
  const articles = articlePage.data;

  return (
    <main className="mx-auto w-full max-w-[1180px] px-4 py-6 sm:px-6 ">
      <Breadcrumbs items={[{ label: 'News' }]} />
      <AdSlot slot="NEWS_LIST_TOP" />
      <span className="text-[12px] font-extrabold tracking-[.16em] text-[#d92867]">
        SME TV NEWS
      </span>
      <h1 className="my-3 text-4xl font-bold leading-tight tracking-[-.05em] text-[#1b1930] sm:text-4xl">
        {category ? `${category} news` : 'Latest news'}
      </h1>
      <p className="mb-6 max-w-3xl text-sm leading-6 text-[#6e6b7c] sm:text-base">
        Reporting, ideas and perspectives from India’s SME community.
      </p>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
        <section aria-label="News articles" className="space-y-5">
          {articles.length ? (
            <>
              {articles.map((item, index) => (
                <ArticleRow key={item.id} item={item} index={index} ads={newsPageAds} />
              ))}
              <MoreNews
                key={JSON.stringify([category, query, archive])}
                initialOffset={articles.length}
                total={articlePage.total}
                initialIds={articles.map((item) => item.id)}
                category={category}
                query={query}
                archive={archive}
                ads={newsPageAds}
              />
            </>
          ) : (
            <p className="rounded border border-slate-200 p-5 text-sm text-[#6e6b7c]">
              {query
                ? `No news articles found for “${query}”.`
                : archive
                  ? `No articles found for ${monthLabel(archive)}.`
                  : category
                    ? `No ${category} stories are published yet.`
                    : 'No stories are published yet. Please check back soon.'}
            </p>
          )}
        </section>

        <aside className="space-y-3">
          <AdSlot slot="NEWS_SEARCH_TOP" />
          <form action="/news" method="GET" role="search">
            {category && <input type="hidden" name="category" value={category} />}
            {archive && <input type="hidden" name="archive" value={archive} />}
            <label htmlFor="story-search" className="mb-2 block text-sm font-bold text-[#1b1930]">
              Search news
            </label>
            <div className="flex">
              <input
                id="story-search"
                name="q"
                type="search"
                defaultValue={query}
                placeholder="Search articles..."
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
          <AdSlot slot="NEWS_SEARCH_BOTTOM" />
          {newsPageAds
            .filter((ad) => ad.placement === 'BELOW_SEARCH')
            .map((ad) => (
              <NewsPagePromo key={ad.id} ad={ad} />
            ))}

          <AdSlot slot="NEWS_EVENTS_TOP" />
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
          <AdSlot slot="NEWS_EVENTS_BOTTOM" />
          {newsPageAds
            .filter((ad) => ad.placement === 'BELOW_EVENTS')
            .map((ad) => (
              <NewsPagePromo key={ad.id} ad={ad} />
            ))}

          <AdSlot slot="NEWS_ARCHIVES_TOP" />
          <section>
            <h2 className="border-b-2 border-[#d92867] pb-2 text-base font-extrabold text-[#1b1930]">
              Archives
            </h2>
            {archives.length ? (
              <ul className="divide-y divide-slate-200">
                {archives.map((month) => (
                  <li key={month}>
                    <Link
                      href={`/news?archive=${month}`}
                      className="block py-2.5 text-sm text-[#343140] hover:text-[#d92867]"
                    >
                      {monthLabel(month)}
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="py-3 text-sm text-[#6e6b7c]">No archived articles yet.</p>
            )}
          </section>
          <AdSlot slot="NEWS_ARCHIVES_BOTTOM" />
        </aside>
      </div>
    </main>
  );
}
