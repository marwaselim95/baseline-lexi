import { create } from 'zustand';
import type { SRSQueueItem, SRSAnswerResponse } from '../types';
import { fetchSRSQueue, submitAnswer } from '../api/srs';

interface SRSState {
  queue: SRSQueueItem[];
  currentIndex: number;
  sessionTotal: number;
  completedCount: number;
  isLoading: boolean;
  isSubmitting: boolean;
  error: string | null;
  sessionComplete: boolean;
  lastResult: SRSAnswerResponse | null;

  // Actions
  loadQueue: () => Promise<void>;
  submitAnswer: (correct: boolean) => Promise<void>;
  nextCard: () => void;
  resetSession: () => void;
}

export const useSRSStore = create<SRSState>((set, get) => ({
  queue: [],
  currentIndex: 0,
  sessionTotal: 0,
  completedCount: 0,
  isLoading: false,
  isSubmitting: false,
  error: null,
  sessionComplete: false,
  lastResult: null,

  loadQueue: async () => {
    set({ isLoading: true, error: null, sessionComplete: false });
    try {
      const data = await fetchSRSQueue();
      set({
        queue: data.queue,
        sessionTotal: data.queue.length,
        currentIndex: 0,
        completedCount: 0,
        isLoading: false,
        sessionComplete: data.queue.length === 0,
      });
    } catch (err) {
      set({
        error: err instanceof Error ? err.message : 'Failed to load SRS queue',
        isLoading: false,
      });
    }
  },

  submitAnswer: async (correct: boolean) => {
    const { queue, currentIndex } = get();
    const current = queue[currentIndex];
    if (!current) return;

    set({ isSubmitting: true });
    try {
      const result = await submitAnswer(current.vocabularyId, correct);
      set({ lastResult: result, isSubmitting: false });
    } catch (err) {
      console.error('Failed to submit SRS answer:', err);
      set({ isSubmitting: false });
    }
  },

  nextCard: () => {
    const { currentIndex, sessionTotal, completedCount } = get();
    const next = currentIndex + 1;
    if (next >= sessionTotal) {
      set({ sessionComplete: true, completedCount: completedCount + 1 });
    } else {
      set({ currentIndex: next, completedCount: completedCount + 1, lastResult: null });
    }
  },

  resetSession: () =>
    set({
      queue: [],
      currentIndex: 0,
      sessionTotal: 0,
      completedCount: 0,
      sessionComplete: false,
      lastResult: null,
    }),
}));
