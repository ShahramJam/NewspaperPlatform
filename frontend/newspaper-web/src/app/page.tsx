// src/app/page.tsx
import { notFound } from "next/navigation";
import { getEditionPage, getLatestEdition } from "@/lib/api";
import { Masthead } from "@/components/broadsheet/Masthead";
import { BroadsheetGrid } from "@/components/broadsheet/BroadsheetGrid";

export const instant = false;

export default async function FrontPage() {
  const slug = "صفحه-نخست";
  const [edition, frontPage] = await Promise.all([
    getLatestEdition(),
    getEditionPage(slug),
  ]);

  if (!edition || !frontPage) return notFound();

  return (
    <>
      <Masthead edition={edition} activePageSlug={slug} />
      <BroadsheetGrid slots={frontPage.slots} />
    </>
  );
}
