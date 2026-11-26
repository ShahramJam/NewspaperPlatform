import { EditionPageDto, EditionSummary, FullArticleDto } from "./types";

const API_BASE_URL = process.env.API_BASE_URL || "http://localhost:5058";

async function fetchJson<T>(path: string, tags: string[]): Promise<T | null> {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    next: { tags },
  });

  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Failed to fetch ${path}: ${res.status}`);

  return res.json();
}

export const getLatestEdition = () =>
  fetchJson<EditionSummary>("/api/public/edition/latest", ["current-edition"]);

export const getEditionPage = (pageSlug: string) =>
  fetchJson<EditionPageDto>(`/api/public/edition/latest/pages/${pageSlug}`, ["current-edition"]);

export const getArticleBySlug = (slug: string) =>
  fetchJson<FullArticleDto>(`/api/public/articles/${slug}`, ["articles", `article:${slug}`]);
