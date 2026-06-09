const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

import type { SRSQueueItem, SRSAnswerResponse } from '../types';

interface SRSQueueResponse {
  queue: SRSQueueItem[];
  count: number;
}

export async function fetchSRSQueue(): Promise<SRSQueueResponse> {
  const res = await fetch(`${BASE_URL}/api/srs/queue`);
  if (!res.ok) throw new Error(`SRS queue fetch failed: ${res.statusText}`);
  return res.json();
}

export async function submitAnswer(
  vocabularyId: string,
  correct: boolean
): Promise<SRSAnswerResponse> {
  const res = await fetch(`${BASE_URL}/api/srs/answer`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ vocabularyId, correct }),
  });
  if (!res.ok) throw new Error(`SRS answer submit failed: ${res.statusText}`);
  return res.json();
}
