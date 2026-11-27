// src/app/[pageSlug]/page.tsx
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getEditionPage, getLatestEdition } from "@/lib/api";
import { Masthead } from "@/components/broadsheet/Masthead";
import { BroadsheetGrid } from "@/components/broadsheet/BroadsheetGrid";

async function SectionContent({
  params,
}: {
  params: Promise<{ pageSlug: string }>;
}) {
  const { pageSlug } = await params;
  const decodedSlug = decodeURIComponent(pageSlug);

  const [edition, pageData] = await Promise.all([
    getLatestEdition(),
    getEditionPage(decodedSlug),
  ]);

  if (!edition || !pageData) return notFound();

  return (
    <>
      <Masthead edition={edition} activePageSlug={decodedSlug} />
      <BroadsheetGrid slots={pageData.slots} />
    </>
  );
}

export default function SectionPage({
  params,
}: {
  params: Promise<{ pageSlug: string }>;
}) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#faf8f5]" />}>
      <SectionContent params={params} />
    </Suspense>
  );
}
