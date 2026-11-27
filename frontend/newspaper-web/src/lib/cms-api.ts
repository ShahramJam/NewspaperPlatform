import {
  ArticleDto,
  BroadsheetSlotType,
  CmsArticleDetailDto,
  CmsEditionDto,
  PageSlotDto,
  UpsertArticlePayload,
} from '@/types/cms';
import { EditionPageDto } from '@/lib/types';

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:5058';

const VALID_SLOT_TYPES: BroadsheetSlotType[] = [
  'LeadBanner',
  'Feature',
  'StandardColumn',
  'SidebarBrief',
];

function normalizeSlotType(raw: string): BroadsheetSlotType {
  if (VALID_SLOT_TYPES.includes(raw as BroadsheetSlotType)) {
    return raw as BroadsheetSlotType;
  }
  switch (raw.toLowerCase()) {
    case 'lead':
      return 'LeadBanner';
    case 'feature':
      return 'Feature';
    case 'brief':
      return 'SidebarBrief';
    default:
      return 'StandardColumn';
  }
}

// ==========================================
// Articles
// ==========================================

export async function getCmsArticles(): Promise<ArticleDto[]> {
  const res = await fetch(`${API_BASE}/api/v1/cms/articles?publishedOnly=true`, {
    cache: 'no-store',
  });
  if (!res.ok) throw new Error(`خطا در دریافت فهرست مطالب (${res.status})`);
  return res.json();
}

export async function getAllCmsArticles(params?: {
  search?: string;
  section?: string;
  publishedOnly?: boolean;
}): Promise<ArticleDto[]> {
  const qs = new URLSearchParams();
  if (params?.search) qs.set('search', params.search);
  if (params?.section) qs.set('section', params.section);
  if (params?.publishedOnly !== undefined) {
    qs.set('publishedOnly', String(params.publishedOnly));
  }
  const query = qs.toString();
  const res = await fetch(`${API_BASE}/api/v1/cms/articles${query ? `?${query}` : ''}`, {
    cache: 'no-store',
  });
  if (!res.ok) throw new Error(`خطا در دریافت فهرست مطالب (${res.status})`);
  return res.json();
}

export async function getCmsArticleById(id: string): Promise<CmsArticleDetailDto | null> {
  const res = await fetch(`${API_BASE}/api/v1/cms/articles/${id}`, { cache: 'no-store' });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`خطا در دریافت اطلاعات مطلب (${res.status})`);
  return res.json();
}

export async function createCmsArticle(payload: UpsertArticlePayload): Promise<CmsArticleDetailDto> {
  const res = await fetch(`${API_BASE}/api/v1/cms/articles`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => null);
    throw new Error(err?.message ?? err?.detail ?? 'خطا در ایجاد مطلب');
  }
  return res.json();
}

export async function updateCmsArticle(
  id: string,
  payload: UpsertArticlePayload
): Promise<CmsArticleDetailDto> {
  const res = await fetch(`${API_BASE}/api/v1/cms/articles/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => null);
    throw new Error(err?.message ?? err?.detail ?? 'خطا در ویرایش مطلب');
  }
  return res.json();
}

export async function deleteCmsArticle(id: string): Promise<void> {
  const res = await fetch(`${API_BASE}/api/v1/cms/articles/${id}`, { method: 'DELETE' });
  if (!res.ok) throw new Error(`خطا در حذف مطلب (${res.status})`);
}

 
 // ==========================================
// Editions & Page Layouts
// ==========================================

export async function getCmsEditions(): Promise<CmsEditionDto[]> {
  const res = await fetch(`${API_BASE}/api/v1/cms/editions`, { cache: 'no-store' });
  if (!res.ok) {
    throw new Error(`خطا در دریافت فهرست شماره‌ها (${res.status})`);
  }

  const summaries: Omit<CmsEditionDto, 'pages'>[] = await res.json();

  const detailed = await Promise.all(
    summaries.map(async (ed) => {
      const detailRes = await fetch(`${API_BASE}/api/v1/cms/editions/${ed.id}`, {
        cache: 'no-store',
      });
      if (!detailRes.ok) {
        return { ...ed, pages: [] };
      }
      const full = await detailRes.json();
      return {
        ...ed,
        pages: (full.pages ?? []).map(
          (p: {
            id: string;
            pageNumber: number;
            slug: string;
            title: string;
            slots?: unknown[];
          }) => ({
            id: p.id,
            pageNumber: p.pageNumber,
            slug: p.slug,
            title: p.title,
            slotCount: Array.isArray(p.slots) ? p.slots.length : 0,
          })
        ),
      } satisfies CmsEditionDto;
    })
  );

  return detailed;
}

export async function createCmsEdition(input: {
  editionCode: string;
  mastheadTitle: string;
  issueDate: string;
}): Promise<CmsEditionDto> {
  const res = await fetch(`${API_BASE}/api/v1/cms/editions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => null);
    throw new Error(err?.message ?? err?.detail ?? 'خطا در ایجاد شماره جدید');
  }
  const created = await res.json();
  return { ...created, pages: created.pages ?? [] };
}

