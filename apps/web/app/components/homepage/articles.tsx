import Link from 'next/link';
import type { Story } from '../../home-data';
import ProgressiveImage from '../ProgressiveImage';

export function ArticleHero({ item }: { item?: Story }) {
  if (!item) return null;

  return (
    <article
      className="
        group relative overflow-hidden bg-white
        md:min-h-[500px] md:rounded-2xl md:shadow-md
      "
    >
      {/* Hero Image */}
      <div
        className="
          relative aspect-video overflow-hidden
          rounded-lg bg-[#1e1b4b]
          md:absolute md:inset-0
          md:aspect-auto md:rounded-none
        "
      >
        {item.imageUrl ? (
          <ProgressiveImage
            src={item.imageUrl}
            alt=""
            className="absolute inset-0 h-full w-full transition-transform duration-700 group-hover:scale-105"
            imageClassName="h-full w-full object-cover"
            priority
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-xl font-black tracking-widest text-white">
              SME <span className="text-[#d92867]">TV</span>
            </span>
          </div>
        )}

        {/* Desktop Overlay */}
        <div className="absolute inset-0 hidden bg-gradient-to-t from-[#0f172a] via-[#0f172a]/70 to-transparent md:block" />
      </div>

      {/* Hero Content */}
      <div
        className="
          relative z-10 flex flex-col
          justify-end gap-2.5 py-3
          md:min-h-[500px] md:gap-3 md:p-8
        "
      >
        <div className="flex items-center gap-2">
          <span
            className="
              text-[10px] font-bold uppercase
              tracking-wide text-[#d92867]
              md:rounded md:bg-[#e11d48]
              md:px-3 md:py-1
              md:tracking-widest md:text-white
            "
          >
            {item.category?.name ?? 'SME NEWS'}
          </span>

          {item.readTime && (
            <span className="hidden rounded border border-slate-700 bg-slate-900/80 px-2.5 py-1 text-xs font-semibold text-slate-300 md:inline-block">
              {item.readTime}
            </span>
          )}
        </div>

        <h1
          className="
            text-xl font-bold leading-tight
            text-[#1e1b4b] transition-colors
            group-hover:text-[#d92867]
            md:text-4xl md:text-white
            md:group-hover:text-rose-200
          "
        >
          <Link href={`/news/${item.slug}`}>{item.title}</Link>
        </h1>

        {item.summary && (
          <p
            className="
              line-clamp-3 max-w-2xl
              text-xs leading-relaxed text-slate-500
              md:line-clamp-none md:text-base
              md:text-slate-300
            "
          >
            {item.summary}
          </p>
        )}

        <div className="pt-1 md:pt-3">
          <Link
            href={`/news/${item.slug}`}
            className="
              inline-flex items-center gap-2
              text-xs font-bold text-[#1e1b4b]
              transition-colors hover:text-[#d92867]
              md:rounded-lg md:bg-[#e11d48]
              md:px-6 md:py-3 md:uppercase
              md:tracking-wider md:text-white
              md:shadow-md md:hover:bg-rose-700
              md:hover:text-white
            "
          >
            Read Full Story
            <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </article>
  );
}

export function Headlines({ items }: { items: Story[] }) {
  if (!items.length) return null;

  return (
    <aside
      className="
        bg-white
        md:rounded-2xl md:border
        md:border-slate-200 md:p-6 md:shadow-sm
      "
    >
      {/* Section Header */}
      <div
        className="
          mb-2 flex items-center justify-between
          gap-3 border-b border-slate-200 pb-3
          md:mb-4 md:pb-4
        "
      >
        <div className="flex min-w-0 items-center gap-2">
          <span className="h-5 w-1 shrink-0 rounded-full bg-[#d92867] md:hidden" />

          <div>
            <small className="hidden text-[10px] font-black uppercase tracking-widest text-[#e11d48] md:block">
              EDITORIAL SPOTLIGHT
            </small>

            <h2 className="text-lg font-bold text-[#1e1b4b] md:text-xl">Featured Stories</h2>
          </div>
        </div>

        <Link
          href="/news"
          className="shrink-0 text-xs font-semibold text-[#1e1b4b] transition-colors hover:text-[#d92867]"
        >
          View All →
        </Link>
      </div>

      {/* Headlines List */}
      <div className="divide-y divide-slate-200 md:space-y-4 md:divide-y-0">
        {items.slice(0, 3).map((story, index) => (
          <Link
            href={`/news/${story.slug}`}
            key={story.id}
            className="
              group grid grid-cols-[minmax(100px,32%)_minmax(0,1fr)]
              items-start gap-3 py-3
              transition-all
              md:flex md:gap-4 md:rounded-xl
              md:border md:border-transparent md:p-3
              md:hover:border-slate-200 md:hover:bg-slate-50
            "
          >
            {/* Mobile Thumbnail */}
            <div className="relative aspect-[4/3] overflow-hidden rounded-lg bg-slate-100 md:hidden">
              {story.imageUrl ? (
                <ProgressiveImage
                  src={story.imageUrl}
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
            <span className="hidden font-mono text-2xl font-black text-slate-300 transition-colors group-hover:text-[#e11d48] md:block">
              {String(index + 1).padStart(2, '0')}
            </span>

            {/* Content */}
            <div className="min-w-0 flex-1 space-y-1">
              <span className="block truncate text-[10px] font-bold uppercase tracking-wide text-[#d92867] md:font-extrabold md:tracking-wider">
                {story.category?.name ?? 'SME NEWS'}
              </span>

              <h3 className="line-clamp-3 text-[14px] font-semibold leading-[1.4] text-slate-900 transition-colors group-hover:text-[#1e1b4b] md:line-clamp-2 md:font-bold">
                {story.title}
              </h3>

              {/* Mobile Description */}
              {story.summary && (
                <p className="line-clamp-2 text-[11px] leading-relaxed text-slate-500 md:hidden">
                  {story.summary}
                </p>
              )}

              {/* Desktop Date */}
              <small className="hidden text-[11px] font-medium text-slate-400 md:block">
                {story.publishedAt
                  ? new Date(story.publishedAt).toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'short',
                    })
                  : 'Today'}
              </small>
            </div>
          </Link>
        ))}
      </div>
    </aside>
  );
}

export function ArticleCards({ items }: { items: Story[] }) {
  if (!items.length) return null;

  return (
    <div
      className="
        grid grid-cols-1 gap-0
        divide-y divide-slate-200
        md:grid-cols-2 md:gap-6 md:divide-y-0
        lg:grid-cols-3
      "
    >
      {items.map((story, index) => (
        <article
          key={story.id}
          className={`
            group grid items-start gap-3 bg-white py-3
            grid-cols-[minmax(100px,32%)_minmax(0,1fr)]
            md:flex md:flex-col md:justify-between
            md:gap-0 md:overflow-hidden md:rounded-2xl
            md:border md:border-slate-200
            md:py-0 md:shadow-sm
            md:transition-all md:hover:shadow-md
            ${index === 0 ? 'md:col-span-2 md:flex-row lg:col-span-2' : ''}
          `}
        >
          {/* Thumbnail */}
          <Link
            href={`/news/${story.slug}`}
            aria-label={story.title}
            className={`
              relative block aspect-[4/3]
              overflow-hidden rounded-lg bg-slate-100
              md:aspect-auto md:rounded-none
              ${index === 0 ? 'md:min-h-[250px] md:w-1/2' : 'md:h-48'}
            `}
          >
            {story.imageUrl ? (
              <ProgressiveImage
                src={story.imageUrl}
                alt=""
                className="absolute inset-0 h-full w-full"
                imageClassName="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center bg-[#1e1b4b]">
                <span className="text-[10px] font-bold text-white">SME TV</span>
              </div>
            )}

            {/* Desktop Category Badge */}
            <span className="absolute left-3 top-3 hidden rounded bg-[#1e1b4b] px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest text-white md:block">
              {story.category?.name ?? 'SME NEWS'}
            </span>
          </Link>

          {/* Article Content */}
          <div
            className={`
              flex min-w-0 flex-col justify-between
              md:space-y-3 md:p-5
              ${index === 0 ? 'md:w-1/2' : 'md:flex-1'}
            `}
          >
            <div className="space-y-1 md:space-y-2">
              <span className="block truncate text-[10px] font-bold uppercase tracking-wide text-[#d92867] md:font-black md:tracking-widest">
                {story.category?.name ?? 'SME NEWS'}
              </span>

              <h3 className="line-clamp-3 text-[14px] font-semibold leading-[1.4] text-slate-900 transition-colors group-hover:text-[#1e1b4b] md:line-clamp-none md:text-base md:font-bold">
                <Link href={`/news/${story.slug}`}>{story.title}</Link>
              </h3>

              {story.summary && (
                <p className="line-clamp-2 text-[11px] leading-relaxed text-slate-500 md:text-xs md:text-slate-600">
                  {story.summary}
                </p>
              )}
            </div>

            {/* Desktop Footer */}
            <div className="hidden items-center justify-between border-t border-slate-100 pt-2 text-xs font-semibold md:flex">
              <span className="text-[11px] text-slate-400">{story.readTime ?? '3 min read'}</span>

              <Link
                href={`/news/${story.slug}`}
                className="text-[11px] font-bold uppercase tracking-wider text-[#1e1b4b] transition-colors hover:text-[#d92867]"
              >
                Read Article →
              </Link>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}
