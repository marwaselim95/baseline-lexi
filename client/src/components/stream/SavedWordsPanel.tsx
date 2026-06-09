import React from 'react';
import { useVaultStore } from '../../store/useVaultStore';
import { useAppStore } from '../../store/useAppStore';

export default function SavedWordsPanel() {
  const { groups } = useVaultStore();
  const { openDetailModal } = useAppStore();
  const allItems = groups.flatMap((g) => g.items).sort((a, b) => a.word.localeCompare(b.word));

  if (allItems.length === 0) {
    return (
      <div
        style={{
          height: '100%', display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center',
          background: 'var(--color-bg-secondary)',
          borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)',
          gap: '0.75rem', padding: '1.5rem',
        }}
      >
        <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="var(--color-text-muted)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/>
        </svg>
        <p style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem', textAlign: 'center' }}>
          No saved words yet.<br />Select text in the transcript to save words.
        </p>
      </div>
    );
  }

  return (
    <div
      style={{
        height: '100%', display: 'flex', flexDirection: 'column',
        background: 'var(--color-bg-secondary)',
        borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)',
        overflow: 'hidden',
      }}
    >
      <div style={{ padding: '0.75rem 1rem', borderBottom: '1px solid var(--color-border)' }}>
        <span style={{ fontWeight: 600, fontSize: '0.85rem', color: 'var(--color-text-secondary)' }}>
          Saved Words ({allItems.length})
        </span>
      </div>
      <div style={{ flex: 1, overflowY: 'auto' }}>
        {allItems.map((item) => (
          <button
            key={item.vocabularyId}
            id={`stream-word-${item.vocabularyId}`}
            onClick={() => openDetailModal(item.vocabularyId)}
            style={{
              width: '100%', padding: '0.7rem 1rem',
              borderBottom: '1px solid var(--color-border)',
              background: 'transparent', border: 'none', cursor: 'pointer',
              textAlign: 'left', transition: 'background var(--transition-fast)',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--color-accent-soft)')}
            onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
          >
            <p style={{ fontWeight: 600, fontSize: '0.88rem', color: 'var(--color-text-primary)', marginBottom: '0.15rem' }}>
              {item.word}
            </p>
            <p dir="rtl" style={{ fontSize: '0.78rem', color: 'var(--color-text-secondary)', textAlign: 'right' }}>
              {item.nativeTranslation}
            </p>
          </button>
        ))}
      </div>
    </div>
  );
}
