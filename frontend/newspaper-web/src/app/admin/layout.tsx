// src/app/admin/layout.tsx
import Link from 'next/link';
import { Newspaper, FilePlus, LayoutDashboard } from 'lucide-react';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-stone-100 text-stone-900">
      <header className="bg-stone-950 text-stone-100 border-b border-stone-800">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <Link href="/admin" className="flex items-center gap-2.5 font-serif text-xl font-bold tracking-tight">
              <Newspaper className="w-5 h-5 text-amber-400" />
              <span>Newsroom CMS</span>
            </Link>

            <nav className="flex items-center gap-4 text-sm text-stone-300">
              <Link href="/admin" className="flex items-center gap-1.5 hover:text-white">
                <LayoutDashboard className="w-4 h-4" />
                Overview
              </Link>
              <Link href="/admin/articles/new" className="flex items-center gap-1.5 hover:text-white">
                <FilePlus className="w-4 h-4" />
                New Article
              </Link>
            </nav>
          </div>

          <Link
            href="/"
            target="_blank"
            className="text-xs uppercase tracking-wider border border-stone-700 px-3 py-1.5 rounded hover:bg-stone-800"
          >
            View Live Edition →
          </Link>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">{children}</main>
    </div>
  );
}
