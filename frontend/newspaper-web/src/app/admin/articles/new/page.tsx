// src/app/admin/articles/new/page.tsx
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { RichTextEditor } from '@/components/cms/RichTextEditor';

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:5000';

export default function NewArticlePage() {
  const router = useRouter();
  const [saving, setSaving] = useState(false);

  const [headline, setHeadline] = useState('');
  const [subheadline, setSubheadline] = useState('');
  const [byline, setByline] = useState('');
  const [summary, setSummary] = useState('');
  const [heroImageUrl, setHeroImageUrl] = useState('');
  const [contentHtml, setContentHtml] = useState('');

  const handleSubmit = async (publishImmediately: boolean) => {
    setSaving(true);
    try {
      const plainText = contentHtml.replace(/<[^>]+>/g, ' ').trim();
      const wordCount = plainText ? plainText.split(/\s+/).length : 0;
      const estimatedReadMinutes = Math.max(1, Math.ceil(wordCount / 200));

      const res = await fetch(`${API_BASE}/admin/articles`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          headline,
          subheadline: subheadline || null,
          byline: byline || null,
          summary: summary || null,
          heroImageUrl: heroImageUrl || null,
          contentHtml,
          estimatedReadMinutes,
          isPublished: publishImmediately,
        }),
      });

      if (!res.ok) throw new Error('Failed to save article');
      router.push('/admin');
      router.refresh();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Error saving article');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-serif font-bold">Write New Article</h1>
        <div className="flex items-center gap-3">
          <button
            type="button"
            disabled={saving || !headline}
            onClick={() => handleSubmit(false)}
            className="px-4 py-2 rounded border border-stone-300 bg-white text-sm font-medium hover:bg-stone-50 disabled:opacity-50"
          >
            Save Draft
          </button>
          <button
            type="button"
            disabled={saving || !headline}
            onClick={() => handleSubmit(true)}
            className="px-4 py-2 rounded bg-stone-900 text-white text-sm font-medium hover:bg-stone-800 disabled:opacity-50"
          >
            {saving ? 'Publishing...' : 'Publish Article'}
          </button>
        </div>
      </div>

      <div className="bg-white p-6 rounded-lg border border-stone-200 space-y-4 shadow-sm">
        <div>
          <label className="block text-xs font-semibold uppercase text-stone-500 mb-1">
            Headline *
          </label>
          <input
            type="text"
            dir="rtl"
            value={headline}
            onChange={(e) => setHeadline(e.target.value)}
            placeholder="Main broadsheet headline..."
            className="w-full text-2xl font-serif font-bold border-b border-stone-300 pb-2 focus:outline-none focus:border-stone-900"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase text-stone-500 mb-1">
            Subheadline / Deck
          </label>
          <input
            type="text"
            dir="rtl"
            value={subheadline}
            onChange={(e) => setSubheadline(e.target.value)}
            className="w-full text-base font-serif border-b border-stone-300 pb-2 focus:outline-none focus:border-stone-900"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          <div>
            <label className="block text-xs font-semibold uppercase text-stone-500 mb-1">
              Byline
            </label>
            <input
              type="text"
              dir="rtl"
              value={byline}
              onChange={(e) => setByline(e.target.value)}
              className="w-full rounded border border-stone-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-stone-500 mb-1">
              Hero Image URL
            </label>
            <input
              type="url"
              value={heroImageUrl}
              onChange={(e) => setHeroImageUrl(e.target.value)}
              placeholder="https://..."
              className="w-full rounded border border-stone-300 px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase text-stone-500 mb-1">
            Teaser Summary (shown on front page slots)
          </label>
          <textarea
            dir="rtl"
            rows={2}
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            className="w-full rounded border border-stone-300 px-3 py-2 text-sm font-serif"
          />
        </div>
      </div>

      <RichTextEditor content={contentHtml} onChange={setContentHtml} dir="rtl" />
    </div>
  );
}
