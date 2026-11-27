import { Suspense } from 'react';
import Link from 'next/link';
import { Plus, FileText, CheckCircle2, Clock } from 'lucide-react';
import { getAllCmsArticles } from '@/lib/cms-api';

async function ArticlesTableLoader() {
  const articles = await getAllCmsArticles();

  return (
    <div dir="rtl" className="max-w-6xl mx-auto px-4 md:px-8 py-8 space-y-6">
      <div className="flex items-center justify-between border-b border-stone-300 pb-4">
        <div>
          <h1 className="text-2xl font-serif font-bold text-stone-900">مدیریت مطالب و مقالات</h1>
          <p className="text-sm text-stone-600 mt-1">
            {articles.length.toLocaleString('fa-IR')} مطلب ثبت‌شده
          </p>
        </div>

        <Link
          href="/cms/articles/new"
          className="inline-flex items-center gap-2 bg-stone-900 text-white px-4 py-2.5 rounded text-sm font-medium hover:bg-stone-800"
        >
          <Plus className="w-4 h-4" />
          مطلب جدید
        </Link>
      </div>

      <div className="bg-white border border-stone-300 rounded-lg overflow-hidden">
        <table className="w-full text-sm text-right">
          <thead className="bg-stone-100 border-b border-stone-300 text-xs text-stone-600">
            <tr>
              <th className="py-3 px-4">تیتر</th>
              <th className="py-3 px-4">سرویس</th>
              <th className="py-3 px-4">نویسنده</th>
              <th className="py-3 px-4">وضعیت</th>
              <th className="py-3 px-4 text-left">عملیات</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-200">
            {articles.map((art) => (
              <tr key={art.id} className="hover:bg-stone-50">
                <td className="py-3 px-4 font-serif font-bold text-stone-900">{art.headline}</td>
                <td className="py-3 px-4 text-stone-600">{art.section}</td>
                <td className="py-3 px-4 text-stone-600">{art.byline}</td>
                <td className="py-3 px-4">
                  {art.isPublished ? (
                    <span className="inline-flex items-center gap-1 text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">
                      <CheckCircle2 className="w-3 h-3" /> منتشرشده
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs text-amber-800 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded">
                      <Clock className="w-3 h-3" /> پیش‌نویس
                    </span>
                  )}
                </td>
                <td className="py-3 px-4 text-left">
                  <Link
                    href={`/cms/articles/${art.id}`}
                    className="inline-flex items-center gap-1 text-xs font-medium text-stone-800 hover:underline"
                  >
                    <FileText className="w-3.5 h-3.5" /> ویرایش
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function CmsArticlesListPage() {
  return (
    <Suspense
      fallback={
        <div dir="rtl" className="max-w-6xl mx-auto px-4 py-12 text-center text-stone-500 font-serif">
          در حال بارگذاری فهرست مطالب...
        </div>
      }
    >
      <ArticlesTableLoader />
    </Suspense>
  );
}
