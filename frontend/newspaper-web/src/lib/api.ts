import { cacheTag } from "next/cache";
import { EditionPageDto, EditionSummary, FullArticleDto } from "./types";

const API_BASE_URL = process.env.API_BASE_URL || "http://localhost:5058";

 

async function fetchJson<T>(path: string, tags: string[]): Promise<T | null> {
  "use cache";
  cacheTag(...tags);

  const url = `${API_BASE_URL}${path}`;
  const res = await fetch(url);

  console.log("[API]", res.status, url);

  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Failed to fetch ${path}: ${res.status}`);

  return res.json();
}

export const getLatestEdition = () =>
  fetchJson<EditionSummary>("/api/v1/public/edition/latest", ["current-edition"]);
 

export const getEditionPage = (pageSlug: string) =>
  fetchJson<EditionPageDto>(
    `/api/v1/public/edition/latest/pages/${encodeURIComponent(pageSlug)}`,
    ["current-edition"]
  );

export const getArticleBySlug = (slug: string) =>
  fetchJson<FullArticleDto>(
    `/api/v1/public/articles/${encodeURIComponent(slug)}`,
    ["articles", `article:${slug}`]
  );
  
 
