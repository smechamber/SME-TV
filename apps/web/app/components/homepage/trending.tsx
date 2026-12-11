'use client';

import Link from 'next/link';
import { useEffect, useRef } from 'react';
import type { HomepageItem } from '../../home-data';
import {
  isEvent,
  isStory,
  mixedHref,
  mixedImage,
  mixedMeta,
} from './helpers';
import ProgressiveImage from '../ProgressiveImage';

export function TrendingSection({
  items,
  mobileFilter,
}: {
  items: HomepageItem[];
  mobileFilter?: {
    topics: string[];
    selectedTopic: string;
    onSelect: (topic: string) => void;
  };
}) {
  const filterRef = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const closeOnOutsideClick = (event: PointerEvent) => {
      if (!filterRef.current?.contains(event.target as Node)) {
        filterRef.current?.removeAttribute('open');
      }
    };

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        filterRef.current?.removeAttribute('open');
      }
    };

    document.addEventListener('pointerdown', closeOnOutsideClick);
    document.addEventListener('keydown', closeOnEscape);

    return () => {
      document.removeEventListener('pointerdown', closeOnOutsideClick);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, []);

  if (!items.length && !mobileFilter) return null;

  return (
    <section
      className="min-w-0 space-y-0 border-t border-slate-200 pt-3 md:space-y-5 md:border-t-0 md:pt-0"
      aria-labelledby="trending-on-smetv"
    >
      {/* Section Header */}
      <div
        className={`flex min-h-10 items-center justify-between gap-3 mb-1 md:mb-0 md:justify-start md:gap-4 ${
          items.length ? '' : 'md:hidden'
        }`}
      >
        <div className="flex min-w-0 items-center gap-2">
          <span aria-hidden="true" className="h-5 w-1 shrink-0 rounded-full bg-[#d92867] md:hidden" />
        <h2
          id="trending-on-smetv"
          className="text-lg font-bold tracking-tight text-[#1e1b4b] md:shrink-0 md:rounded-xl md:bg-[#1e1b4b] md:px-6 md:py-2 md:text-base md:font-medium md:uppercase md:tracking-wide md:text-white"
        >
          Trending on SMETV
        </h2>
        </div>

        {/* Mobile Filter */}
        {mobileFilter && (
          <details
            ref={filterRef}
            className="relative z-20 shrink-0 md:hidden"
          >
            <summary
              aria-label="Filter topics"
              className="flex h-9 w-9 cursor-pointer list-none items-center justify-center rounded-full border border-slate-200 bg-white text-[#1e1b4b] transition-colors hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d92867] [&::-webkit-details-marker]:hidden"
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M4 7h16M7 12h10m-7 5h4" />
              </svg>
            </summary>

            {/* Filter Dropdown */}
            <div className="absolute right-0 top-full mt-2 max-h-[65vh] w-56 overflow-y-auto rounded-xl border border-slate-200 bg-white p-2 shadow-xl">
              <div className="mb-1 border-b border-slate-100 px-3 pb-2 pt-1">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  Filter by Topic
                </p>
              </div>

              {mobileFilter.topics.map((topic) => {
                const isSelected =
                  mobileFilter.selectedTopic === topic;

                return (
                  <button
                    key={topic}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => {
                      mobileFilter.onSelect(topic);
                      filterRef.current?.removeAttribute('open');
                    }}
                    className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-colors ${
                      isSelected
                        ? 'bg-[#1e1b4b] text-white'
                        : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <span>{topic}</span>

                    {isSelected && (
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="shrink-0"
                        aria-hidden="true"
                      >
                        <path d="m5 12 4 4L19 6" />
                      </svg>
                    )}
                  </button>
                );
              })}
            </div>
          </details>
        )}
      </div>

      {/* Trending Items */}
      <div
        className={`grid grid-cols-1 gap-0 md:grid-cols-2 md:gap-3 ${
          items.length ? '' : 'hidden'
        }`}
      >
        {items.map((item) => {
          const image = mixedImage(item);

          const description = isStory(item)
            ? item.summary
            : item.description;

          const metadata = isEvent(item)
            ? item.location
            : isStory(item)
              ? item.publishedAt
                ? new Date(item.publishedAt).toLocaleDateString(
                    'en-IN',
                    {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    }
                  )
                : ''
              : 'Watch now';

          return (
            <Link
              key={item.id}
              href={mixedHref(item)}
              className="
                group grid
                grid-cols-[minmax(100px,32%)_minmax(0,1fr)]
                items-start gap-3
                border-b border-slate-200
                bg-white py-3
                transition-all duration-200
                last:border-b-0
                focus-visible:outline
                focus-visible:outline-2
                focus-visible:outline-offset-2
                focus-visible:outline-[#d92867]
                sm:grid-cols-[145px_minmax(0,1fr)]
                md:min-h-[132px]
                md:grid-cols-[150px_minmax(0,1fr)]
                md:items-stretch md:gap-0
                md:overflow-hidden md:rounded
                md:border md:border-slate-100
                md:py-0 md:shadow-sm
                md:last:border-b
                md:hover:-translate-y-0.5
                md:hover:border-[#d8d3f2]
                md:hover:shadow-md
                lg:grid-cols-[200px_minmax(0,1fr)]
              "
            >
              {/* Thumbnail */}
              <div
                className="
                  relative aspect-[4/3] w-full
                  overflow-hidden rounded-lg
                  bg-slate-100
                  md:aspect-auto md:min-h-full
                  md:rounded-none
                "
              >
                {image ? (
                  <ProgressiveImage
                    src={image}
                    alt=""
                    className="absolute inset-0 h-full w-full"
                    imageClassName="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-[#1e1b4b] to-[#37306b] px-2">
                    <span className="text-center text-[10px] font-black uppercase tracking-widest text-white">
                      SME <span className="text-pink-400">TV</span>
                    </span>
                  </div>
                )}
              </div>

              {/* Content */}
              <div className="flex min-w-0 flex-col justify-center md:p-4">
                {/* Category */}
                <span className="truncate text-[10px] font-bold uppercase tracking-wide text-[#d92867] md:font-semibold md:tracking-widest">
                  {mixedMeta(item)}
                </span>

                {/* Title */}
                <h3
                  className="
                    mt-1 line-clamp-3
                    text-[14px] font-semibold
                    leading-[1.4] text-slate-900
                    transition-colors
                    group-hover:text-[#28206f]
                    sm:text-[15px]
                    md:mt-1.5 md:line-clamp-2
                    md:text-base md:font-bold
                    md:uppercase md:leading-relaxed
                  "
                >
                  {item.title}
                </h3>

                {/* Mobile Short Description */}
                {description && (
                  <p className="mt-1.5 line-clamp-2 text-[11px] leading-relaxed text-slate-500 md:hidden">
                    {description}
                  </p>
                )}

                {/* Desktop Description */}
                {(description || metadata) && (
                  <div className="hidden md:block">
                    <p className="mt-2 line-clamp-1 text-[10px] font-medium text-slate-500">
                      {description || metadata}
                    </p>
                  </div>
                )}
              </div>
            </Link>
          );
        })}
      </div>

      {/* Mobile Empty State */}
      {!items.length && mobileFilter && (
        <div className="rounded-lg border border-dashed border-slate-200 px-4 py-8 text-center md:hidden">
          <p className="text-sm font-semibold text-slate-700">
            No trending content found
          </p>

          <p className="mt-1 text-xs text-slate-500">
            Try selecting a different topic.
          </p>
        </div>
      )}
    </section>
  );
}
