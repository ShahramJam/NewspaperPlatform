// src/types/cms.ts
export interface ArticleDto {
  id: number;
  slug: string;
  headline: string;
  subheadline?: string;
  byline?: string;
  summary?: string;
  contentHtml: string;
  heroImageUrl?: string;
  estimatedReadMinutes: number;
  isPublished: boolean;
}

export interface PageSlotDto {
  slotId: number;
  slotType: 'lead' | 'standard' | 'brief' | 'feature';
  columnStart: number; // 1 to 6
  columnSpan: number;  // 1 to 6
  rowOrder: number;
  articleId: number;
}

export interface EditionPageDto {
  id: number;
  pageNumber: number;
  slug: string;
  title: string;
  slots: PageSlotDto[];
}

export interface EditionDto {
  id: number;
  editionCode: string;
  mastheadTitle: string;
  issueDate: string;
  status: 'Draft' | 'Published';
  pages: EditionPageDto[];
}
