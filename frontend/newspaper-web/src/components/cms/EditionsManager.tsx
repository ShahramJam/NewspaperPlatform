'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Plus,
  LayoutGrid,
  CheckCircle2,
  FileEdit,
  Archive,
  Calendar,
  AlertCircle,
  FilePlus2,
} from 'lucide-react';
import { CmsEditionDto, EditionStatus } from '@/types/cms';
import { createCmsEdition, createCmsEditionPage, publishCmsEdition } from '@/lib/cms-api';

const STATUS_BADGES: Record<
  EditionStatus,
  { label: string; className: string; icon: React.ReactNode }
> = {
  Draft: {
    label: 'پیش‌نویس',
    className: 'bg-amber-100 text-amber-800 border-amber-300',
    icon: <FileEdit className="w-3.5 h-3.5" />,
  },
  Published: {
    label: 'منتشرشده',
    className: 'bg-emerald-100 text-emerald-800 border-emerald-300',
    icon: <CheckCircle2 className="w-3.5 h-3.5" />,
  },
  Archived: {
    label: 'بایگانی‌شده',
    className: 'bg-stone-200 text-stone-700 border-stone-300',
    icon: <Archive className="w-3.5 h-3.5" />,
  },
};

const PAGE_PRESETS = [
  { title: 'صفحه اول', slug: 'front-page' },
  { title: 'جامعه و شهر', slug: 'society' },
  { title: 'فرهنگ و اندیشه', slug: 'culture' },
  { title: 'اقتصاد', slug: 'business' },
  { title: 'جهان', slug: 'world' },
  { title: 'ورزش', slug: 'sports' },
];

