'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Save, ArrowRight, CheckCircle2, AlertCircle } from 'lucide-react';
import { BroadsheetSlotBuilder } from '@/components/cms/BroadsheetSlotBuilder';
import { savePageLayout } from '@/lib/cms-api';
import { ArticleDto, PageSlotDto } from '@/types/cms';

interface PageLayoutEditorProps {
  editionId: string;
  pageNumber: number;
  pageSlug: string;
  pageTitle: string;
  mastheadTitle: string;
  initialSlots: PageSlotDto[];
  articles: ArticleDto[];
}

export function PageLayoutEditor({
  editionId,
  pageNumber,
  pageSlug,
  pageTitle,
  mastheadTitle,
  initialSlots,
  articles,
}: PageLayoutEditorProps) {
  const [slots, setSlots] = useState<PageSlotDto[]>(initialSlots);
  const [isDirty, setIsDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const handleSave = async () => {
    setSaving(true);
    setStatus(null);
    try {
      await savePageLayout(editionId, pageNumber, pageSlug, pageTitle, slots);
      setIsDirty(false);
      setStatus({ type: 'ok', text: 'چیدمان صفحه با موفقیت ذخیره شد.' });
    } catch (err) {
      setStatus({
        type: 'err',
        text: err instanceof Error ? err.message : 'خطا در ارتباط با سرور',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div dir="rtl" className="max-w-7xl mx-auto px-4 md:px-8 py-6 space-y-6">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-300 pb-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs text-stone-500">
            <Link
              href="/cms/editions"
              className="inline-flex items-center gap-1 hover:text-stone-900"
            >
              <ArrowRight className="w-3.5 h-3.5" />
              بازگشت به فهرست شماره‌ها
            </Link>
            <span>/</span>
            <span>{mastheadTitle}</span>
          </div>
          <h1 className="text-2xl font-serif font-bold text-stone-900">
            صفحه‌آرایی: {pageTitle} (صفحه {pageNumber.toLocaleString('fa-IR')})
          </h1>
        </div>

        <div className="flex items-center gap-3">
          {isDirty && (
            <span className="text-xs text-amber-700 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded">
              تغییرات ذخیره‌نشده
            </span>
          )}
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="inline-flex items-center gap-2 bg-emerald-700 text-white px-5 py-2.5 rounded text-sm font-medium hover:bg-emerald-800 disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            {saving ? 'در حال ذخیره...' : 'ذخیره چیدمان'}
          </button>
        </div>
      </div>

      {/* Save Feedback Banner */}
      {status && (
        <div
          className={`flex items-center gap-2 px-4 py-3 rounded text-sm border ${
            status.type === 'ok'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-red-50 border-red-200 text-red-700'
          }`}
        >
          {status.type === 'ok' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          <span>{status.text}</span>
        </div>
      )}

      {/* Broadsheet Slot Builder */}
      <BroadsheetSlotBuilder
        slots={slots}
        articles={articles}
        onChange={(updated) => {
          setSlots(updated);
          setIsDirty(true);
          setStatus(null);
        }}
        dir="rtl"
      />
    </div>
  );
}
