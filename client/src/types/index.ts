// =============================================================
//  Lexi PWA — Shared TypeScript Types
//  Arabic speakers learning English
// =============================================================

// ── Database entity types ──────────────────────────────────────────────────

export interface User {
  id: string;
  email: string;
  displayName: string;
  avatarUrl?: string;
  nativeLanguage: 'ar';
  targetLanguage: 'en';
  createdAt: string;
}

export interface Context {
  id: string;
  vocabularyId: string;
  industryTag: string;
  definition: string;
  exampleSentence: string;
}

export interface Vocabulary {
  id: string;
  word: string;
  nativeTranslation: string;
  phonetic: string;
  difficultyLevel: 1 | 2 | 3;
  partOfSpeech: string;
  audioUrl?: string;
  isSaved?: boolean;
  stage?: number | null;
}

export interface VocabularyWithContexts extends Vocabulary {
  contexts: Context[];
}

export interface UserVocabSRS {
  userId: string;
  vocabularyId: string;
  stage: 1 | 2 | 3 | 4 | 5 | 6 | 7;
  nextScheduledTime: string;
  stage6Streak: number;
  correctCount: number;
  incorrectCount: number;
  createdAt: string;
}

export interface SRSQueueItem {
  userId: string;
  vocabularyId: string;
  stage: number;
  nextScheduledTime: string;
  stage6Streak: number;
  correctCount: number;
  incorrectCount: number;
  word: string;
  nativeTranslation: string;
  phonetic: string;
  partOfSpeech: string;
}

export interface PhonemeScore {
  id: string;
  ipaSymbol: string;
  phonemeName: string;
  accuracyScore: number;  // 0.0 – 1.0
  attempts: number;
  lastTestedAt: string | null;
}

// ── Saved item for Vault grouping ─────────────────────────────────────────

export interface SavedVocabItem {
  vocabularyId: string;
  word: string;
  nativeTranslation: string;
  phonetic: string;
  partOfSpeech: string;
  stage: number;
  createdAt: string;
}

export interface VaultGroup {
  monthYear: string;      // e.g. "October 2025"
  sortKey: string;        // e.g. "2025-10" (for sorting)
  items: SavedVocabItem[];
}

// ── SRS API response shapes ─────────────────────────────────────────────────

export interface SRSAnswerResponse {
  previousStage: number;
  newStage: number;
  nextScheduledTime: string;
  mastered: boolean;
  streak: number;
}

// ── UI state types ──────────────────────────────────────────────────────────

export type NavTab = 'mastery' | 'vault' | 'explore' | 'stream' | 'pronunciation';

export interface ModalState {
  isOpen: boolean;
  vocabularyId: string | null;
}

// ── Mock data types for stubs ───────────────────────────────────────────────

export interface WordOfDay {
  id: string;
  word: string;
  nativeTranslation: string;
  phonetic: string;
  teaser: string;
  tag: string;
}
