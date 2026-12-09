'use client';

import { useEffect, useState } from 'react';
import type { Video } from '../../home-data';
import ProgressiveImage from '../ProgressiveImage';
import { videoThumbnail, youtubeIdForVideo } from './helpers';
import { VideoPlayer } from './videos';

export function HeroVideoPanel({ video }: { video?: Video }) {
  const [startPlayback, setStartPlayback] = useState(false);
  const [mediaReady, setMediaReady] = useState(false);
  const youtubeId = video ? youtubeIdForVideo(video) : undefined;
  const playable = Boolean(video && (youtubeId || video.videoUrl));
  const thumbnail = video ? videoThumbnail(video) : undefined;

  useEffect(() => {
    setStartPlayback(false);
    setMediaReady(false);
    if (!playable) return;
    const timer = window.setTimeout(() => setStartPlayback(true), 500);
    return () => window.clearTimeout(timer);
  }, [video?.id, playable]);

  return (
    <article className="relative min-h-[420px] overflow-hidden rounded-2xl bg-slate-950 shadow-md md:min-h-[500px] lg:col-span-2">
      {video ? (
        <>
          {playable ? (
            <>
              {thumbnail && (
                <ProgressiveImage
                  src={thumbnail}
                  alt=""
                  priority
                  className="absolute inset-0 h-full w-full"
                  imageClassName="h-full w-full object-cover"
                />
              )}
              {startPlayback && youtubeId && (
                <iframe
                  className="absolute inset-0 h-full w-full border-0"
                  src={
                    'https://www.youtube-nocookie.com/embed/' +
                    youtubeId +
                    '?autoplay=1&mute=1&rel=0'
                  }
                  title={video.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allowFullScreen
                  onLoad={() => setMediaReady(true)}
                />
              )}
              {startPlayback && !youtubeId && video.videoUrl && (
                <video
                  className="absolute inset-0 h-full w-full object-cover"
                  autoPlay
                  muted
                  controls
                  playsInline
                  preload="metadata"
                  poster={thumbnail}
                  src={video.videoUrl}
                  onLoadedData={() => setMediaReady(true)}
                />
              )}
            </>
          ) : (
            <VideoPlayer video={video} />
          )}
          {(!playable || !mediaReady) && (
            <>
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/90 via-transparent to-slate-950/10" />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 p-6 md:p-8">
                <span className="mb-2 inline-flex rounded bg-[#e11d48] px-3 py-1 text-[10px] font-black uppercase tracking-widest text-white">
                  SME TV VIDEO
                </span>
                <h1 className="max-w-3xl text-2xl font-black leading-tight text-white md:text-4xl">
                  {video.title}
                </h1>
                {video.description && (
                  <p className="mt-2 line-clamp-2 max-w-2xl text-sm leading-relaxed text-slate-200">
                    {video.description}
                  </p>
                )}
              </div>
            </>
          )}
        </>
      ) : (
        <div className="absolute inset-0 bg-gradient-to-br from-[#34243f] via-[#1e1b4b] to-slate-950" />
      )}
    </article>
  );
}
