'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { FaEllipsisH, FaHome, FaNewspaper, FaPlayCircle } from 'react-icons/fa';

const tabs = [
  { label: 'Home', href: '/', icon: FaHome },
  { label: 'News', href: '/news', icon: FaNewspaper },
  { label: 'Videos', href: '/videos', icon: FaPlayCircle },
  { label: 'More', href: '/more', icon: FaEllipsisH },
] as const;

function isActive(pathname: string, href: string) {
  return href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`);
}

export default function MobileBottomNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed inset-x-0 bottom-0 z-50 grid grid-cols-4 border-t border-slate-200 bg-white/95 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2 shadow-[0_-8px_28px_rgba(15,23,42,0.10)] backdrop-blur-md md:hidden"
    >
      {tabs.map(({ label, href, icon: Icon }) => {
        const active =
          href === '/more'
            ? !tabs.slice(0, 3).some((tab) => isActive(pathname, tab.href))
            : isActive(pathname, href);

        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? 'page' : undefined}
            className={`flex min-h-12 flex-col items-center justify-center gap-1 rounded-xl text-[10px] font-bold tracking-wide transition-colors ${active ? 'bg-rose-50 text-[#e11d48]' : 'text-slate-500 hover:bg-slate-50 hover:text-[#e11d48]'}`}
          >
            <Icon aria-hidden="true" className="text-lg" />
            <span>{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
