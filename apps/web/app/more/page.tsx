
import Link from 'next/link';
import {
  FaCalendarAlt,
  FaChartLine,
  FaChevronRight,
  FaEnvelope,
  FaHandshake,
  FaInfoCircle,
  FaLayerGroup,
  FaLightbulb,
  FaUserPlus,
  FaUserTie,
  FaUsers,
} from 'react-icons/fa';

import Breadcrumbs from '../../components/Breadcrumbs';

export const metadata = {
  title: 'More | SME TV',
  description: 'Explore SME TV events, opportunities, activities and more.',
};

const menuGroups = [
  {
    title: 'Explore',
    links: [
      { label: 'Events', href: '/events', icon: FaCalendarAlt },
      { label: 'Opportunities', href: '/opportunities', icon: FaLightbulb },
      { label: 'Activities', href: '/activities', icon: FaLayerGroup },
      // { label: 'Markets', href: '/#market', icon: FaChartLine },
    ],
  },
  {
    title: 'About SME TV',
    links: [
      { label: 'About Us', href: '/about', icon: FaInfoCircle },
      { label: 'Founder', href: '/founder', icon: FaUserTie },
      { label: 'Initiated By', href: '/initiated-by', icon: FaUsers },
      { label: 'Our Partners', href: '/partners', icon: FaHandshake },
      { label: 'Partnership', href: '/partnership', icon: FaHandshake },
    ],
  },
  {
    title: 'Get in Touch',
    links: [
      { label: 'Contact Us', href: '/contact', icon: FaEnvelope },
      // { label: 'Register', href: '/register', icon: FaUserPlus },
    ],
  },
] as const;

export default function MorePage() {
  return (
    <main className="mx-auto w-full max-w-lg px-4 pb-24 pt-4">

      <Breadcrumbs items={[{ label: 'More' }]} />

      {/* Page Heading */}

      <header className="mb-5 mt-4">
        <div className="flex items-center gap-2.5">
          <span
            aria-hidden="true"
            className="h-6 w-1 rounded-full bg-[#d92867]"
          />

          <h1 className="text-2xl font-bold tracking-tight text-[#1e1b4b]">
            More
          </h1>
        </div>

        <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
          Explore more from SME TV.
        </p>
      </header>

      {/* Menu Groups */}

      <div className="space-y-5">
        {menuGroups.map(({ title, links }) => (
          <section key={title} aria-label={title}>

            {/* Section Heading */}

            <h2 className="mb-2.5 text-[15px] font-bold text-[#1e1b4b]">
              {title}
            </h2>

            {/* Menu Card */}

            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
              {links.map(({ label, href, icon: Icon }) => (
                <Link
                  key={href}
                  href={href}
                  className="
                    group flex min-h-[56px]
                    items-center gap-3
                    border-b border-slate-100
                    px-3.5 py-2.5
                    transition-colors duration-150
                    last:border-b-0
                    hover:bg-slate-50
                    active:bg-[#f3f2fa]
                    focus-visible:outline
                    focus-visible:outline-2
                    focus-visible:outline-inset
                    focus-visible:outline-[#d92867]
                  "
                >

                  {/* Menu Icon */}

                  <span
                    className="
                      flex h-9 w-9 shrink-0
                      items-center justify-center
                      rounded-lg bg-[#f3f2fa]
                      text-[#1e1b4b]
                    "
                  >
                    <Icon
                      aria-hidden="true"
                      className="text-[15px]"
                    />
                  </span>

                  {/* Menu Label */}

                  <span className="min-w-0 flex-1 text-[14px] font-medium text-[#1e1b4b]">
                    {label}
                  </span>

                  {/* Arrow */}

                  <FaChevronRight
                    aria-hidden="true"
                    className="shrink-0 text-[10px] text-slate-400"
                  />

                </Link>
              ))}
            </div>
          </section>
        ))}
      </div>

    </main>
  );
}
