import React from 'react';
import type { WordOfDay } from '../../types';
import { useAppStore } from '../../store/useAppStore';

interface Props {
  word: WordOfDay;
}

const GRADIENT_MAP: Record<string, string> = {
  Technology: 'linear-gradient(135deg, #6c63ff 0%, #38bdf8 100%)',
  Medical:    'linear-gradient(135deg, #22c55e 0%, #38bdf8 100%)',
  Business:   'linear-gradient(135deg, #f59e0b 0%, #ef4444 100%)',
  General:    'linear-gradient(135deg, #a78bfa 0%, #6c63ff 100%)',
};

export default function WordOfDayCard({ word }: Props) {
  const { openDetailModal } = useAppStore();
  const gradient = GRADIENT_MAP[word.tag] || GRADIENT_MAP.General;

  return (
    <button
      id={`wod-card-${word.id}`}
      className="glass-card"
      onClick={() => openDetailModal(word.id)}
      style={{
        width: '100%', borderRadius: 'var(--radius-xl)',
        overflow: 'hidden', cursor: 'pointer', border: 'none',
        textAlign: 'left', transition: 'transform var(--transition-normal), box-shadow var(--transition-normal)',
        animation: 'fadeIn 0.4s ease forwards',
        padding: 0,
      }}
      onMouseEnter={(e) => {
        (e.currentTarget as HTMLButtonElement).style.transform = 'translateY(-2px)';
        (e.currentTarget as HTMLButtonElement).style.boxShadow = '0 12px 40px rgba(108,99,255,0.25)';
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLButtonElement).style.transform = 'translateY(0)';
        (e.currentTarget as HTMLButtonElement).style.boxShadow = 'var(--shadow-card)';
      }}
    >
      {/* Gradient header band */}
      <div
        style={{
          height: '4px', background: gradient, width: '100%',
        }}
      />

      <div style={{ padding: '1.25rem 1.5rem' }}>
        {/* Tag */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
          <span className="tag-pill">{word.tag}</span>
          <span style={{ fontSize: '0.7rem', color: 'var(--color-text-muted)', fontWeight: 600 }}>
            Word of the Day
          </span>
        </div>

        {/* Word */}
        <h3
          style={{
            fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.5rem',
            color: 'var(--color-text-primary)', letterSpacing: '-0.01em', marginBottom: '0.25rem',
          }}
        >
          {word.word}
        </h3>

        {/* Phonetic */}
        {word.phonetic && (
          <p style={{ color: 'var(--color-text-muted)', fontStyle: 'italic', fontSize: '0.85rem', marginBottom: '0.5rem' }}>
            {word.phonetic}
          </p>
        )}

        {/* Arabic translation */}
        <p
          dir="rtl"
          style={{
            color: 'var(--color-accent-primary)', fontWeight: 600,
            fontSize: '1rem', marginBottom: '0.75rem',
          }}
        >
          {word.nativeTranslation}
        </p>

        {/* Teaser */}
        <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.88rem', lineHeight: 1.55 }}>
          {word.teaser}
        </p>
      </div>
    </button>
  );
}
