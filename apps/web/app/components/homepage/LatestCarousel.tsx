
'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';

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

/* ---------------------------------
   Carousel Media
---------------------------------- */

function CarouselMedia({
  image,
  youtubeId,
  directVideoUrl,
  title,
}: {
  image?: string;
  youtubeId?: string;
  directVideoUrl?: string;
  title: string;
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

    const observer = new IntersectionObserver(
      ([entry]) => {
        setVisible(
          entry.isIntersecting &&
          entry.intersectionRatio >= 0.6
        );
      },
      {
        root: null,
        threshold: 0.6,
      },
    );

    observer.observe(element);

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    setPlayPreview(false);

    if (!visible || (!youtubeId && !directVideoUrl)) {
      return;
    }

    const timer = window.setTimeout(() => {
      setPlayPreview(true);
    }, 5000);

    return () => window.clearTimeout(timer);
  }, [visible, youtubeId, directVideoUrl]);

  const thumbnail =
    image ||
    (youtubeId
      ? `https://img.youtube.com/vi/${youtubeId}/hqdefault.jpg`
      : undefined);

  return (
    <span
      ref={ref}
      className="pointer-events-none absolute inset-0 overflow-hidden bg-[#1e1b4b]"
    >
      {/* Thumbnail */}

      {thumbnail ? (
        <ProgressiveImage
          src={thumbnail}
          fallbackSrc={
            youtubeId
              ? `https://img.youtube.com/vi/${youtubeId}/mqdefault.jpg`
              : undefined
          }
          alt=""
          className="absolute inset-0 h-full w-full"
          imageClassName="h-full w-full object-cover"
        />
      ) : (
        <span className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-[#1e1b4b] to-[#37306b]">
          <span className="text-lg font-black uppercase tracking-widest text-white">
            SME <span className="text-pink-400">TV</span>
          </span>
        </span>
      )}

      {/* YouTube Preview */}

      {visible && playPreview && youtubeId ? (
        <iframe
          className="pointer-events-none absolute inset-0 h-full w-full scale-[1.08] border-0 md:scale-100"
          src={`https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1&mute=1&controls=0&loop=1&playlist=${youtubeId}&playsinline=1&rel=0`}
          title={`${title} video preview`}
          allow="autoplay; encrypted-media; picture-in-picture"
          referrerPolicy="strict-origin-when-cross-origin"
          loading="eager"
          tabIndex={-1}
        />
      ) : visible && playPreview && directVideoUrl ? (
        <video
          className="absolute inset-0 h-full w-full object-cover"
          src={directVideoUrl}
          poster={thumbnail}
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

/* ---------------------------------
   Latest Carousel
---------------------------------- */

export function LatestCarousel({
  items,
}: {
  items: HomepageItem[];
}) {
  const carouselRef = useRef<HTMLDivElement>(null);

  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  /* Carousel Scroll State */

  useEffect(() => {
    const carousel = carouselRef.current;

    if (!carousel) return;

    const updateScrollState = () => {
      const {
        scrollLeft,
        scrollWidth,
        clientWidth,
      } = carousel;

      setCanScrollLeft(scrollLeft > 5);

      setCanScrollRight(
        scrollLeft + clientWidth < scrollWidth - 5
      );
    };

    updateScrollState();

    carousel.addEventListener(
      'scroll',
      updateScrollState,
      { passive: true },
    );

    window.addEventListener(
      'resize',
      updateScrollState,
    );

    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(updateScrollState)
        : null;

    resizeObserver?.observe(carousel);

    return () => {
      carousel.removeEventListener(
        'scroll',
        updateScrollState,
      );

      window.removeEventListener(
        'resize',
        updateScrollState,
      );

      resizeObserver?.disconnect();
    };
  }, [items.length]);

  /* Scroll Navigation */

  const scrollLatest = (direction: -1 | 1) => {
    const carousel = carouselRef.current;

    if (!carousel) return;

    const firstCard = carousel.firstElementChild;

    const cardWidth =
      firstCard?.getBoundingClientRect().width ??
      carousel.clientWidth * 0.88;

    const gap =
      parseFloat(
        window.getComputedStyle(carousel).columnGap
      ) || 0;

    carousel.scrollBy({
      left: direction * (cardWidth + gap),
      behavior: 'auto',
    });
  };

  if (!items.length) return null;

  return (
    <aside
      className="
        flex min-h-0 min-w-0 flex-col
        overflow-hidden rounded-none
        border-0 bg-transparent
        px-0 py-0 shadow-none

        md:rounded-2xl md:border
        md:border-slate-200 md:bg-white
        md:p-3 md:shadow-sm

        lg:h-full lg:min-h-0
        lg:self-stretch
        lg:[contain:size]
      "
      aria-label="Recent posts"
    >
      {/* Section Header */}

      <div
        className="
          mb-3 flex min-h-10 shrink-0
          items-center justify-between gap-3

          md:mb-3 md:min-h-0
          md:border-b md:border-slate-200
          md:pb-3
        "
      >
        <div className="flex min-w-0 items-center gap-2">
          <span
            aria-hidden="true"
            className="h-5 w-1 shrink-0 rounded-full bg-[#d92867] md:hidden"
          />

          <h2
            className="
              text-lg font-bold tracking-tight
              text-[#1e1b4b]
              md:text-xl md:font-semibold
            "
          >
            Recent Posts
          </h2>
        </div>

        {/* Navigation Buttons */}

        <div className="flex shrink-0 items-center gap-2 md:gap-1.5">
          {([-1, 1] as const).map((direction) => {
            const disabled =
              direction < 0
                ? !canScrollLeft
                : !canScrollRight;

            return (
              <button
                key={direction}
                type="button"
                disabled={disabled}
                onClick={() => scrollLatest(direction)}
                aria-label={
                  direction < 0
                    ? 'Previous recent posts'
                    : 'Next recent posts'
                }
                className="
                  flex h-9 w-9 items-center
                  justify-center rounded-full
                  border border-slate-200
                  bg-white text-[#1e1b4b]
                  transition-colors

                  hover:border-[#1e1b4b]
                  hover:bg-[#1e1b4b]
                  hover:text-white

                  disabled:cursor-not-allowed
                  disabled:opacity-35
                  disabled:hover:border-slate-200
                  disabled:hover:bg-white
                  disabled:hover:text-[#1e1b4b]

                  md:h-8 md:w-8
                "
              >
                <svg
                  width="17"
                  height="17"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  {direction < 0 ? (
                    <path d="m15 18-6-6 6-6" />
                  ) : (
                    <path d="m9 18 6-6-6-6" />
                  )}
                </svg>
              </button>
            );
          })}
        </div>
      </div>

      {/* Carousel Container */}

      <div
        ref={carouselRef}
        className="
          grid min-h-0 min-w-0 flex-1
          auto-cols-[76%]
          grid-flow-col grid-rows-1
          snap-x snap-mandatory
          gap-3 overflow-x-auto
          overscroll-x-contain pb-0
          [scrollbar-width:none]
          [&::-webkit-scrollbar]:hidden

          sm:auto-cols-[65%]

          md:auto-cols-[88%]
          md:grid-rows-[repeat(2,minmax(0,1fr))]
          md:gap-2.5 md:pb-0

          lg:h-0 lg:min-h-0
        "
      >
        {items.map((item) => {
          const image = mixedImage(item);

          const youtubeId = isVideo(item)
            ? youtubeIdForVideo(item)
            : undefined;

          const directVideoUrl =
            isVideo(item) &&
            item.videoUrl &&
            !youtubeId
              ? item.videoUrl
              : undefined;

          const description = isStory(item)
            ? item.summary
            : item.description;

          const category = mixedMeta(item);

          const date =
            isStory(item) && item.publishedAt
              ? new Date(
                  item.publishedAt
                ).toLocaleDateString('en-IN', {
                  day: 'numeric',
                  month: 'short',
                })
              : isEvent(item)
                ? new Date(
                    item.startsAt
                  ).toLocaleDateString('en-IN', {
                    day: 'numeric',
                    month: 'short',
                  })
                : '';

          const itemType = isStory(item)
            ? 'story'
            : isVideo(item)
              ? 'video'
              : 'event';

          return (
            <Link
              key={`${itemType}-${item.id}`}
              href={mixedHref(item)}
              className="
                group relative flex min-h-0
                min-w-0 snap-start flex-col
                overflow-hidden rounded-none
                border-0 bg-white
                transition-all duration-200

                hover:border-[#d8d3f2]

                focus-visible:outline
                focus-visible:outline-2
                focus-visible:outline-[#d92867]

                md:min-h-[142px]
                md:rounded-xl md:border
                md:border-slate-200
                md:items-start md:justify-end
                md:shadow-sm md:hover:shadow-md

                lg:min-h-0
              "
            >
              {/* Media Container */}

              <div
                className="
                  relative aspect-video
                  w-full shrink-0
                  overflow-hidden rounded-lg
                  bg-slate-100

                  md:absolute md:inset-0
                  md:h-full md:aspect-auto
                  md:rounded-none
                "
              >
                <CarouselMedia
                  image={image}
                  youtubeId={youtubeId}
                  directVideoUrl={directVideoUrl}
                  title={item.title}
                />

                {/* Desktop Gradient Overlay */}

                <span
                  className="
                    pointer-events-none absolute
                    inset-0 hidden
                    bg-gradient-to-t
                    from-black/90
                    via-black/25
                    to-transparent
                    md:block
                  "
                />
              </div>

              {/* Mobile Content - Unchanged */}

              <div className="flex min-w-0 flex-1 flex-col pb-1 pt-2 md:hidden">
                <span className="truncate text-[10px] font-bold uppercase tracking-wide text-[#d92867]">
                  {category}
                </span>

                <h3 className="mt-1 line-clamp-2 text-[14px] font-semibold leading-[1.4] text-slate-900 transition-colors group-hover:text-[#1e1b4b] sm:text-[15px]">
                  {item.title}
                </h3>

                {description && (
                  <p className="mt-1.5 line-clamp-2 text-[11px] leading-relaxed text-slate-500">
                    {description}
                  </p>
                )}
              </div>

              {/* Desktop Content */}

              <div
                className="
                  relative z-10 hidden
                  w-full min-w-0
                  px-3 pb-3 pt-2
                  md:block
                "
              >
                <div className="mb-1.5 flex min-w-0 items-center gap-1.5">
                  <span className="truncate text-[9px] font-semibold uppercase tracking-wider text-white/90">
                    {category}
                  </span>

                  {date && (
                    <>
                      <span className="h-1 w-1 shrink-0 rounded-full bg-white/60" />

                      <span className="shrink-0 text-[9px] font-medium uppercase text-white/80">
                        {date}
                      </span>
                    </>
                  )}
                </div>

                <h3
                  className="
                    line-clamp-2
                    text-[14px] font-semibold
                    leading-[1.35]
                    tracking-tight text-white
                    xl:text-[15px]
                  "
                >
                  {item.title}
                </h3>
              </div>
            </Link>
          );
        })}
      </div>
    </aside>
  );
}
