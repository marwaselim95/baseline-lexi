const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

import type { Vocabulary, VocabularyWithContexts, SavedVocabItem } from '../types';

interface SearchResponse {
  items: Vocabulary[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
}

interface SavedResponse {
  saved: SavedVocabItem[];
}

export async function searchVocabulary(
  search: string,
  page = 1,
  limit = 10
): Promise<SearchResponse> {
  const params = new URLSearchParams({
    search,
    page: String(page),
    limit: String(limit),
  });
  const res = await fetch(`${BASE_URL}/api/vocabulary?${params}`);
  if (!res.ok) throw new Error(`Vocabulary search failed: ${res.statusText}`);
  return res.json();
}

export async function fetchVocabularyDetail(id: string): Promise<VocabularyWithContexts> {
  const res = await fetch(`${BASE_URL}/api/vocabulary/${id}`);
  if (!res.ok) throw new Error(`Vocabulary detail fetch failed: ${res.statusText}`);
  return res.json();
}

export async function fetchSavedVocabulary(): Promise<SavedResponse> {
  const res = await fetch(`${BASE_URL}/api/vocabulary/saved`);
  if (!res.ok) throw new Error(`Saved vocabulary fetch failed: ${res.statusText}`);
  return res.json();
}

export async function saveWord(vocabularyId: string): Promise<void> {
  const res = await fetch(`${BASE_URL}/api/vocabulary/save`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ vocabularyId }),
  });
  if (!res.ok) throw new Error(`Save word failed: ${res.statusText}`);
}

export async function unsaveWord(vocabularyId: string): Promise<void> {
  const res = await fetch(`${BASE_URL}/api/vocabulary/unsave/${vocabularyId}`, {
    method: 'DELETE',
  });
  if (!res.ok) throw new Error(`Unsave word failed: ${res.statusText}`);
}
