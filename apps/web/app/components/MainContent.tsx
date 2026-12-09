'use client';

import type { HomepageSection } from '../home-data';
import DynamicHomepage from './DynamicHomepage';

export default function MainContent({ sections }: { sections: HomepageSection[] | null }) {
  if (sections === null) {
    return (
      <main className="mx-auto w-full max-w-[1240px] px-4 py-12 text-center sm:px-6">
        <p className="text-slate-600">Homepage content is temporarily unavailable.</p>
        <a href="/" className="mt-3 inline-block font-semibold text-[#e11d48] underline">
          Try again
        </a>
      </main>
    );
  }

  if (sections.length === 0) {
    return (
      <main className="mx-auto w-full max-w-[1240px] px-4 py-12 text-center text-slate-600 sm:px-6">
        No homepage sections are published yet.
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-[1240px] px-4 pb-16 pt-6 sm:px-6">
      <DynamicHomepage sections={sections} />
    </main>
  );
}
