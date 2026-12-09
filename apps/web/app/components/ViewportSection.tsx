'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';

export default function ViewportSection({
  children,
  className = '',
  minHeight = 240,
  eager = false,
}: {
  children: ReactNode;
  className?: string;
  minHeight?: number;
  eager?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(eager);

  useEffect(() => {
    if (visible) return;
    const element = ref.current;
    if (!element || !('IntersectionObserver' in window)) {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: '300px 0px' },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [visible]);

  return (
    <div ref={ref} className={className}>
      {visible ? (
        children
      ) : (
        <div aria-hidden="true" className="space-y-4" style={{ minHeight }}>
          <div className="h-5 w-1/3 rounded bg-slate-200 motion-safe:animate-pulse" />
          <div className="h-40 w-full rounded-xl bg-slate-200 motion-safe:animate-pulse" />
          {minHeight > 240 && (
            <div className="h-16 w-2/3 rounded bg-slate-200 motion-safe:animate-pulse" />
          )}
        </div>
      )}
    </div>
  );
}
