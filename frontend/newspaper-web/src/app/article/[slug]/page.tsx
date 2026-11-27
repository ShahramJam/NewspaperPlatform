import { notFound } from "next/navigation";
import { getArticleBySlug } from "@/lib/api";
import { ReadingModeOverlay } from "@/components/reader/ReadingModeOverlay";

export default async function DirectArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
   const decodedSlug = decodeURIComponent(slug);
  const article = await getArticleBySlug(decodedSlug);
  if (!article) return notFound();

  return <ReadingModeOverlay article={article} isModal={false} />;
}



 