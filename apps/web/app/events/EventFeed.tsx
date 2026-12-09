'use client';

import EventCard, { type EventCardItem } from '../components/EventCard';
import useInfiniteFeed from '../components/useInfiniteFeed';

export function EventRow({
  item,
  index,
  filter,
}: {
  item: EventCardItem;
  index: number;
  filter: 'past' | 'upcoming';
}) {
  return (
    <div
      className={
        index < 3
          ? 'h-full'
          : 'h-full [content-visibility:auto] [contain-intrinsic-size:auto_380px]'
      }
    >
      <EventCard
        item={item}
        href={filter === 'past' ? 'https://smeevents.in/events/past-events' : item.clickUrl}
      />
    </div>
  );
}

export default function MoreEvents({
  initialOffset,
  total,
  initialIds,
  filter,
}: {
  initialOffset: number;
  total: number;
  initialIds: string[];
  filter: 'past' | 'upcoming';
}) {
  const { items, loading, error, hasMore, sentinelRef, loadMore } = useInfiniteFeed<EventCardItem>({
    path: `/api/events?filter=${filter}`,
    initialOffset,
    initialTotal: total,
    initialIds,
  });
  return (
    <>
      {items.map((item, index) => (
        <EventRow key={item.id} item={item} index={initialOffset + index} filter={filter} />
      ))}
      {hasMore && (
        <div ref={sentinelRef} className="col-span-full space-y-4 py-4">
          {loading && (
            <div
              aria-label="Loading more events"
              className="h-48 rounded bg-slate-200 motion-safe:animate-pulse"
            />
          )}
          <button
            type="button"
            onClick={() => void loadMore()}
            disabled={loading}
            className="rounded border border-slate-300 px-4 py-2 text-sm font-semibold text-[#1e1b4b] hover:border-[#d92867] disabled:opacity-50"
          >
            {error ? 'Retry loading events' : 'Load more events'}
          </button>
        </div>
      )}
    </>
  );
}
