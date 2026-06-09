import React from 'react';
import type { SavedVocabItem } from '../../types';
import { useAppStore } from '../../store/useAppStore';

interface Props {
  item: SavedVocabItem;
  isLast: boolean;
}

const ChevronRightIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="9 18 15 12 9 6"/>
  </svg>
);

export default function VocabListItem({ item, isLast }: Props) {
  const { openDetailModal } = useAppStore();

  return (
    <button
      id={`vault-item-${item.vocabularyId}`}
      onClick={() => openDetailModal(item.vocabularyId)}
      style={{
        width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '0.85rem 1.25rem',
        background: 'transparent', border: 'none', cursor: 'pointer',
        borderBottom: isLast ? 'none' : '1px solid var(--color-border)',
        transition: 'background var(--transition-fast)',
        gap: '1rem',
      }}
      onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--color-accent-soft)')}
      onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
    >
      <div style={{ flex: 1, textAlign: 'left', minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.2rem' }}>
          <span style={{ fontWeight: 600, fontSize: '0.95rem', color: 'var(--color-text-primary)' }}>
            {item.word}
          </span>
          {item.partOfSpeech && (
            <span style={{ fontSize: '0.65rem', color: 'var(--color-text-muted)', fontStyle: 'italic' }}>
              {item.partOfSpeech}
            </span>
          )}
        </div>
        <p
          dir="rtl"
          style={{
            fontSize: '0.82rem', color: 'var(--color-text-secondary)',
            textAlign: 'right', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
          }}
        >
          {item.nativeTranslation}
        </p>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexShrink: 0 }}>
        {item.phonetic && (
          <span style={{ fontSize: '0.7rem', color: 'var(--color-text-muted)', fontStyle: 'italic' }}>
            {item.phonetic}
          </span>
        )}
        {/* Stage is hidden from user view per spec */}
        <span style={{ color: 'var(--color-text-muted)' }}>
          <ChevronRightIcon />
        </span>
      </div>
    </button>
  );
}
