import { Suspense } from 'react';
import { getCmsEditions } from '@/lib/cms-api';
import { EditionsManager } from '@/components/cms/EditionsManager';

async function EditionsListLoader() {
  const editions = await getCmsEditions();
  return <EditionsManager initialEditions={editions} />;
}

export default function CmsEditionsRoute() {
  return (
    <Suspense
      fallback={
        <div
          dir="rtl"
          className="max-w-6xl mx-auto px-4 md:px-8 py-12 text-center text-stone-500 font-serif"
        >
          در حال بارگذاری فهرست شماره‌ها...
        </div>
      }
    >
      <EditionsListLoader />
    </Suspense>
  );
}
