// src/app/@modal/(.)article/[slug]/page.tsx
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getArticleBySlug } from "@/lib/api";
import { ReadingModeOverlay } from "@/components/reader/ReadingModeOverlay";

async function ArticleModalLoader({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = await getArticleBySlug(decodeURIComponent(slug));
  if (!article) return notFound();

  return <ReadingModeOverlay article={article} isModal={true} />;
}

export default function InterceptedArticleModal({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="rounded-lg bg-[#FAF8F5] px-6 py-4 font-serif text-stone-700 shadow-xl">
            Loading article...
          </div>
        </div>
      }
    >
      <ArticleModalLoader params={params} />
    </Suspense>
  );
}
