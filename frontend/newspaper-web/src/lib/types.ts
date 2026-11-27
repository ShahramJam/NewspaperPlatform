export interface EditionSummary {
  id: string;
  mastheadTitle: string;
  issueDate: string;
  editionCode: string;
  pages: {
    pageNumber: number;
    slug: string;
    title: string;
  }[];
}

 
export interface BroadsheetSlotDto {
  slotId: string;
  slotType: "LeadBanner" | "Feature" | "StandardColumn" | "SidebarBrief" | string;
  columnStart: number;
  columnSpan: number;
  rowOrder: number;
  article: {
    id: string;
    slug: string;
    headline: string;
    subheadline?: string;
    byline: string;
    summary: string;
    heroImageUrl?: string;
    estimatedReadMinutes: number;
  };
}


export interface EditionPageDto {
  mastheadTitle: string;
  issueDate: string;
  pageNumber: number;
  slug: string;
  title: string;
  slots: BroadsheetSlotDto[];
}

export interface FullArticleDto {
  id: string;
  slug: string;
  headline: string;
  subheadline?: string;
  byline: string;
  section: string;
  summary: string;
  bodyHtml: string;
  heroImageUrl?: string;
  heroImageCaption?: string;
  estimatedReadMinutes: number;
  publishedAt: string;
}