export function EditionsManager({ initialEditions }: { initialEditions: CmsEditionDto[] }) {
  const [editions, setEditions] = useState<CmsEditionDto[]>(initialEditions);
  const [showCreate, setShowCreate] = useState(false);

  // New edition form state
  const [editionCode, setEditionCode] = useState('');
  const [mastheadTitle, setMastheadTitle] = useState('روزنامه صبح');
  const [issueDate, setIssueDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [submitting, setSubmitting] = useState(false);
  const [publishingId, setPublishingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Inline Add Page state (per edition)
  const [addingPageForEditionId, setAddingPageForEditionId] = useState<string | null>(null);
  const [newPageNumber, setNewPageNumber] = useState<number>(1);
  const [newPageTitle, setNewPageTitle] = useState<string>('صفحه اول');
  const [newPageSlug, setNewPageSlug] = useState<string>('front-page');
  const [creatingPage, setCreatingPage] = useState(false);

  const openAddPageForm = (edition: CmsEditionDto) => {
    setError(null);
    const nextNum =
      edition.pages.length > 0
        ? Math.max(...edition.pages.map((p) => p.pageNumber)) + 1
        : 1;
    const preset = PAGE_PRESETS[(nextNum - 1) % PAGE_PRESETS.length];

    setAddingPageForEditionId(edition.id);
    setNewPageNumber(nextNum);
    setNewPageTitle(preset.title);
    setNewPageSlug(nextNum <= PAGE_PRESETS.length ? preset.slug : `page-${nextNum}`);
  };

  const handleCreatePage = async (e: React.FormEvent, editionId: string) => {
    e.preventDefault();
    setCreatingPage(true);
    setError(null);
    try {
      const createdPage = await createCmsEditionPage({
        editionId,
        pageNumber: newPageNumber,
        slug: newPageSlug.trim(),
        title: newPageTitle.trim(),
      });

      setEditions((prev) =>
        prev.map((ed) =>
          ed.id === editionId
            ? {
              ...ed,
              pages: [...ed.pages, createdPage].sort(
                (a, b) => a.pageNumber - b.pageNumber
              ),
            }
            : ed
        )
      );
      setAddingPageForEditionId(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'خطا در ایجاد صفحه');
    } finally {
      setCreatingPage(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const created = await createCmsEdition({ editionCode, mastheadTitle, issueDate });
      setEditions((prev) => [created, ...prev]);
      setEditionCode('');
      setShowCreate(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'خطا در ایجاد شماره');
    } finally {
      setSubmitting(false);
    }
  };

  const handlePublish = async (editionId: string) => {
    setPublishingId(editionId);
    setError(null);
    try {
      const updated = await publishCmsEdition(editionId);
      setEditions((prev) =>
        prev.map((ed) =>
          ed.id === editionId
            ? { ...ed, status: updated.status, publishedAt: updated.publishedAt }
            : ed
        )
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'خطا در انتشار شماره');
    } finally {
      setPublishingId(null);
    }
  };
  return (
    <div dir="rtl" className="max-w-6xl mx-auto px-4 md:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-300 pb-4">
        <div>
          <h1 className="text-2xl font-serif font-bold text-stone-900">
            مدیریت شماره‌های روزنامه
          </h1>
          <p className="text-sm text-stone-600 mt-1">
            ایجاد شماره جدید، صفحه‌آرایی ستون‌ها و انتشار نسخه روز
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowCreate((v) => !v)}
          className="inline-flex items-center gap-2 bg-stone-900 text-white px-4 py-2.5 rounded text-sm font-medium hover:bg-stone-800"
        >
          <Plus className="w-4 h-4" />
          شماره جدید
        </button>
      </div>

      {error && (
        <div className="flex items-center gap-2 text-sm text-red-700 bg-red-50 border border-red-200 px-4 py-3 rounded">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Create New Edition Form */}
      {showCreate && (
        <form
          onSubmit={handleCreate}
          className="bg-stone-100 border border-stone-300 rounded-lg p-5 space-y-4"
        >
          <h2 className="font-bold text-stone-800 text-sm">ایجاد شماره تازه</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1">
                کد شماره (مثلاً 1405-09-06)
              </label>
              <input
                type="text"
                required
                value={editionCode}
                onChange={(e) => setEditionCode(e.target.value)}
                placeholder="1405-09-06"
                className="w-full rounded border border-stone-300 bg-white px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1">
                عنوان سرلوحه
              </label>
              <input
                type="text"
                required
                value={mastheadTitle}
                onChange={(e) => setMastheadTitle(e.target.value)}
                className="w-full rounded border border-stone-300 bg-white px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1">
                تاریخ انتشار (میلادی)
              </label>
              <input
                type="date"
                required
                value={issueDate}
                onChange={(e) => setIssueDate(e.target.value)}
                className="w-full rounded border border-stone-300 bg-white px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 justify-end">
            <button
              type="button"
              onClick={() => setShowCreate(false)}
              className="px-4 py-2 text-sm text-stone-600 hover:text-stone-900"
            >
              انصراف
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="bg-emerald-700 text-white px-5 py-2 rounded text-sm font-medium hover:bg-emerald-800 disabled:opacity-50"
            >
              {submitting ? 'در حال ایجاد...' : 'ایجاد شماره'}
            </button>
          </div>
        </form>
      )}

      {/* Editions List */}
      {editions.length === 0 ? (
        <div className="text-center py-16 bg-[#FAF8F5] border border-stone-300 rounded text-stone-500 font-serif">
          هنوز هیچ شماره‌ای ثبت نشده است. روی «شماره جدید» کلیک کنید.
        </div>
      ) : (
        <div className="space-y-4">
          {editions.map((edition) => {
            const badge = STATUS_BADGES[edition.status] ?? STATUS_BADGES.Draft;
            const isAddingPage = addingPageForEditionId === edition.id;

            return (
              <div
                key={edition.id}
                className="bg-white border border-stone-300 rounded-lg p-5 shadow-sm space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-3">
                      <h2 className="text-xl font-serif font-bold text-stone-900">
                        {edition.mastheadTitle}
                      </h2>
                      <span className="text-xs font-mono bg-stone-100 border border-stone-300 px-2 py-0.5 rounded text-stone-700">
                        کد: {edition.editionCode}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 text-xs font-medium px-2.5 py-0.5 rounded border ${badge.className}`}
                      >
                        {badge.icon}
                        {badge.label}
                      </span>
                    </div>

                    <p className="flex items-center gap-1.5 text-xs text-stone-500">
                      <Calendar className="w-3.5 h-3.5" />
                      تاریخ شماره: {edition.issueDate}
                    </p>
                  </div>

                  {/* Edition Actions */}
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        isAddingPage
                          ? setAddingPageForEditionId(null)
                          : openAddPageForm(edition)
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-stone-300 bg-stone-50 text-stone-800 text-xs font-medium hover:bg-stone-100"
                    >
                      <FilePlus2 className="w-3.5 h-3.5" />
                      افزودن صفحه
                    </button>

                    {edition.status !== 'Published' && (
                      <button
                        type="button"
                        onClick={() => handlePublish(edition.id)}
                        disabled={publishingId === edition.id}
                        className="px-3 py-1.5 rounded bg-emerald-700 text-white text-xs font-medium hover:bg-emerald-800 disabled:opacity-50"
                      >
                        {publishingId === edition.id ? 'در حال انتشار...' : 'انتشار شماره'}
                      </button>
                    )}
                  </div>
                </div>

                {/* Inline Add Page Form */}
                {isAddingPage && (
                  <form
                    onSubmit={(e) => handleCreatePage(e, edition.id)}
                    className="bg-stone-100 border border-stone-300 rounded p-4 space-y-3"
                  >
                    <div className="text-xs font-bold text-stone-700">
                      افزودن صفحه جدید به «{edition.mastheadTitle}»
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-stone-600 mb-1">
                          شماره صفحه
                        </label>
                        <input
                          type="number"
                          min={1}
                          required
                          value={newPageNumber}
                          onChange={(e) => setNewPageNumber(Number(e.target.value))}
                          className="w-full rounded border border-stone-300 bg-white px-3 py-1.5 text-sm"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-stone-600 mb-1">
                          عنوان صفحه (مثلاً صفحه اول)
                        </label>
                        <input
                          type="text"
                          required
                          value={newPageTitle}
                          onChange={(e) => setNewPageTitle(e.target.value)}
                          className="w-full rounded border border-stone-300 bg-white px-3 py-1.5 text-sm"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-stone-600 mb-1">
                          نامک انگلیسی (Slug)
                        </label>
                        <input
                          type="text"
                          dir="ltr"
                          required
                          value={newPageSlug}
                          onChange={(e) => setNewPageSlug(e.target.value)}
                          placeholder="front-page"
                          className="w-full rounded border border-stone-300 bg-white px-3 py-1.5 text-sm font-mono text-left"
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setAddingPageForEditionId(null)}
                        className="px-3 py-1.5 text-xs text-stone-600 hover:text-stone-900"
                      >
                        انصراف
                      </button>


                      <button
                        type="submit"
                        disabled={creatingPage}
                        className="bg-stone-900 text-white px-4 py-1.5 rounded text-xs font-medium hover:bg-stone-800 disabled:opacity-50"
                      >
                        {creatingPage ? 'در حال ثبت...' : 'ثبت صفحه'}
                      </button>
                    </div>
                  </form>
                )}

                {/* Edition Pages Grid */}
                <div className="border-t border-stone-200 pt-3">
                  <div className="text-xs font-semibold text-stone-500 mb-2">
                    صفحات این شماره (برای صفحه‌آرایی کلیک کنید):
                  </div>

                  {edition.pages.length === 0 ? (
                    <p className="text-xs text-stone-400">
                      هنوز صفحه‌ای برای این شماره تعریف نشده است. روی «افزودن صفحه» کلیک کنید.
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                      {edition.pages.map((page) => (
                        <Link
                          key={page.id}
                          href={`/cms/editions/${edition.id}/pages/${page.pageNumber}`}
                          className="flex items-center justify-between p-3 rounded border border-stone-300 bg-[#FAF8F5] hover:border-stone-800 hover:shadow-sm transition-all group"
                        >
                          <div>
                            <div className="text-sm font-bold text-stone-900 group-hover:underline">
                              صفحه {page.pageNumber.toLocaleString('fa-IR')}: {page.title}
                            </div>
                            <div className="text-xs text-stone-500 mt-0.5">
                              {page.slotCount.toLocaleString('fa-IR')} جایگاه چیدمان‌شده
                            </div>
                          </div>
                          <LayoutGrid className="w-4 h-4 text-stone-500 group-hover:text-stone-900" />
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
