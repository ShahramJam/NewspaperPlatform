'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Newspaper, FileText, PenSquare, ExternalLink } from 'lucide-react';

const NAV_ITEMS = [
  {
    href: '/cms/editions',
    label: 'شماره‌ها و صفحه‌آرایی',
    icon: Newspaper,
  },
  {
    href: '/cms/articles',
    label: 'مطالب و مقالات',
    icon: FileText,
  },
  {
    href: '/cms/articles/new',
    label: 'مطلب جدید',
    icon: PenSquare,
  },
];

export function CmsNavBar() {
  const pathname = usePathname();

  return (
    <header
      dir="rtl"
      className="sticky top-0 z-40 bg-stone-950 text-stone-100 border-b border-stone-800 shadow-sm"
    >
      <div className="max-w-7xl mx-auto px-4 md:px-8 h-14 flex items-center justify-between gap-4">
        {/* Brand + Navigation Links */}
        <div className="flex items-center gap-6">
          <Link
            href="/cms/editions"
            className="font-serif font-bold text-lg tracking-tight text-amber-50 flex items-center gap-2"
          >
            <span>تحریریه روزنامه</span>
            <span className="text-[11px] font-sans font-normal bg-stone-800 text-stone-300 px-2 py-0.5 rounded">
              CMS
            </span>
          </Link>

          <nav className="flex items-center gap-1 sm:gap-2">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.href === '/cms/articles'
                  ? pathname === '/cms/articles' ||
                    (pathname.startsWith('/cms/articles/') && pathname !== '/cms/articles/new')
                  : pathname === item.href || pathname.startsWith(`${item.href}/`);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs sm:text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-amber-500/20 text-amber-200 border border-amber-400/30'
                      : 'text-stone-300 hover:text-white hover:bg-stone-800'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Public Site Preview Link */}
        <Link
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-xs text-stone-300 hover:text-white border border-stone-700 hover:border-stone-500 px-3 py-1.5 rounded transition-colors"
        >
          <span>مشاهده سایت</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </Link>
      </div>
    </header>
  );
}
