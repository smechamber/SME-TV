'use client';

import { useEffect, useState } from 'react';
import type { Video } from '../../home-data';
import ProgressiveImage from '../ProgressiveImage';
import { videoThumbnail, youtubeIdForVideo } from './helpers';
import { VideoPlayer } from './videos';

function plainText(value: string) {
  return value
    .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/\s+/g, ' ')
    .trim();
}

export function HeroVideoPanel({ video }: { video?: Video }) {
  const [mediaReady, setMediaReady] = useState(false);
  const youtubeId = video ? youtubeIdForVideo(video) : undefined;
  const playable = Boolean(video && (youtubeId || video.videoUrl));
  const thumbnail = video ? videoThumbnail(video) : undefined;
  const description = video?.description ? plainText(video.description) : '';

  useEffect(() => {
    setMediaReady(false);
  }, [video?.id]);

  return (
    <article className="relative -mx-4 aspect-video h-auto min-h-0 w-[calc(100%+2rem)] self-start bg-slate-950 shadow-md sm:mx-0 sm:w-full sm:overflow-hidden sm:rounded-2xl md:aspect-auto md:min-h-[500px] md:self-auto lg:col-span-2">
      {video ? (
        <>
          {playable ? (
            <>
              {thumbnail && (
                <ProgressiveImage
                  src={thumbnail}
                  alt=""
                  className="pointer-events-none absolute inset-0 h-full w-full"
                  imageClassName="h-full w-full object-cover"
                />
              )}
              {youtubeId && (
                <iframe
                  className="relative z-10 block aspect-video w-full touch-manipulation border-0 md:absolute md:inset-0 md:z-auto md:h-full md:aspect-auto"
                  src={`https://www.youtube.com/embed/${youtubeId}?autoplay=1&mute=1&controls=1&fs=1&playsinline=1&rel=0`}
                  title={video.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen; web-share"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allowFullScreen
                  loading="eager"
                  onLoad={() => setMediaReady(true)}
                />
              )}
              {!youtubeId && video.videoUrl && (
                <video
                  className="relative z-10 block aspect-video w-full object-contain md:absolute md:inset-0 md:z-auto md:h-full md:aspect-auto md:object-cover"
                  autoPlay
                  muted
                  controls
                  playsInline
                  preload="auto"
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
              <div className="pointer-events-none absolute inset-0 hidden bg-gradient-to-t from-slate-950/90 via-transparent to-slate-950/10 md:block" />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 hidden p-8 md:block">
                <span className="mb-2 inline-flex rounded bg-[#e11d48] px-3 py-1 text-[10px] font-black uppercase tracking-widest text-white">
                  SME TV VIDEO
                </span>
                <h1 className="max-w-3xl text-2xl font-black leading-tight text-white md:text-4xl">
                  {video.title}
                </h1>
                {description && (
                  <p className="mt-2 line-clamp-2 max-w-2xl text-sm leading-relaxed text-slate-200">
                    {description}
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
