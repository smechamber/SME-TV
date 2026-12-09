'use client';

import type { HomepageSection } from './home-data';
import Tickers from './components/Tickers';
import MainContent from './components/MainContent';
import { isStory } from './components/homepage/helpers';

export default function HomeExperience({ sections }: { sections: HomepageSection[] | null }) {
  const stories = sections
    ? Array.from(
        new Map(
          sections
            .flatMap((section) => section.items)
            .filter(isStory)
            .map((story) => [story.id, story] as const),
        ).values(),
      )
    : [];

  return (
    <div className="min-h-screen bg-[#f8fafc] font-sans text-slate-800 selection:bg-[#e11d48] selection:text-white">
      <Tickers stories={stories} />
      <MainContent sections={sections} />
    </div>
  );
}
