// src/app/admin/editions/[id]/page.tsx
'use client';

import { useEffect, useState, use } from 'react';
import { useRouter } from 'next/navigation';
import { Send, Save } from 'lucide-react';
import { BroadsheetSlotBuilder } from '@/components/cms/BroadsheetSlotBuilder';
import { ArticleDto, EditionDto, PageSlotDto } from '@/types/cms';

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:5000';

export default function EditionBuilderPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();

  const [edition, setEdition] = useState<EditionDto | null>(null);
  const [articles, setArticles] = useState<ArticleDto[]>([]);
  const [activePageId, setActivePageId] = useState<number | null>(null);
  const [slots, setSlots] = useState<PageSlotDto[]>([]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    async function load() {
      const [edRes, artRes] = await Promise.all([
        fetch(`${API_BASE}/admin/editions/${id}`),
        fetch(`${API_BASE}/admin/articles?publishedOnly=true`),
      ]);
      if (edRes.ok) {
        const edData: EditionDto = await edRes.json();
        setEdition(edData);
        if (edData.pages.length > 0) {
          setActivePageId(edData.pages[0].id);
          setSlots(edData.pages[0].slots);
        }
      }
      if (artRes.ok) {
        setArticles(await artRes.json());
      }
    }
    load();
  }, [id]);

  const handleSelectPage = (pageId: number) => {
    if (!edition) return;
    setActivePageId(pageId);
    const page = edition.pages.find((p) => p.id === pageId);
    setSlots(page?.slots ?? []);
  };

  const handleSaveLayout = async () => {
    if (!activePageId) return;
    setBusy(true);
    try {
      const res = await fetch(`${API_BASE}/admin/editions/${id}/pages/${activePageId}/slots`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(slots),
      });
      if (!res.ok) throw new Error('Failed to save layout');

      // Sync local edition state
      setEdition((prev) =>
        prev
          ? {
              ...prev,
              pages: prev.pages.map((p) => (p.id === activePageId ? { ...p, slots } : p)),
            }
          : null
      );
      alert('Page layout saved.');
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Save failed');
    } finally {
      setBusy(false);
    }
  };

  const handlePublishEdition = async () => {
    setBusy(true);
    try {
      const res = await fetch(`${API_BASE}/admin/editions/${id}/publish`, {
        method: 'POST',
      });
      if (!res.ok) throw new Error('Failed to publish edition');
      router.push('/admin');
      router.refresh();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Publish failed');
    } finally {
      setBusy(false);
    }
  };

  if (!edition) {
    return <div className="py-12 text-center text-stone-500">Loading edition layout...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-5 rounded-lg border border-stone-200 shadow-sm">
        <div>
          <span className="text-xs font-mono uppercase text-stone-500">
            Edition {edition.editionCode} • {edition.issueDate}
          </span>
          <h1 className="text-2xl font-serif font-bold">{edition.mastheadTitle}</h1>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            disabled={busy}
            onClick={handleSaveLayout}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded border border-stone-300 bg-white text-sm font-medium hover:bg-stone-50 disabled:opacity-50"
          >
            <Save className="w-4 h-4" /> Save Page Slots
          </button>

          <button
            type="button"
            disabled={busy}
            onClick={handlePublishEdition}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-emerald-700 text-white text-sm font-medium hover:bg-emerald-800 disabled:opacity-50"
          >
            <Send className="w-4 h-4" /> Publish Edition
          </button>
        </div>
      </div>

      {/* Page Tabs */}
      <div className="flex items-center gap-2 border-b border-stone-300 pb-2">
        {edition.pages.map((page) => (
          <button
            key={page.id}
            type="button"
            onClick={() => handleSelectPage(page.id)}
            className={`px-4 py-2 rounded-t text-sm font-medium transition-colors ${
              activePageId === page.id
                ? 'bg-stone-900 text-white'
                : 'bg-white text-stone-700 hover:bg-stone-200'
            }`}
          >
            P.{page.pageNumber} — {page.title}
          </button>
        ))}
      </div>

      {/* 6-Column Visual Builder */}
      <BroadsheetSlotBuilder
        slots={slots}
        articles={articles}
        onChange={setSlots}
        dir="rtl"
      />
    </div>
  );
}
