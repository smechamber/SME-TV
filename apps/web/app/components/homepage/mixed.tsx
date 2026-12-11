import Link from 'next/link';

import type { HomepageItem, HomepageSection } from '../../home-data';

import { isEvent, isStory, isVideo, mixedHref, mixedImage, mixedMeta } from './helpers';

import { ArticleHero } from './articles';
import { MixedVideoLead } from './videos';
import { MixedEventLead } from './events';
import ProgressiveImage from '../ProgressiveImage';

/* ---------------------------------
   Mixed Content Card
---------------------------------- */

export function MixedCard({
  item,
  large = false,
  dark = false,
}: {
  item: HomepageItem;
  large?: boolean;
  dark?: boolean;
}) {
  const description = isStory(item) ? item.summary : item.description;

  const image = mixedImage(item);

  return (
    <article
      className={`
        group overflow-hidden
        border-b border-slate-200
        py-3 last:border-b-0
        md:h-full md:rounded-xl md:border md:py-0 md:last:border-b
        md:shadow-sm md:transition-[border-color,box-shadow]
        md:hover:shadow-md md:hover:border-[#d8d3f2]
        ${
          dark
            ? 'bg-transparent md:border-slate-700 md:bg-slate-800'
            : 'bg-white md:border-slate-200'
        }
      `}
    >
      <Link
        href={mixedHref(item)}
        className={`
          grid items-start gap-3
          md:flex md:h-full md:flex-col md:gap-0
          ${large ? 'grid-cols-1' : 'grid-cols-[minmax(100px,32%)_minmax(0,1fr)]'}
        `}
      >
        {/* Thumbnail */}
        <div
          className={`
            relative w-full overflow-hidden
            rounded-lg bg-slate-100
            md:shrink-0 md:rounded-none
            ${large ? 'aspect-video md:aspect-[16/7]' : 'aspect-[4/3] md:aspect-video'}
          `}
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
              <span className="text-xs font-black uppercase tracking-widest text-white">
                SME <span className="text-pink-400">TV</span>
              </span>
            </div>
          )}

          {/* Video Play Indicator */}
          {isVideo(item) && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <span
                className={`
                  flex items-center justify-center
                  rounded-full bg-black/50 text-white
                  backdrop-blur-sm
                  ${large ? 'h-11 w-11' : 'h-8 w-8'}
                `}
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M8 5v14l11-7z" />
                </svg>
              </span>
            </div>
          )}
        </div>

        {/* Card Content */}
        <div className="min-w-0 space-y-1 md:flex-1 md:space-y-2 md:p-4 lg:p-5">
          <span className="block truncate text-[10px] font-bold uppercase tracking-wide text-[#d92867] md:font-semibold md:tracking-wider">
            {mixedMeta(item)}
          </span>

          <h3
            className={`
              font-semibold leading-[1.4]
              text-slate-900
              transition-colors
              group-hover:text-[#1e1b4b]
              md:text-base md:font-semibold md:leading-snug
              ${dark ? 'md:text-white md:group-hover:text-white' : ''}
              ${large ? 'line-clamp-3 text-lg md:text-xl lg:text-2xl' : 'line-clamp-3 text-[14px] md:line-clamp-2'}
            `}
          >
            {item.title}
          </h3>

          {description && (
            <p
              className={`
                line-clamp-2 text-[11px]
                leading-relaxed text-slate-500
                md:text-[13px]
                ${dark ? 'md:text-slate-300' : 'md:text-slate-600'}
              `}
            >
              {description}
            </p>
          )}
        </div>
      </Link>
    </article>
  );
}

/* ---------------------------------
   Featured Headlines
---------------------------------- */

