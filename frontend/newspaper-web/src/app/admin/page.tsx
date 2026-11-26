// src/app/admin/page.tsx
import Link from 'next/link';
import { Plus, FileText, Layers } from 'lucide-react';
import { EditionDto, ArticleDto } from '@/types/cms';

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:5000';

async function getNewsroomData() {
  const [editionsRes, articlesRes] = await Promise.all([
    fetch(`${API_BASE}/admin/editions`, { cache: 'no-store' }),
    fetch(`${API_BASE}/admin/articles`, { cache: 'no-store' }),
  ]);

  const editions: EditionDto[] = editionsRes.ok ? await editionsRes.json() : [];
  const articles: ArticleDto[] = articlesRes.ok ? await articlesRes.json() : [];
  return { editions, articles };
}

export default async function NewsroomOverviewPage() {
  const { editions, articles } = await getNewsroomData();

  return (
    <div className="space-y-10">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-serif font-bold">Editorial Desk</h1>
          <p className="text-stone-600 text-sm mt-1">
            Manage daily broadsheet editions and filed stories.
          </p>
        </div>

        <Link
          href="/admin/articles/new"
          className="inline-flex items-center gap-2 bg-stone-900 text-white px-4 py-2.5 rounded-md text-sm font-medium hover:bg-stone-800"
        >
          <Plus className="w-4 h-4" /> Write Article
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Editions Panel */}
        <section className="bg-white rounded-lg border border-stone-200 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-serif text-xl font-bold flex items-center gap-2">
              <Layers className="w-5 h-5 text-stone-500" /> Editions
            </h2>
          </div>

          <div className="divide-y divide-stone-200">
            {editions.length === 0 ? (
              <p className="text-sm text-stone-500 py-6">No editions found.</p>
            ) : (
              editions.map((edition) => (
                <div key={edition.id} className="py-3.5 flex items-center justify-between">
                  <div>
                    <div className="font-medium text-stone-900">
                      {edition.mastheadTitle} ({edition.editionCode})
                    </div>
                    <div className="text-xs text-stone-500">Issue Date: {edition.issueDate}</div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span
                      className={`text-xs px-2.5 py-0.5 rounded-full font-medium ${
                        edition.status === 'Published'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {edition.status}
                    </span>
                    <Link
                      href={`/admin/editions/${edition.id}`}
                      className="text-sm font-medium text-stone-900 underline hover:text-stone-600"
                    >
                      Layout Builder
                    </Link>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        {/* Articles Panel */}
        <section className="bg-white rounded-lg border border-stone-200 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-serif text-xl font-bold flex items-center gap-2">
              <FileText className="w-5 h-5 text-stone-500" /> Recent Articles
            </h2>
          </div>

          <div className="divide-y divide-stone-200">
            {articles.length === 0 ? (
              <p className="text-sm text-stone-500 py-6">No articles written yet.</p>
            ) : (
              articles.map((article) => (
                <div key={article.id} className="py-3.5 flex items-center justify-between">
                  <div className="pr-4">
                    <div className="font-medium text-stone-900 line-clamp-1">{article.headline}</div>
                    <div className="text-xs text-stone-500">
                      {article.byline || 'Staff Reporter'} • {article.estimatedReadMinutes} min read
                    </div>
                  </div>
                  <span
                    className={`text-xs px-2.5 py-0.5 rounded-full font-medium shrink-0 ${
                      article.isPublished
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-stone-100 text-stone-600'
                    }`}
                  >
                    {article.isPublished ? 'Published' : 'Draft'}
                  </span>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
