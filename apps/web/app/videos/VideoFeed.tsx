'use client';

import Link from 'next/link';
import ProgressiveImage from '../components/ProgressiveImage';
import useInfiniteFeed from '../components/useInfiniteFeed';

export type FeedVideo = {
  id: string;
  slug: string;
  title: string;
  description?: string | null;
  videoType: 'UPLOAD' | 'YOUTUBE';
  videoUrl?: string | null;
  youtubeId?: string | null;
  thumbnail?: string | null;
  publishedAt?: string | null;
};

export type VideoPromo = {
  id: string;
  name: string;
  imageUrl: string;
  clickUrl: string;
  placement: 'ARTICLE_LIST' | 'BELOW_SEARCH' | 'BELOW_EVENTS';
  articlePosition: number;
};

function plainText(value: string) {
  return value
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/\s+/g, ' ')
    .trim();
}

export function VideoRow({
  video,
  index,
  promos,
}: {
  video: FeedVideo;
  index: number;
  promos: VideoPromo[];
}) {
  const href = `/videos/${encodeURIComponent(video.slug || video.id)}`;
  const thumbnail =
    video.thumbnail ||
    (video.videoType === 'YOUTUBE' && /^[\w-]{11}$/.test(video.youtubeId ?? '')
      ? `https://img.youtube.com/vi/${video.youtubeId}/hqdefault.jpg`
      : undefined);
  const summary = plainText(video.description ?? '');
  return (
    <div
      className={`space-y-5 ${index < 2 ? '' : '[content-visibility:auto] [contain-intrinsic-size:auto_220px]'}`}
    >
      <article className="grid gap-4 border-b border-slate-200 pb-5 sm:grid-cols-[minmax(190px,42%)_minmax(0,1fr)] sm:items-start">
        <Link
          href={href}
          prefetch={false}
          aria-label={`Open ${video.title}`}
          className="relative block aspect-video overflow-hidden bg-[#261d36] sm:mt-1"
        >
          {thumbnail ? (
            <ProgressiveImage
              src={thumbnail}
              alt=""
              className="h-full w-full"
              imageClassName="h-full w-full object-cover"
              priority={index === 0}
            />
          ) : (
            <div className="grid h-full w-full place-items-center bg-[#261d36] text-2xl font-extrabold text-white">
              SME TV
            </div>
          )}
        </Link>
        <div>
          {video.publishedAt && (
            <time className="text-[11px] font-medium uppercase tracking-wide text-[#777386]">
              Published:{' '}
              {new Date(video.publishedAt).toLocaleString('en-IN', {
                month: 'long',
                day: 'numeric',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              })}
            </time>
          )}
          <h2 className="mt-1 text-xl font-bold leading-tight text-[#17152b] sm:text-2xl">
            <Link href={href} prefetch={false} className="hover:text-[#d92867]">
              {video.title}
            </Link>
          </h2>
          {summary && (
            <p className="mt-3 line-clamp-4 text-sm leading-6 text-[#393746]">{summary}</p>
          )}
          <span className="mt-2 block text-[11px] font-bold uppercase tracking-wide text-[#d92867]">
            {video.videoType === 'YOUTUBE' ? 'YouTube video' : 'SME TV video'}
          </span>
        </div>
      </article>
      {promos
        .filter(
          (promo) => promo.placement === 'ARTICLE_LIST' && promo.articlePosition === index + 1,
        )
        .map((promo) => (
          <a
            key={promo.id}
            href={promo.clickUrl}
            target="_blank"
            rel="sponsored noopener noreferrer"
            aria-label={promo.name}
            className="block aspect-video overflow-hidden rounded bg-slate-100"
          >
            <ProgressiveImage
              src={promo.imageUrl}
              alt={promo.name}
              className="h-full w-full"
              imageClassName="h-full w-full object-contain"
            />
          </a>
        ))}
    </div>
  );
}

export default function MoreVideos({
  initialOffset,
  total,
  initialIds,
  query,
  archive,
  promos,
}: {
  initialOffset: number;
  total: number;
  initialIds: string[];
  query: string;
  archive: string;
  promos: VideoPromo[];
}) {
  const params = new URLSearchParams();
  if (query) params.set('q', query);
  if (archive) params.set('archive', archive);
  const path = `/api/videos?${params.toString()}`;
  const { items, loading, error, hasMore, sentinelRef, loadMore } = useInfiniteFeed<FeedVideo>({
    path,
    initialOffset,
    initialTotal: total,
    initialIds,
  });
  return (
    <>
      {items.map((video, index) => (
        <VideoRow key={video.id} video={video} index={initialOffset + index} promos={promos} />
      ))}
      {hasMore && (
        <div ref={sentinelRef} className="space-y-4 py-4">
          {loading && (
            <div
              aria-label="Loading more videos"
              className="h-44 rounded bg-slate-200 motion-safe:animate-pulse"
            />
          )}
          <button
            type="button"
            onClick={() => void loadMore()}
            disabled={loading}
            className="rounded border border-slate-300 px-4 py-2 text-sm font-semibold text-[#1e1b4b] hover:border-[#d92867] disabled:opacity-50"
          >
            {error ? 'Retry loading videos' : 'Load more videos'}
          </button>
        </div>
      )}
    </>
  );
}
