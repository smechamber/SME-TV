'use client';

import Link from 'next/link';
import { useEffect, useRef } from 'react';
import type { HomepageItem } from '../../home-data';
import { isEvent, isStory, mixedHref, mixedImage, mixedMeta } from './helpers';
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
      if (!filterRef.current?.contains(event.target as Node))
        filterRef.current?.removeAttribute('open');
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') filterRef.current?.removeAttribute('open');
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
    <section className="space-y-5" aria-labelledby="trending-on-smetv">
      <div
        className={`flex items-center justify-between gap-2 md:justify-start md:gap-4 ${items.length ? '' : 'md:hidden'}`}
      >
        <h2
          id="trending-on-smetv"
          className="shrink-0 rounded-xl bg-[#1e1b4b] px-3 py-2 text-xs font-medium uppercase tracking-wide text-white md:px-6 md:text-base"
        >
          Trending on SMETV
        </h2>
        {mobileFilter && (
          <details ref={filterRef} className="relative z-20 md:hidden">
            <summary
              aria-label="Filter topics"
              className="flex h-10 w-10 cursor-pointer list-none items-center justify-center rounded-lg border border-slate-200 bg-white text-[#1e1b4b] shadow-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d92867] [&::-webkit-details-marker]:hidden"
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M4 7h16M7 12h10m-7 5h4" />
              </svg>
            </summary>
            <div className="absolute right-0 top-full mt-2 max-h-[70vh] w-52 overflow-y-auto rounded-xl border border-slate-200 bg-white p-2 shadow-xl">
              {mobileFilter.topics.map((topic) => (
                <button
                  key={topic}
                  type="button"
                  onClick={() => {
                    mobileFilter.onSelect(topic);
                    filterRef.current?.removeAttribute('open');
                  }}
                  aria-pressed={mobileFilter.selectedTopic === topic}
                  className={`block w-full rounded-lg px-3 py-2 text-left text-sm font-medium ${mobileFilter.selectedTopic === topic ? 'bg-[#1e1b4b] text-white' : 'text-slate-700 hover:bg-slate-100'}`}
                >
                  {topic}
                </button>
              ))}
            </div>
          </details>
        )}
        {/* <div className="h-px flex-1 bg-[#28206f]" /> */}
      </div>
      <div className={`grid grid-cols-1 gap-3 md:grid-cols-2 ${items.length ? '' : 'hidden'}`}>
        {items.map((item) => {
          const image = mixedImage(item);
          const description = isStory(item) ? item.summary : item.description;
          const metadata = isEvent(item)
            ? item.location
            : isStory(item) && item.publishedAt
              ? new Date(item.publishedAt).toLocaleDateString('en-IN', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                })
              : 'Watch now';

          return (
            <Link
              key={item.id}
              href={mixedHref(item)}
              className="group grid min-h-[132px] grid-cols-[150px_1fr] overflow-hidden rounded border border-slate-100 bg-white shadow-sm transition hover:-translate-y-0.5 hover:border-[#d8d3f2] hover:shadow-md sm:grid-cols-[200px_1fr]"
            >
              <div className="relative min-h-full bg-slate-200">
                {image && (
                  <ProgressiveImage
                    src={image}
                    alt=""
                    className="absolute inset-0 h-full w-full"
                    imageClassName="h-full w-full object-cover"
                  />
                )}
                {!image && (
                  <span className="flex h-full min-h-[132px] items-center justify-center bg-gradient-to-br from-[#28206f] to-[#e11d48] px-2 text-center text-[9px] font-black uppercase tracking-wider text-white">
                    SME TV
                  </span>
                )}
              </div>
              <div className="flex flex-col justify-center p-4">
                <span className="text-[10px]  font-semibold uppercase tracking-widest text-[#d92867]">
                  {mixedMeta(item)}
                </span>
                <h3 className="mt-1.5 line-clamp-2 text-md font-bold uppercase leading-relaxed text-slate-900 group-hover:text-[#28206f]">
                  {item.title}
                </h3>
                {(description || metadata) && (
                  <p className="mt-2 line-clamp-1 text-[10px] font-medium text-slate-500">
                    {description ?? metadata}
                  </p>
                )}
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
