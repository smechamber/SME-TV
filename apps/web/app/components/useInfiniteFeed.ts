'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

const API = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';

export default function useInfiniteFeed<T extends { id: string }>({
  path,
  initialOffset,
  initialTotal,
  initialIds = [],
  pageSize = 12,
}: {
  path: string;
  initialOffset: number;
  initialTotal: number;
  initialIds?: string[];
  pageSize?: number;
}) {
  const [items, setItems] = useState<T[]>([]);
  const [offset, setOffset] = useState(initialOffset);
  const [total, setTotal] = useState(initialTotal);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const sentinelRef = useRef<HTMLDivElement>(null);
  const inFlight = useRef(false);
  const initialIdSet = useRef(new Set(initialIds));
  const request = useRef<AbortController | null>(null);
  const hasMore = offset < total;

  const loadMore = useCallback(async () => {
    if (!hasMore || inFlight.current) return;
    inFlight.current = true;
    setLoading(true);
    setError(false);
    const controller = new AbortController();
    request.current = controller;
    const url = new URL(path, API);
    url.searchParams.set('limit', String(pageSize));
    url.searchParams.set('offset', String(offset));
    try {
      const response = await fetch(url, { signal: controller.signal });
      if (!response.ok) throw new Error('Unable to load more items');
      const payload = (await response.json()) as { data?: T[]; pagination?: { total?: number } };
      const batch = Array.isArray(payload.data) ? payload.data : [];
      setItems((current) => {
        const known = new Set([...initialIdSet.current, ...current.map((item) => item.id)]);
        return [...current, ...batch.filter((item) => !known.has(item.id))];
      });
      setOffset(offset + batch.length);
      setTotal(batch.length ? (payload.pagination?.total ?? offset + batch.length) : offset);
    } catch {
      if (!controller.signal.aborted) setError(true);
    } finally {
      inFlight.current = false;
      if (!controller.signal.aborted) setLoading(false);
    }
  }, [hasMore, offset, pageSize, path]);

  useEffect(() => {
    if (!hasMore || loading || error) return;
    const element = sentinelRef.current;
    if (!element || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) void loadMore();
      },
      { rootMargin: '500px 0px' },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [hasMore, loading, error, loadMore]);

  useEffect(() => () => request.current?.abort(), []);

  return { items, loading, error, hasMore, sentinelRef, loadMore };
}
