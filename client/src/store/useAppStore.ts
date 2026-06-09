import { create } from 'zustand';
import type { NavTab, ModalState, User } from '../types';

// ── Mock user (Phase 1 — no real auth) ───────────────────────────────────────
const MOCK_USER: User = {
  id: '00000000-0000-0000-0000-000000000001',
  email: 'learner@lexi.app',
  displayName: 'Marwa',
  nativeLanguage: 'ar',
  targetLanguage: 'en',
  createdAt: new Date().toISOString(),
};

interface AppState {
  // Auth
  user: User;

  // Navigation
  activeTab: NavTab;
  setActiveTab: (tab: NavTab) => void;

  // DetailBlock modal
  detailModal: ModalState;
  openDetailModal: (vocabularyId: string) => void;
  closeDetailModal: () => void;

  // VideoWidget overlay
  videoOverlayOpen: boolean;
  setVideoOverlayOpen: (open: boolean) => void;

  // Pronunciation overlay
  pronunciationOverlayOpen: boolean;
  setPronunciationOverlayOpen: (open: boolean) => void;
}

export const useAppStore = create<AppState>((set) => ({
  // ── Auth ────────────────────────────────────────────────────────────────
  user: MOCK_USER,

  // ── Navigation ──────────────────────────────────────────────────────────
  activeTab: 'mastery',
  setActiveTab: (tab) => set({ activeTab: tab }),

  // ── DetailBlock modal ───────────────────────────────────────────────────
  detailModal: { isOpen: false, vocabularyId: null },
  openDetailModal: (vocabularyId) =>
    set({ detailModal: { isOpen: true, vocabularyId } }),
  closeDetailModal: () =>
    set({ detailModal: { isOpen: false, vocabularyId: null } }),

  // ── Video overlay ────────────────────────────────────────────────────────
  videoOverlayOpen: false,
  setVideoOverlayOpen: (open) => set({ videoOverlayOpen: open }),

  // ── Pronunciation overlay ────────────────────────────────────────────────
  pronunciationOverlayOpen: false,
  setPronunciationOverlayOpen: (open) => set({ pronunciationOverlayOpen: open }),
}));
