'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Save, ArrowRight, AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import { TiptapEditor } from '@/components/cms/TiptapEditor';
import { createCmsArticle, updateCmsArticle, uploadEditorialImage } from '@/lib/cms-api';
import { CmsArticleDetailDto } from '@/types/cms';

const SECTIONS = [
  'جامعه',
  'شهر',
  'فرهنگ',
  'اقتصاد',
  'محیط زیست',
  'آموزش',
  'معماری',
  'میراث فرهنگی',
];

function slugifyPersian(text: string): string {
  return text
    .trim()
    .replace(/[\u200c\s]+/g, '-')
    .replace(/[^\u0600-\u06FFa-zA-Z0-9-]/g, '')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .toLowerCase();
}

function estimateReadMinutes(html: string): number {
  const plain = html.replace(/<[^>]+>/g, ' ').trim();
  const words = plain ? plain.split(/\s+/).length : 0;
  return Math.max(1, Math.ceil(words / 200));
}

export function ArticleEditorForm({ initialArticle }: { initialArticle?: CmsArticleDetailDto }) {
  const router = useRouter();
  const isEdit = Boolean(initialArticle);

  const [headline, setHeadline] = useState(initialArticle?.headline ?? '');
  const [slug, setSlug] = useState(initialArticle?.slug ?? '');
  const [slugTouched, setSlugTouched] = useState(isEdit);
  const [subheadline, setSubheadline] = useState(initialArticle?.subheadline ?? '');
  const [byline, setByline] = useState(initialArticle?.byline ?? '');
  const [section, setSection] = useState(initialArticle?.section ?? SECTIONS[0]);
  const [summary, setSummary] = useState(initialArticle?.summary ?? '');
  const [bodyHtml, setBodyHtml] = useState(initialArticle?.bodyHtml ?? '<p></p>');
  const [heroImageUrl, setHeroImageUrl] = useState(initialArticle?.heroImageUrl ?? '');
  const [heroImageCaption, setHeroImageCaption] = useState(initialArticle?.heroImageCaption ?? '');
  const [isPublished, setIsPublished] = useState(initialArticle?.isPublished ?? false);

  const [uploadingHero, setUploadingHero] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedBanner, setSavedBanner] = useState(false);

  const handleHeadlineChange = (val: string) => {
    setHeadline(val);
    if (!slugTouched) {
      setSlug(slugifyPersian(val));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSavedBanner(false);

    const payload = {
      slug: slug.trim() || slugifyPersian(headline),
      headline: headline.trim(),
      subheadline: subheadline.trim() || null,
      byline: byline.trim(),
      section,
      summary: summary.trim(),
      bodyHtml,
      heroImageUrl: heroImageUrl.trim() || null,
      heroImageCaption: heroImageCaption.trim() || null,
      estimatedReadMinutes: estimateReadMinutes(bodyHtml),
      isPublished,
    };

    try {
      if (isEdit && initialArticle) {
        await updateCmsArticle(initialArticle.id, payload);
        setSavedBanner(true);
        router.refresh();
      } else {
        const created = await createCmsArticle(payload);
        router.push(`/cms/articles/${created.id}`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'خطا در ذخیره‌سازی مطلب');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form dir="rtl" onSubmit={handleSubmit} className="max-w-5xl mx-auto px-4 md:px-8 py-8 space-y-6">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-300 pb-4">
        <div className="space-y-1">
          <Link
            href="/cms/articles"
            className="inline-flex items-center gap-1 text-xs text-stone-500 hover:text-stone-900"
          >
            <ArrowRight className="w-3.5 h-3.5" />
            بازگشت به فهرست مطالب
          </Link>
          <h1 className="text-2xl font-serif font-bold text-stone-900">
            {isEdit ? 'ویرایش مطلب' : 'نگارش مطلب جدید'}
          </h1>
        </div>

        <div className="flex items-center gap-4">
          <label className="inline-flex items-center gap-2 text-sm font-medium text-stone-700 cursor-pointer">
            <input
              type="checkbox"
              checked={isPublished}
              onChange={(e) => setIsPublished(e.target.checked)}
              className="rounded border-stone-300 text-emerald-700 focus:ring-emerald-600"
            />
            منتشرشده (نمایش در صفحه‌آرایی و سایت)
          </label>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 bg-emerald-700 text-white px-5 py-2.5 rounded text-sm font-medium hover:bg-emerald-800 disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            {saving ? 'در حال ذخیره...' : 'ذخیره مطلب'}
          </button>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 text-sm text-red-700 bg-red-50 border border-red-200 px-4 py-3 rounded">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {savedBanner && (
        <div className="flex items-center gap-2 text-sm text-emerald-800 bg-emerald-50 border border-emerald-200 px-4 py-3 rounded">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>تغییرات مطلب با موفقیت ذخیره شد.</span>
        </div>
      )}

      {/* Metadata Fields */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-stone-100 p-5 rounded-lg border border-stone-300">
        <div className="md:col-span-2">
          <label className="block text-xs font-semibold text-stone-700 mb-1">تیتر اصلی *</label>
          <input
            type="text"
            required
            value={headline}
            onChange={(e) => handleHeadlineChange(e.target.value)}
            placeholder="تیتر خبر یا گزارش..."
            className="w-full rounded border border-stone-300 bg-white px-3 py-2 text-base font-serif font-bold"
          />
        </div>

        <div className="md:col-span-2">
          <label className="block text-xs font-semibold text-stone-700 mb-1">روتیتر / زیرتیتر</label>
          <input
            type="text"
            value={subheadline}
            onChange={(e) => setSubheadline(e.target.value)}
            placeholder="توضیح تکمیلی زیر تیتر..."
            className="w-full rounded border border-stone-300 bg-white px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-stone-700 mb-1">نامک (Slug) *</label>
          <input
            type="text"
            required
            value={slug}
            onChange={(e) => {
              setSlugTouched(true);
              setSlug(e.target.value);
            }}
            className="w-full rounded border border-stone-300 bg-white px-3 py-2 text-sm font-mono"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">نویسنده *</label>
            <input
              type="text"
              required
              value={byline}
              onChange={(e) => setByline(e.target.value)}
              placeholder="نام نویسنده"
              className="w-full rounded border border-stone-300 bg-white px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">سرویس / بخش *</label>
            <select
              value={section}
              onChange={(e) => setSection(e.target.value)}
              className="w-full rounded border border-stone-300 bg-white px-3 py-2 text-sm"
            >
              {SECTIONS.map((sec) => (
                <option key={sec} value={sec}>
                  {sec}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="md:col-span-2">
          <label className="block text-xs font-semibold text-stone-700 mb-1">
            خلاصه / لید خبر (نمایش در صفحه اول) *
          </label>
          <textarea
            required
            rows={2}
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            className="w-full rounded border border-stone-300 bg-white px-3 py-2 text-sm font-serif"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-stone-700 mb-1">تصویر شاخص</label>
          <div className="flex items-center gap-2">

            <input
              type="text"
              dir="ltr"
              value={heroImageUrl}
              onChange={(e) => setHeroImageUrl(e.target.value)}
              placeholder="https://example.com"
              className="flex-1 rounded border border-stone-300 bg-white px-3 py-2 text-sm font-mono text-left"
            />

            <label className="inline-flex items-center gap-1 cursor-pointer bg-stone-900 text-white px-3 py-2 rounded text-xs font-medium hover:bg-stone-800 shrink-0">
              {uploadingHero ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null}
              <span>{uploadingHero ? 'در حال آپلود...' : 'آپلود تصویر'}</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                disabled={uploadingHero}
                className="hidden"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  setUploadingHero(true);
                  setError(null);
                  try {
                    const url = await uploadEditorialImage(file);
                    setHeroImageUrl(url);
                  } catch (err) {
                    setError(err instanceof Error ? err.message : 'خطا در بارگذاری تصویر شاخص');
                  } finally {
                    setUploadingHero(false);
                    e.target.value = '';
                  }
                }}
              />
            </label>
          </div>
          {heroImageUrl && (
            <img
              src={heroImageUrl}
              alt={heroImageCaption || headline}
              className="mt-2 h-28 w-auto rounded border border-stone-300 object-cover"
            />
          )}
        </div>

        <div>
          <label className="block text-xs font-semibold text-stone-700 mb-1">توضیح تصویر (Caption)</label>
          <input
            type="text"
            value={heroImageCaption}
            onChange={(e) => setHeroImageCaption(e.target.value)}
            className="w-full rounded border border-stone-300 bg-white px-3 py-2 text-sm"
          />
        </div>
      </div>

      {/* Rich Text Body */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="block text-sm font-bold text-stone-800">متن کامل مطلب</label>
          <span className="text-xs text-stone-500">
            زمان تقریبی مطالعه: {estimateReadMinutes(bodyHtml).toLocaleString('fa-IR')} دقیقه
          </span>
        </div>
        <TiptapEditor value={bodyHtml} onChange={setBodyHtml} />
      </div>
    </form>
  );
}
