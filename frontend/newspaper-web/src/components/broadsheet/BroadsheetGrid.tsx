// src/components/broadsheet/BroadsheetGrid.tsx
import Link from "next/link";
import { BroadsheetSlotDto } from "@/lib/types";

export function BroadsheetGrid({ slots }: { slots: BroadsheetSlotDto[] }) {
  // Sort by rowOrder then columnStart so DOM order (and mobile stacking) matches the broadsheet layout
  const sortedSlots = [...slots].sort(
    (a, b) => a.rowOrder - b.rowOrder || a.columnStart - b.columnStart
  );

  return (
    <main dir="rtl" className="max-w-7xl mx-auto px-4 md:px-8 py-6 bg-[#faf8f5] min-h-screen">
      {/* 6-Column Broadsheet Grid on Desktop, Stacked on Mobile */}
      <div className="grid grid-cols-1 md:grid-cols-6 gap-6">
        {sortedSlots.map((slot) => {
          const { article } = slot;
          if (!article) return null;

          const isLead = slot.slotType === "LeadBanner" || slot.columnSpan >= 4;
          const isFeature = slot.slotType === "Feature";
          const isBrief = slot.slotType === "SidebarBrief";

          const colStart = Math.min(Math.max(slot.columnStart, 1), 6);
          const colSpan = Math.min(Math.max(slot.columnSpan, 1), 7 - colStart);

          return (
            <article
              key={slot.slotId}
              style={
                {
                  "--col-start": colStart,
                  "--col-span": colSpan,
                } as React.CSSProperties
              }
              className={`col-span-1 md:[grid-column:var(--col-start)/span_var(--col-span)] border-b border-stone-300 pb-6 md:border-e md:pe-6 md:last:border-e-0 flex flex-col justify-between group ${
                isLead ? "border-t-2 border-t-stone-900 pt-4" : ""
              } ${isBrief ? "bg-stone-100/70 p-4 border border-stone-200 rounded-sm" : ""}`}
            >
              <Link href={`/article/${article.slug}`} className="block space-y-3">
                {/* Show hero image for LeadBanner and Feature slots */}
                {article.heroImageUrl && (isLead || isFeature) && (
                  <div className="overflow-hidden border border-stone-300 mb-3">
                    <img
                      src={article.heroImageUrl}
                      alt={article.headline}
                      className={`w-full object-cover grayscale-[15%] group-hover:scale-[1.01] transition-transform duration-300 ${
                        isLead ? "h-72" : "h-48"
                      }`}
                    />
                  </div>
                )}

                {isBrief && (
                  <span className="inline-block text-[11px] font-bold tracking-wide text-stone-500 border-b border-stone-300 pb-0.5">
                    خبر کوتاه 
                  </span>
                )}
 
                <h2
                  className={`font-serif font-bold text-stone-950 group-hover:text-stone-700 leading-snug ${
                    isLead
                      ? "text-3xl md:text-4xl"
                      : isBrief
                        ? "text-lg"
                        : "text-xl md:text-2xl"
                  }`}
                >
                  {article.headline}
                </h2>

                {article.subheadline && !isBrief && (
                  <p className="font-serif text-stone-700 text-base leading-relaxed">
                    {article.subheadline}
                  </p>
                )}

                <p className="text-xs text-stone-500 font-medium">
                  نوشتهٔ {article.byline} · زمان مطالعه:{" "}
                  {(article.estimatedReadMinutes ?? 3).toLocaleString("fa-IR")} دقیقه
                </p>

                <p
                  className={`font-serif text-stone-800 leading-8 text-justify ${
                    isBrief ? "text-xs line-clamp-3" : "text-sm md:text-base"
                  }`}
                >
                  {article.summary}
                </p>
              </Link>

              <div className="pt-3">
                <Link
                  href={`/article/${article.slug}`}
                  className="text-xs font-bold text-stone-900 group-hover:underline"
                >
                  ادامهٔ مطلب ←
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </main>
  );
}
