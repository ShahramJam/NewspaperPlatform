import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { getCmsArticleById } from '@/lib/cms-api';
import { ArticleEditorForm } from '@/components/cms/ArticleEditorForm';

async function EditArticleLoader({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const article = await getCmsArticleById(id);
  if (!article) return notFound();
  return <ArticleEditorForm initialArticle={article} />;
}

export default function EditCmsArticlePage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense
      fallback={
        <div dir="rtl" className="max-w-5xl mx-auto px-4 py-12 text-center text-stone-500 font-serif">
          در حال بارگذاری مطلب...
        </div>
      }
    >
      <EditArticleLoader params={params} />
    </Suspense>
  );
}
