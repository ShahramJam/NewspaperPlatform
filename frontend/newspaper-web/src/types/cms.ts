// src/types/cms.ts

export type BroadsheetSlotType =
  | 'LeadBanner'
  | 'Feature'
  | 'StandardColumn'
  | 'SidebarBrief';

export interface ArticleDto {
  id: string; // Guid from ASP.NET Core
  slug: string;
  headline: string;
  subheadline?: string | null;
  byline: string;
  section: string;
  summary: string;
  heroImageUrl?: string | null;
  estimatedReadMinutes?: number;
  isPublished?: boolean;
  publishedAt?: string | null;
}

export interface PageSlotDto {
  slotId: string;
  articleId: string; // Guid from ASP.NET Core
  slotType: BroadsheetSlotType;
  columnStart: number;
  columnSpan: number;
  rowOrder: number;
}

export type EditionStatus = 'Draft' | 'Published' | 'Archived';

export interface CmsEditionPageSummary {
  id: string;
  pageNumber: number;
  slug: string;
  title: string;
  slotCount: number;
}

export interface CmsEditionDto {
  id: string;
  editionCode: string;
  mastheadTitle: string;
  issueDate: string; // YYYY-MM-DD
  status: EditionStatus;
  publishedAt?: string | null;
  pages: CmsEditionPageSummary[];
}

export interface CmsArticleDetailDto extends ArticleDto {
  bodyHtml: string;
  heroImageCaption?: string | null;
  createdAt?: string;
}

export interface UpsertArticlePayload {
  slug: string;
  headline: string;
  subheadline?: string | null;
  byline: string;
  section: string;
  summary: string;
  bodyHtml: string;
  heroImageUrl?: string | null;
  heroImageCaption?: string | null;
  estimatedReadMinutes: number;
  isPublished: boolean;
}
