import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { getCmsArticles, getCmsEditionPage } from '@/lib/cms-api';
import { PageLayoutEditor } from '@/components/cms/PageLayoutEditor';

async function EditionPageEditorLoader({
  params,
}: {
  params: Promise<{ id: string; pageNumber: string }>;
}) {
  const { id, pageNumber } = await params;
  const parsedPageNumber = Number(pageNumber);

  if (!Number.isInteger(parsedPageNumber) || parsedPageNumber < 1) {
    return notFound();
  }

  const [pageData, articles] = await Promise.all([
    getCmsEditionPage(id, parsedPageNumber),
    getCmsArticles(),
  ]);

  if (!pageData) {
    return notFound();
  }

  return (
    <PageLayoutEditor
      editionId={id}
      pageNumber={parsedPageNumber}
      pageSlug={pageData.slug}
      pageTitle={pageData.title}
      mastheadTitle={pageData.mastheadTitle}
      initialSlots={pageData.slots}
      articles={articles}
    />
  );
}

export default function CmsEditionPageLayoutRoute({
  params,
}: {
  params: Promise<{ id: string; pageNumber: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div
          dir="rtl"
          className="max-w-7xl mx-auto px-4 md:px-8 py-12 text-center text-stone-500 font-serif"
        >
          در حال بارگذاری ویرایشگر صفحه‌آرایی...
        </div>
      }
    >
      <EditionPageEditorLoader params={params} />
    </Suspense>
  );
}
