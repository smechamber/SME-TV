'use client';

import Link from 'next/link';
import ProgressiveImage from '../components/ProgressiveImage';
import useInfiniteFeed from '../components/useInfiniteFeed';

export type NewsArticle = {
  id: string;
  title: string;
  slug: string;
  summary: string;
  imageUrl?: string | null;
  category?: { name?: string } | null;
  publishedAt?: string;
};

export type InlineNewsAd = {
  id: string;
  name: string;
  imageUrl: string;
  clickUrl: string;
  placement: 'ARTICLE_LIST' | 'BELOW_SEARCH' | 'BELOW_EVENTS';
  articlePosition: number;
};

export function ArticleRow({
  item,
  index,
  ads,
}: {
  item: NewsArticle;
  index: number;
  ads: InlineNewsAd[];
}) {
  return (
    <div
      className={`space-y-5 ${index < 2 ? '' : '[content-visibility:auto] [contain-intrinsic-size:auto_220px]'}`}
    >
      <article className="grid gap-4 border-b border-slate-200 pb-5 sm:grid-cols-[minmax(0,1fr)_minmax(190px,42%)] sm:items-start">
        <div>
          {item.publishedAt && (
            <time className="text-[11px] font-medium uppercase tracking-wide text-[#777386]">
              Updated:{' '}
              {new Date(item.publishedAt).toLocaleString('en-IN', {
                month: 'long',
                day: 'numeric',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              })}
            </time>
          )}
          <h2 className="mt-1 text-xl font-bold leading-tight text-[#17152b] sm:text-2xl">
            <Link href={`/news/${item.slug}`} prefetch={false} className="hover:text-[#d92867]">
              {item.title}
            </Link>
          </h2>
          <p className="mt-3 text-sm leading-6 text-[#393746]">{item.summary}</p>
          <span className="mt-2 block text-[11px] font-bold uppercase tracking-wide text-[#d92867]">
            {item.category?.name ?? 'SME News'}
          </span>
        </div>
        {item.imageUrl && (
          <Link href={`/news/${item.slug}`} prefetch={false} className="block overflow-hidden sm:mt-1">
            <ProgressiveImage
              src={item.imageUrl}
              alt=""
              className="aspect-[16/9] w-full"
              imageClassName="h-full w-full object-cover"
              priority={index === 0}
            />
          </Link>
        )}
      </article>
      {ads
        .filter((ad) => ad.placement === 'ARTICLE_LIST' && ad.articlePosition === index + 1)
        .map((ad) => (
          <a
            key={ad.id}
            href={ad.clickUrl}
            target="_blank"
            rel="sponsored noopener noreferrer"
            aria-label={ad.name}
            className="block aspect-video overflow-hidden rounded bg-slate-100"
          >
            <ProgressiveImage
              src={ad.imageUrl}
              alt={ad.name}
              className="h-full w-full"
              imageClassName="h-full w-full object-contain"
            />
          </a>
        ))}
    </div>
  );
}

export default function MoreNews({
  initialOffset,
  total,
  initialIds,
  category,
  query,
  archive,
  ads,
}: {
  initialOffset: number;
  total: number;
  initialIds: string[];
  category?: string;
  query: string;
  archive: string;
  ads: InlineNewsAd[];
}) {
  const params = new URLSearchParams();
  params.set('summaryOnly', 'true');
  if (category) params.set('category', category);
  if (query) params.set('q', query);
  if (archive) params.set('archive', archive);
  const path = `/api/news?${params.toString()}`;
  const { items, loading, error, hasMore, sentinelRef, loadMore } = useInfiniteFeed<NewsArticle>({
    path,
    initialOffset,
    initialTotal: total,
    initialIds,
  });

  return (
    <>
      {items.map((item, index) => (
        <ArticleRow key={item.id} item={item} index={initialOffset + index} ads={ads} />
      ))}
      {hasMore && (
        <div ref={sentinelRef} className="space-y-4 py-4">
          {loading && (
            <div
              aria-label="Loading more news"
              className="h-44 rounded bg-slate-200 motion-safe:animate-pulse"
            />
          )}
          <button
            type="button"
            onClick={() => void loadMore()}
            disabled={loading}
            className="rounded border border-slate-300 px-4 py-2 text-sm font-semibold text-[#1e1b4b] hover:border-[#d92867] disabled:opacity-50"
          >
            {error ? 'Retry loading news' : 'Load more news'}
          </button>
        </div>
      )}
    </>
  );
}
