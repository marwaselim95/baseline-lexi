import React from 'react';
import { useNavigate } from 'react-router-dom';
import type { PhonemeScore } from '../../types';

interface Props {
  phonemes: PhonemeScore[];
}

function getAccuracyColor(score: number): string {
  if (score < 0.5) return 'var(--color-danger)';
  if (score < 0.75) return 'var(--color-warning)';
  return 'var(--color-success)';
}

function getAccuracyBg(score: number): string {
  if (score < 0.5) return 'rgba(239,68,68,0.12)';
  if (score < 0.75) return 'rgba(245,158,11,0.12)';
  return 'rgba(34,197,94,0.12)';
}

export default function PhonemeGrid({ phonemes }: Props) {
  const navigate = useNavigate();

  // Grid is already sorted ASC by accuracy (lowest = most difficult = shown first)
  // TODO: Integrate Azure Speech SDK for real-time phoneme scoring

  return (
    <div>
      <p style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', marginBottom: '1rem' }}>
        Sorted by difficulty — lowest accuracy first. Tap a sound to practice.
      </p>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(90px, 1fr))',
          gap: '0.75rem',
        }}
      >
        {phonemes.map((phoneme) => {
          const pct = Math.round(phoneme.accuracyScore * 100);
          const color = getAccuracyColor(phoneme.accuracyScore);
          const bg = getAccuracyBg(phoneme.accuracyScore);

          return (
            <button
              key={phoneme.ipaSymbol}
              id={`phoneme-cell-${phoneme.ipaSymbol.replace(/[^a-zA-Z]/g, '_')}`}
              onClick={() => navigate(`/pronunciation/${encodeURIComponent(phoneme.ipaSymbol)}`)}
              style={{
                background: bg,
                border: `1px solid ${color}44`,
                borderRadius: 'var(--radius-md)',
                padding: '0.85rem 0.5rem',
                cursor: 'pointer',
                display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.4rem',
                transition: 'all var(--transition-fast)',
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLButtonElement).style.transform = 'translateY(-2px)';
                (e.currentTarget as HTMLButtonElement).style.borderColor = color;
                (e.currentTarget as HTMLButtonElement).style.boxShadow = `0 4px 16px ${color}33`;
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLButtonElement).style.transform = 'translateY(0)';
                (e.currentTarget as HTMLButtonElement).style.borderColor = `${color}44`;
                (e.currentTarget as HTMLButtonElement).style.boxShadow = 'none';
              }}
            >
              {/* IPA symbol */}
              <span
                style={{
                  fontFamily: 'var(--font-display)', fontSize: '1.5rem', fontWeight: 700,
                  color: 'var(--color-text-primary)', lineHeight: 1,
                }}
              >
                {phoneme.ipaSymbol}
              </span>

              {/* Score percentage */}
              <span style={{ fontSize: '0.75rem', fontWeight: 700, color }}>
                {pct}%
              </span>

              {/* Mini bar */}
              <div
                style={{
                  width: '100%', height: '3px',
                  background: 'var(--color-bg-secondary)',
                  borderRadius: 'var(--radius-full)', overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    height: '100%', width: `${pct}%`,
                    background: color, borderRadius: 'var(--radius-full)',
                    transition: 'width 0.6s ease',
                  }}
                />
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
