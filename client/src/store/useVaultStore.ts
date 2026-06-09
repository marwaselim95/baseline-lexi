import { create } from 'zustand';
import type { SavedVocabItem, VaultGroup } from '../types';
import { fetchSavedVocabulary, saveWord, unsaveWord } from '../api/vocabulary';

// Helper: group saved items by month + year
function groupByMonth(items: SavedVocabItem[]): VaultGroup[] {
  const map = new Map<string, VaultGroup>();

  items.forEach((item) => {
    const date = new Date(item.createdAt);
    const sortKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    const monthYear = date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

    if (!map.has(sortKey)) {
      map.set(sortKey, { monthYear, sortKey, items: [] });
    }
    map.get(sortKey)!.items.push(item);
  });

  // Sort each group A-Z
  map.forEach((group) => {
    group.items.sort((a, b) => a.word.localeCompare(b.word));
  });

  // Sort groups newest-first
  return Array.from(map.values()).sort((a, b) =>
    b.sortKey.localeCompare(a.sortKey)
  );
}

interface VaultState {
  groups: VaultGroup[];
  isLoading: boolean;
  error: string | null;

  // Derived
  totalSaved: number;

  // Actions
  loadVault: () => Promise<void>;
  optimisticSave: (item: SavedVocabItem) => void;
  optimisticUnsave: (vocabularyId: string) => void;
  syncSave: (vocabularyId: string) => Promise<void>;
  syncUnsave: (vocabularyId: string) => Promise<void>;
  isSaved: (vocabularyId: string) => boolean;
}

export const useVaultStore = create<VaultState>((set, get) => ({
  groups: [],
  isLoading: false,
  error: null,
  totalSaved: 0,

  loadVault: async () => {
    set({ isLoading: true, error: null });
    try {
      const data = await fetchSavedVocabulary();
      const groups = groupByMonth(data.saved);
      set({
        groups,
        totalSaved: data.saved.length,
        isLoading: false,
      });
    } catch (err) {
      set({
        error: err instanceof Error ? err.message : 'Failed to load vault',
        isLoading: false,
      });
    }
  },

  // Optimistic: add item locally immediately
  optimisticSave: (item) => {
    const all = get().groups.flatMap((g) => g.items);
    const exists = all.find((i) => i.vocabularyId === item.vocabularyId);
    if (exists) return;
    const updated = [...all, item];
    set({ groups: groupByMonth(updated), totalSaved: updated.length });
  },

  // Optimistic: remove item locally immediately
  optimisticUnsave: (vocabularyId) => {
    const all = get()
      .groups.flatMap((g) => g.items)
      .filter((i) => i.vocabularyId !== vocabularyId);
    set({ groups: groupByMonth(all), totalSaved: all.length });
  },

  // Sync: persist save to server
  syncSave: async (vocabularyId) => {
    try {
      await saveWord(vocabularyId);
    } catch (err) {
      console.error('Failed to sync save:', err);
      // Rollback on failure
      get().loadVault();
    }
  },

  // Sync: persist unsave to server
  syncUnsave: async (vocabularyId) => {
    try {
      await unsaveWord(vocabularyId);
    } catch (err) {
      console.error('Failed to sync unsave:', err);
      get().loadVault();
    }
  },

  isSaved: (vocabularyId) => {
    return get()
      .groups.flatMap((g) => g.items)
      .some((i) => i.vocabularyId === vocabularyId);
  },
}));