export function MixedHeadlines({ items }: { items: HomepageItem[] }) {
  if (!items.length) return null;

  return (
    <aside
      className="
        bg-white
        md:rounded-2xl md:border
        md:border-slate-200 md:px-4 lg:px-5
        md:py-4 md:shadow-sm
      "
    >
      {/* Section Header */}
      <div
        className="
          mb-2 flex items-center justify-between
          gap-3 border-b border-slate-200 pb-3
          md:mb-2 md:pb-3
        "
      >
        <div className="flex min-w-0 items-center gap-2">
          <span className="h-5 w-1 shrink-0 rounded-full bg-[#d92867] md:hidden" />

          <div>
            <small className="hidden text-[10px] font-bold uppercase tracking-widest text-[#e11d48] md:block">
              EDITORIAL SPOTLIGHT
            </small>

            <h2 className="text-lg font-bold text-[#1e1b4b] md:text-xl md:font-semibold">
              Featured Stories
            </h2>
          </div>
        </div>

        <Link
          href="/news"
          className="shrink-0 text-xs font-semibold text-[#1e1b4b] transition-colors hover:text-[#d92867]"
        >
          View All →
        </Link>
      </div>

      {/* Headlines */}
      <div className="divide-y divide-slate-200 md:space-y-0 md:divide-y-0">
        {items.slice(0, 3).map((item, index) => {
          const image = mixedImage(item);

          const description = isStory(item) ? item.summary : item.description;

          const metadata =
            isStory(item) && item.publishedAt
              ? new Date(item.publishedAt).toLocaleDateString('en-IN', {
                  day: 'numeric',
                  month: 'short',
                })
              : isEvent(item)
                ? new Date(item.startsAt).toLocaleDateString('en-IN', {
                    day: 'numeric',
                    month: 'short',
                  })
                : 'Watch now';

          return (
            <Link
              key={`${mixedMeta(item)}-${item.id}`}
              href={mixedHref(item)}
              className="
                group grid
                grid-cols-[minmax(100px,32%)_minmax(0,1fr)]
                items-start gap-3 py-3
                transition-all
                md:flex md:items-start md:gap-3 md:rounded-lg
                md:border md:border-transparent
                md:px-2 md:py-3
                md:hover:border-slate-200
                md:hover:bg-slate-50
              "
            >
              {/* Mobile Thumbnail */}
              <div className="relative aspect-[4/3] overflow-hidden rounded-lg bg-slate-100 md:hidden">
                {image ? (
                  <ProgressiveImage
                    src={image}
                    alt=""
                    className="absolute inset-0 h-full w-full"
                    imageClassName="h-full w-full object-cover"
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center bg-[#1e1b4b]">
                    <span className="text-[10px] font-bold text-white">SME TV</span>
                  </div>
                )}
              </div>

              {/* Desktop Number */}
              <span className="hidden font-mono text-2xl font-black text-slate-300 group-hover:text-[#e11d48] md:block md:shrink-0 md:text-xl md:font-semibold">
                {String(index + 1).padStart(2, '0')}
              </span>

              {/* Content */}
              <div className="min-w-0 flex-1 space-y-1">
                <span className="block truncate text-[10px] font-bold uppercase tracking-wide text-[#d92867] md:tracking-wider">
                  {mixedMeta(item)}
                </span>

                <h3 className="line-clamp-3 text-[14px] font-semibold leading-[1.4] text-slate-900 transition-colors group-hover:text-[#1e1b4b] md:line-clamp-3 md:text-[15px] md:font-semibold">
                  {item.title}
                </h3>

                {/* Mobile Description */}
                {description && (
                  <p className="line-clamp-2 text-[11px] leading-relaxed text-slate-500 md:hidden">
                    {description}
                  </p>
                )}

                {/* Desktop Description */}
                {description && (
                  <p className="hidden text-xs leading-relaxed text-slate-500 md:line-clamp-2">
                    {description}
                  </p>
                )}

                {/* Desktop Metadata */}
                <small className="hidden text-[11px] font-medium text-slate-400 md:block">
                  {metadata}
                </small>
              </div>
            </Link>
          );
        })}
      </div>
    </aside>
  );
}

/* ---------------------------------
   Mixed Lead
---------------------------------- */

export function MixedLead({ item }: { item?: HomepageItem }) {
  if (!item) return null;

  if (isStory(item)) {
    return <ArticleHero item={item} />;
  }

  if (isVideo(item)) {
    return <MixedVideoLead item={item} />;
  }

  return <MixedEventLead item={item} />;
}

/* ---------------------------------
   Dynamic Homepage Content
---------------------------------- */

export function MixedContent({
  items,
  design,
}: {
  items: HomepageItem[];
  design: HomepageSection['design'];
}) {
  if (!items.length) return null;

  /* SPLIT FEATURED */

  if (design === 'SPLIT_FEATURED') {
    const featuredVideo = items.find(isVideo);

    const leadItem = featuredVideo ?? items[0];

    const headlineItems = featuredVideo
      ? items.filter((item) => item !== featuredVideo)
      : items.slice(1);

    return (
      <section
        className="
          grid grid-cols-1 gap-4
          md:gap-5 lg:grid-cols-3 lg:items-stretch
        "
      >
        <div className="min-w-0 lg:col-span-2">
          {featuredVideo ? <MixedVideoLead item={featuredVideo} /> : <MixedLead item={leadItem} />}
        </div>

        <MixedHeadlines items={headlineItems} />
      </section>
    );
  }

  /* FEATURED GRID */

  if (design === 'FEATURED_GRID') {
    return (
      <section
        className="
          grid grid-cols-1 gap-0
          md:grid-cols-2 md:gap-4 lg:gap-5
          lg:grid-cols-3
        "
      >
        <div className="border-b border-slate-200 md:col-span-2 md:border-0 lg:row-span-3 lg:[&>article>a>div:first-child]:flex-1 lg:[&>article>a>div:first-child]:min-h-[260px] lg:[&>article>a>div:last-child]:flex-none">
          <MixedCard item={items[0]} large />
        </div>

        {items.slice(1, 4).map((item) => (
          <MixedCard item={item} key={`${mixedMeta(item)}-${item.id}`} />
        ))}
      </section>
    );
  }

  /* DARK BAND */

  if (design === 'DARK_BAND') {
    return (
      <section
        className="
          bg-white
          md:rounded-xl md:bg-slate-900 md:p-5 lg:p-6
        "
      >
        {/* Section Header */}
        <div
          className="
            mb-2 flex items-center gap-2
            border-b border-slate-200 pb-3
            md:mb-4 md:border-slate-700 md:pb-3
          "
        >
          <span className="h-5 w-1 shrink-0 rounded-full bg-[#d92867] md:hidden" />

          <div>
            <small className="hidden text-[10px] font-black uppercase tracking-widest text-[#e11d48] md:block">
              SME TV ORIGINALS
            </small>

            <h2 className="text-lg font-bold text-[#1e1b4b] md:text-xl md:text-white">
              Featured Content
            </h2>
          </div>
        </div>

        {/* Content */}
        <div className="grid grid-cols-1 gap-0 md:grid-cols-3 md:gap-4 lg:gap-5">
          {items.slice(0, 3).map((item) => (
            <MixedCard item={item} dark key={`${mixedMeta(item)}-${item.id}`} />
          ))}
        </div>
      </section>
    );
  }

  /* COMPACT LIST */

  if (design === 'COMPACT_LIST') {
    return (
      <section
        className="
          divide-y divide-slate-200 bg-white
          md:space-y-0 md:divide-y-0
          md:rounded-2xl md:border
          md:border-slate-200 md:p-4
        "
      >
        {items.map((item, index) => {
          const description = isStory(item) ? item.summary : item.description;

          return (
            <Link
              href={mixedHref(item)}
              key={`${mixedMeta(item)}-${item.id}`}
              className="
                group flex items-start gap-3 py-3
                transition-colors
                md:items-center md:gap-4
                md:border-b md:border-slate-100
                md:rounded-lg md:p-3 md:last:border-0
                md:hover:bg-slate-50
              "
            >
              {/* List Number */}
              <span
                className="
                  mt-1 flex h-8 w-8 shrink-0
                  items-center justify-center
                  rounded-md bg-slate-100
                  font-mono text-sm font-bold
                  text-[#1e1b4b]
                  md:mt-0 md:h-auto md:w-auto
                  md:bg-transparent md:text-lg
                  md:font-semibold md:text-[#d92867]
                "
              >
                {String(index + 1).padStart(2, '0')}
              </span>

              {/* List Content */}
              <div
                className="
                  min-w-0 flex-1 space-y-1
                  md:flex md:items-center
                  md:gap-4 md:space-y-0
                "
              >
                <span className="block shrink-0 text-[10px] font-bold uppercase tracking-wide text-[#d92867] md:font-semibold md:tracking-wider">
                  {mixedMeta(item)}
                </span>

                <h3 className="line-clamp-3 min-w-0 flex-1 text-[14px] font-semibold leading-[1.4] text-slate-900 transition-colors group-hover:text-[#1e1b4b] md:line-clamp-2 md:text-[15px] md:font-semibold">
                  {item.title}
                </h3>

                {description && (
                  <p className="line-clamp-2 text-[11px] leading-relaxed text-slate-500 md:hidden">
                    {description}
                  </p>
                )}
              </div>
            </Link>
          );
        })}
      </section>
    );
  }

  /* DEFAULT GRID */

  return (
    <section
      className="
        grid grid-cols-1 gap-0
        md:grid-cols-2 md:gap-4 lg:gap-5
        lg:grid-cols-3
      "
    >
      {items.map((item) => (
        <MixedCard item={item} key={`${mixedMeta(item)}-${item.id}`} />
      ))}
    </section>
  );
}
