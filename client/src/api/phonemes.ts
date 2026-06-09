const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

import type { PhonemeScore } from '../types';

interface PhonemeListResponse {
  phonemes: PhonemeScore[];
}

interface PhonemeDetailResponse extends PhonemeScore {
  exampleWords: { word: string; phonetic: string }[];
}

export async function fetchPhonemeScores(): Promise<PhonemeListResponse> {
  const res = await fetch(`${BASE_URL}/api/phonemes`);
  if (!res.ok) throw new Error(`Phoneme scores fetch failed: ${res.statusText}`);
  return res.json();
}

export async function fetchPhonemeDetail(symbol: string): Promise<PhonemeDetailResponse> {
  const res = await fetch(`${BASE_URL}/api/phonemes/${encodeURIComponent(symbol)}`);
  if (!res.ok) throw new Error(`Phoneme detail fetch failed: ${res.statusText}`);
  return res.json();
}

export async function updatePhonemeScore(
  symbol: string,
  accuracyScore: number
): Promise<void> {
  const res = await fetch(
    `${BASE_URL}/api/phonemes/${encodeURIComponent(symbol)}/score`,
    {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ accuracyScore }),
    }
  );
  if (!res.ok) throw new Error(`Phoneme score update failed: ${res.statusText}`);
}
