'use client';

import { useEffect, useRef, useState } from 'react';

export default function ProgressiveImage({
  src,
  alt,
  fallbackSrc,
  className = '',
  imageClassName = '',
  priority = false,
}: {
  src: string;
  alt: string;
  fallbackSrc?: string;
  className?: string;
  imageClassName?: string;
  priority?: boolean;
}) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const imageRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    setFailed(false);
    setLoaded(Boolean(imageRef.current?.complete && imageRef.current.naturalWidth));
  }, [src]);

  return (
    <span className={`block overflow-hidden bg-slate-100 ${className}`}>
      <span className="relative block h-full w-full">
        {!loaded && !failed && (
          <span
            aria-hidden="true"
            className="absolute inset-0 bg-slate-200 motion-safe:animate-pulse"
          />
        )}
        <img
          ref={imageRef}
          src={src}
          alt={alt}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          fetchPriority={priority ? 'high' : undefined}
          className={`${imageClassName} transition-opacity duration-300 ${loaded ? 'opacity-100' : 'opacity-0'}`}
          onLoad={() => setLoaded(true)}
          onError={(event) => {
            if (fallbackSrc && event.currentTarget.src !== fallbackSrc) {
              event.currentTarget.src = fallbackSrc;
            } else {
              setFailed(true);
            }
          }}
        />
      </span>
    </span>
  );
}
