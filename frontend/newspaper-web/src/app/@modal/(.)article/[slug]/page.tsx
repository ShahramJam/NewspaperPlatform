// src/app/@modal/(.)article/[slug]/page.tsx
import { notFound } from "next/navigation";
import { getArticleBySlug } from "@/lib/api";
import { ReadingModeOverlay } from "@/components/reader/ReadingModeOverlay";

export default async function InterceptedArticleModal({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = await getArticleBySlug(decodeURIComponent(slug));
  if (!article) return notFound();

  return <ReadingModeOverlay article={article} isModal={true} />;
}
