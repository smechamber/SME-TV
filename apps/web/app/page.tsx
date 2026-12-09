import HomeExperience from './HomeExperience';
import type { HomepageSection } from './home-data';

const API = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';

async function getHomepageSections(): Promise<HomepageSection[] | null> {
  try {
    const response = await fetch(API + '/api/homepage', { cache: 'no-store' });
    if (!response.ok) return null;
    const payload = (await response.json()) as { data?: HomepageSection[] };
    return Array.isArray(payload.data) ? payload.data : null;
  } catch {
    return null;
  }
}

export default async function HomePage() {
  const sections = await getHomepageSections();
  return <HomeExperience sections={sections} />;
}
