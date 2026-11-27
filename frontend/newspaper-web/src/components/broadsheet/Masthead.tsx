// src/components/broadsheet/Masthead.tsx
import Link from "next/link";
import { EditionSummary } from "@/lib/types";

interface MastheadProps {
  edition: EditionSummary;
  activePageSlug: string;
}

export function Masthead({ edition, activePageSlug }: MastheadProps) {
  const formattedDate = new Date(edition.issueDate).toLocaleDateString("fa-IR", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <header className="border-b-4 border-double border-stone-900 bg-[#faf8f5] text-stone-900 pt-4 pb-2 px-4 md:px-8">
      {/* Top Meta Bar */}
      <div className="max-w-7xl mx-auto flex justify-between items-center text-xs tracking-normal text-stone-600 border-b border-stone-300 pb-2">
        <span>{formattedDate}</span>
        <span>شمارهٔ {edition.editionCode}</span>
        <span>نسخهٔ دیجیتال رایگان</span>
      </div>

      {/* Main Newspaper Nameplate */}
      <div className="max-w-7xl mx-auto py-6 text-center">
        <Link
          href="/"
          className="font-serif text-4xl sm:text-6xl md:text-7xl font-bold text-stone-950 leading-tight"
        >
          {edition.mastheadTitle}
        </Link>
      </div>

      {/* Page Navigation Bar */}
      <nav className="max-w-7xl mx-auto border-t-2 border-b border-stone-900 py-2.5 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm font-semibold">
        {edition.pages.map((page) => {
          const href = page.pageNumber === 1 ? "/" : `/${page.slug}`;
          const isActive = page.slug === activePageSlug;

          return (
            <Link
              key={page.slug}
              href={href}
              className={`transition-colors pb-0.5 ${
                isActive
                  ? "text-stone-950 border-b-2 border-stone-950 font-bold"
                  : "text-stone-600 hover:text-stone-950"
              }`}
            >
              <span className="text-xs text-stone-400 me-1.5">
                صفحهٔ {page.pageNumber.toLocaleString("fa-IR")}
              </span>
              {page.title}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