export async function publishCmsEdition(editionId: string): Promise<CmsEditionDto> {
  const res = await fetch(`${API_BASE}/api/v1/cms/editions/${editionId}/publish`, {
    method: 'POST',
  });
  if (!res.ok) {
    throw new Error(`خطا در انتشار شماره (${res.status})`);
  }
  const published = await res.json();
  return { ...published, pages: published.pages ?? [] };
}

export async function createCmsEditionPage(input: {
  editionId: string;
  pageNumber: number;
  slug: string;
  title: string;
}): Promise<{ id: string; pageNumber: number; slug: string; title: string; slotCount: number }> {
  const res = await fetch(`${API_BASE}/api/v1/cms/edition-pages`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...input, slots: [] }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => null);
    throw new Error(err?.message ?? 'خطا در ایجاد صفحه جدید');
  }
  const created = await res.json();
  return {
    id: created.id,
    pageNumber: created.pageNumber,
    slug: created.slug,
    title: created.title,
    slotCount: Array.isArray(created.slots) ? created.slots.length : 0,
  };
}

export async function getCmsEditionPage(
  editionId: string,
  pageNumber: number
): Promise<{
  title: string;
  slug: string;
  mastheadTitle: string;
  slots: PageSlotDto[];
} | null> {
  const res = await fetch(`${API_BASE}/api/v1/cms/editions/${editionId}`, {
    cache: 'no-store',
  });

  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`خطا در دریافت اطلاعات شماره (${res.status})`);

  const edition = await res.json();
  const page = (edition.pages ?? []).find(
    (p: { pageNumber: number }) => p.pageNumber === pageNumber
  );

  if (!page) return null;

  const slots: PageSlotDto[] = (page.slots ?? []).map(
    (s: {
      slotId: string;
      articleId: string;
      slotType: string;
      columnStart: number;
      columnSpan: number;
      rowOrder: number;
    }) => ({
      slotId: s.slotId,
      articleId: s.articleId,
      slotType: normalizeSlotType(s.slotType),
      columnStart: s.columnStart,
      columnSpan: s.columnSpan,
      rowOrder: s.rowOrder,
    })
  );

  return {
    title: page.title,
    slug: page.slug,
    mastheadTitle: edition.mastheadTitle,
    slots,
  };
}

export async function savePageLayout(
  editionId: string,
  pageNumber: number,
  pageSlug: string,
  pageTitle: string,
  slots: PageSlotDto[]
): Promise<void> {
  const payload = {
    pageNumber,
    slug: pageSlug,
    title: pageTitle,
    slots: slots.map((s) => ({
      slotId: s.slotId,
      slotType: s.slotType,
      columnStart: s.columnStart,
      columnSpan: s.columnSpan,
      rowOrder: s.rowOrder,
      articleId: s.articleId,
    })),
  };

  const res = await fetch(`${API_BASE}/api/v1/cms/editions/${editionId}/pages`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const errorBody = await res.json().catch(() => null);
    throw new Error(errorBody?.message ?? errorBody?.detail ?? 'خطا در ذخیره چیدمان صفحه');
  }
}


// ==========================================
// Media Upload
// ==========================================

export async function uploadEditorialImage(file: File): Promise<string> {
  const formData = new FormData();
  formData.append('file', file);

  const res = await fetch(`${API_BASE}/api/v1/cms/media/images`, {
    method: 'POST',
    body: formData,
  });

  if (!res.ok) {
    const err = await res.json().catch(() => null);
    throw new Error(err?.message ?? 'خطا در بارگذاری تصویر');
  }

  const data: { url: string } = await res.json();
  return data.url.startsWith('http') ? data.url : `${API_BASE}${data.url}`;
}
