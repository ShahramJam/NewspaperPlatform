// src/app/page.tsx
import { notFound } from "next/navigation";
import { getEditionPage, getLatestEdition } from "@/lib/api";
import { Masthead } from "@/components/broadsheet/Masthead";
import { BroadsheetGrid } from "@/components/broadsheet/BroadsheetGrid";

export default async function FrontPage() {
  const [edition, frontPage] = await Promise.all([
    getLatestEdition(),
    getEditionPage("front-page"),
  ]);

  if (!edition || !frontPage) return notFound();

  return (
    <>
      <Masthead edition={edition} activePageSlug="front-page" />
      <BroadsheetGrid slots={frontPage.slots} />
    </>
  );
}
