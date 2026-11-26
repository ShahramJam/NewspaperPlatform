import Link from "next/link";
import { BroadsheetSlotDto } from "@/lib/types";

export function BroadsheetGrid({ slots }: { slots: BroadsheetSlotDto[] }) {
  return (
    <main className="max-w-7xl mx-auto px-4 md:px-8 py-6 bg-[#faf8f5] min-h-screen">
      {/* 6-Column Broadsheet Grid on Desktop, Stacked on Mobile */}
      <div className="grid grid-cols-1 md:grid-cols-6 gap-6">
        {slots.map((slot) => {
          const { article } = slot;
          const isLead = slot.slotType === "LeadBanner" || slot.columnSpan >= 4;

          return (
            <article
              key={slot.slotId}
              style={{
                gridColumn: `span ${Math.min(slot.columnSpan, 6)} / span ${Math.min(slot.columnSpan, 6)}`,
              }}
              className="col-span-1 border-b border-stone-300 pb-6 md:border-r md:pr-6 md:last:border-r-0 flex flex-col justify-between group"
            >
              <Link href={`/article/${article.slug}`} className="block space-y-2.5">
                {article.heroImageUrl && isLead && (
                  <div className="overflow-hidden border border-stone-300 mb-3">
                    <img
                      src={article.heroImageUrl}
                      alt={article.headline}
                      className="w-full h-72 object-cover grayscale-[15%] group-hover:scale-[1.01] transition-transform duration-300"
                    />
                  </div>
                )}

                <h2
                  className={`font-serif font-bold text-stone-950 group-hover:text-stone-700 leading-tight ${
                    isLead ? "text-3xl md:text-4xl" : "text-xl md:text-2xl"
                  }`}
                >
                  {article.headline}
                </h2>

                {article.subheadline && (
                  <p className="font-serif italic text-stone-700 text-base leading-snug">
                    {article.subheadline}
                  </p>
                )}

                <p className="text-xs uppercase tracking-wider text-stone-500 font-medium">
                  By {article.byline} · {article.estimatedReadMinutes} min read
                </p>

                <p className="font-serif text-stone-800 text-sm md:text-base leading-relaxed text-justify">
                  {article.summary}
                </p>
              </Link>

              <div className="pt-3">
                <Link
                  href={`/article/${article.slug}`}
                  className="text-xs font-bold uppercase tracking-widest text-stone-900 group-hover:underline"
                >
                  Open Full Story →
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </main>
  );
}
