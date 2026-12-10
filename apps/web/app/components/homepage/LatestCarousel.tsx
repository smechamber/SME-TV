'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, type RefObject } from 'react';
import type { HomepageItem } from '../../home-data';
import ProgressiveImage from '../ProgressiveImage';
import {
  isEvent,
  isStory,
  isVideo,
  mixedHref,
  mixedImage,
  mixedMeta,
  youtubeIdForVideo,
} from './helpers';

function CarouselMedia({
  image,
  youtubeId,
  directVideoUrl,
  title,
  carouselRoot,
}: {
  image?: string;
  youtubeId?: string;
  directVideoUrl?: string;
  title: string;
  carouselRoot: RefObject<HTMLDivElement>;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const [visible, setVisible] = useState(false);
  const [playPreview, setPlayPreview] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element || !('IntersectionObserver' in window)) {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), {
      root: carouselRoot.current,
      rootMargin: '100px',
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [carouselRoot]);

  useEffect(() => {
    if (!visible) {
      setPlayPreview(false);
      return;
    }
    const timer = window.setTimeout(() => setPlayPreview(true), 5000);
    return () => window.clearTimeout(timer);
  }, [visible]);
  return (
    <span ref={ref} className="pointer-events-none absolute inset-0 bg-slate-950">
      {image && (
        <ProgressiveImage
          src={image}
          fallbackSrc={
            youtubeId ? `https://img.youtube.com/vi/${youtubeId}/mqdefault.jpg` : undefined
          }
          alt=""
          className="absolute inset-0 h-full w-full"
          imageClassName="h-full w-full object-cover"
        />
      )}
      {playPreview && youtubeId ? (
        <iframe
          className="absolute inset-0 h-full w-full scale-[1.12] border-0 md:scale-100"
          src={`https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1&mute=1&controls=0&loop=1&playlist=${youtubeId}&playsinline=1&rel=0`}
          title={`${title} video preview`}
          allow="autoplay; encrypted-media; picture-in-picture"
          referrerPolicy="strict-origin-when-cross-origin"
          loading="lazy"
        />
      ) : playPreview && directVideoUrl ? (
        <video
          className="absolute inset-0 h-full w-full object-cover"
          src={directVideoUrl}
          poster={image}
          muted
          playsInline
          autoPlay
          loop
          preload="metadata"
        />
      ) : null}
    </span>
  );
}

export function LatestCarousel({ items }: { items: HomepageItem[] }) {
  const carouselRef = useRef<HTMLDivElement>(null);
  const scrollLatest = (direction: -1 | 1) => {
    carouselRef.current?.scrollBy({
      left: direction * ((carouselRef.current?.clientWidth ?? 320) * 0.88),
      behavior: 'auto', // Smooth hata kar instant/normal slide kar diya hai
    });
  };

  return (
    <aside className="flex min-h-0 flex-col overflow-hidden rounded-none border-0 bg-transparent px-0 py-0 shadow-none md:min-h-[500px] md:rounded-2xl md:border md:border-slate-200 md:bg-white md:px-4 md:py-3 md:shadow-sm">
      <div className="mb-4 flex items-center justify-between border-b-0 pb-0 md:border-b md:border-slate-200 md:pb-3">
        <h2 className="text-2xl font-medium tracking-tight text-[#1e1b4b]">Recent Post</h2>

        <div className="flex gap-1">
          {([-1, 1] as const).map((direction) => (
            <button
              key={direction}
              type="button"
              onClick={() => scrollLatest(direction)}
              className="flex h-11 w-11 items-center justify-center rounded-full border-0 bg-transparent text-4xl font-light text-slate-600 shadow-none hover:text-[#d92867] md:border md:border-slate-200 md:bg-white md:shadow-sm md:hover:border-rose-300"
              aria-label={direction < 0 ? 'Previous latest items' : 'Next latest items'}
            >
              <span className="relative -top-1">{direction < 0 ? '\u2039' : '\u203a'}</span>
            </button>
          ))}
        </div>
      </div>
      <div
        ref={carouselRef}
        className="grid min-h-0 flex-1 auto-cols-[280px] grid-flow-col grid-rows-[repeat(2,158px)] gap-3 overflow-x-auto snap-x snap-mandatory pr-0 md:auto-cols-[88%] md:grid-rows-2 md:pr-1"
      >
        {items.map((item) => {
          const image = mixedImage(item);
          const youtubeId = isVideo(item) ? youtubeIdForVideo(item) : undefined;
          const directVideoUrl =
            isVideo(item) && item.videoUrl && !youtubeId ? item.videoUrl : undefined;
          return (
            <Link
              key={`${mixedMeta(item)}-${item.id}`}
              href={mixedHref(item)}
              className="group relative flex min-h-0 snap-start items-end overflow-hidden rounded-xl border-0 bg-transparent shadow-sm transition hover:shadow-md md:min-h-[142px] md:border md:border-slate-200 md:bg-white md:hover:border-rose-200"
            >
              <CarouselMedia
                image={image}
                youtubeId={youtubeId}
                directVideoUrl={directVideoUrl}
                title={item.title}
                carouselRoot={carouselRef}
              />
              <span className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/15 to-transparent" />
              <span className="relative z-10 min-w-0 p-3">
                <small className="mb-1 block text-[9px] font-bold uppercase tracking-widest text-white/80">
                  {mixedMeta(item)}
                  {isStory(item) && item.publishedAt
                    ? ` | ${new Date(item.publishedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}`
                    : isEvent(item)
                      ? ` | ${new Date(item.startsAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}`
                      : ''}
                </small>
                <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-white md:text-[17px]">
                  {item.title}
                </h3>
              </span>
            </Link>
          );
        })}
      </div>
    </aside>
  );
}
