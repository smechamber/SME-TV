'use client';

import Image from 'next/image';
import Link from 'next/link';
import AdSlot from './AdSlot';
import MobileBottomNav from './MobileBottomNav';

export default function Footer() {
  return (
    <>
      <div className="mx-auto w-full max-w-7xl px-4"><AdSlot slot="FOOTER" /></div>
      <footer className="bg-[#0f172a] text-slate-400 border-t border-slate-800 py-12 px-4 text-xs">
        <div className="max-w-7xl mx-auto flex flex-col items-center text-center space-y-6">
          <Link href="/">
            <Image
              src="https://smetv.in/wp-content/uploads/2024/12/smetv-2048x956.png"
              alt="SMEtv"
              width={150}
              height={70}
              unoptimized
              className="h-10 w-auto object-contain filter brightness-200"
            />
          </Link>
          <p className="max-w-md text-slate-400 leading-relaxed">
            SME TV is India’s premier digital news platform dedicated to micro, small, and medium
            enterprises, startups, and economic growth stories.
          </p>
          <div className="flex flex-wrap justify-center gap-6 font-bold uppercase tracking-wider text-slate-300">
            <Link href="/about" className="hover:text-[#e11d48] transition-colors">
              About Us
            </Link>
            <Link href="/news" className="hover:text-[#e11d48] transition-colors">
              News
            </Link>
            <Link href="/events" className="hover:text-[#e11d48] transition-colors">
              Events &amp; Opportunities
            </Link>
            <Link href="/activities" className="hover:text-[#e11d48] transition-colors">
              Activities
            </Link>
            <Link href="/videos" className="hover:text-[#e11d48] transition-colors">
              Videos
            </Link>
            <Link href="/contact" className="hover:text-[#e11d48] transition-colors">
              Contact Us
            </Link>
            <Link href="/register" className="hover:text-[#e11d48] transition-colors">
              Register
            </Link>
          </div>
          <small className="text-slate-500">
            © {new Date().getFullYear()} SME TV Network. All rights reserved.
          </small>
        </div>
      </footer>

      <MobileBottomNav />
    </>
  );
}
