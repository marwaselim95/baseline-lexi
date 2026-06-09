import React from 'react';
import { useNavigate } from 'react-router-dom';
import type { PhonemeScore } from '../../types';

interface Props {
  phoneme: PhonemeScore;
  exampleWords?: { word: string; phonetic: string }[];
}

const BackIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="15 18 9 12 15 6"/>
  </svg>
);

const MicIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 2a3 3 0 0 1 3 3v7a3 3 0 0 1-6 0V5a3 3 0 0 1 3-3Z"/>
    <path d="M19 10v2a7 7 0 0 1-14 0v-2"/>
    <line x1="12" x2="12" y1="19" y2="22"/>
  </svg>
);

function getAccuracyColor(score: number): string {
  if (score < 0.5) return 'var(--color-danger)';
  if (score < 0.75) return 'var(--color-warning)';
  return 'var(--color-success)';
}

export default function PhonemeDetailView({ phoneme, exampleWords = [] }: Props) {
  const navigate = useNavigate();
  const pct = Math.round(phoneme.accuracyScore * 100);
  const color = getAccuracyColor(phoneme.accuracyScore);

  const handlePractice = () => {
    // TODO: Integrate Azure Speech SDK for real-time phoneme scoring
    alert(`Practice for /${phoneme.ipaSymbol}/ — Azure Speech SDK integration coming in Phase 2!`);
  };

  return (
    <div style={{ animation: 'fadeIn 0.3s ease forwards' }}>
      {/* Back button */}
      <button
        id="phoneme-back-btn"
        className="btn-ghost"
        onClick={() => navigate('/pronunciation')}
        style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '1.5rem', padding: '0.5rem 0.75rem' }}
      >
        <BackIcon /> All sounds
      </button>

      {/* Header */}
      <div
        className="glass-card"
        style={{ borderRadius: 'var(--radius-xl)', padding: '2rem', marginBottom: '1.25rem', textAlign: 'center' }}
      >
        <div
          style={{
            fontSize: '4rem', fontWeight: 800, fontFamily: 'var(--font-display)',
            color: 'var(--color-text-primary)', lineHeight: 1, marginBottom: '0.5rem',
          }}
        >
          /{phoneme.ipaSymbol}/
        </div>
        <p style={{ color: 'var(--color-text-secondary)', fontSize: '1rem', fontWeight: 600, marginBottom: '1rem' }}>
          {phoneme.phonemeName}
        </p>

        {/* Score ring indicator */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
          <span style={{ fontSize: '2rem', fontWeight: 800, color }}>{pct}%</span>
          <span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
            accuracy<br />{phoneme.attempts} attempts
          </span>
        </div>

        {/* Score bar */}
        <div style={{ height: '8px', background: 'var(--color-bg-secondary)', borderRadius: 'var(--radius-full)', overflow: 'hidden', marginBottom: '1.5rem' }}>
          <div style={{ height: '100%', width: `${pct}%`, background: color, borderRadius: 'var(--radius-full)', transition: 'width 0.6s ease' }} />
        </div>

        <button
          id={`phoneme-practice-btn-${phoneme.ipaSymbol.replace(/[^a-zA-Z]/g, '_')}`}
          className="btn-accent"
          onClick={handlePractice}
          style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}
        >
          <MicIcon /> Pronounce in a word
        </button>
      </div>

      {/* Articulatory Diagrams (placeholder × 2) */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '1.25rem' }}>
        {[
          { label: 'Mouth Position', side: 'Front View' },
          { label: 'Tongue Position', side: 'Side View' },
        ].map((diagram) => (
          <div
            key={diagram.label}
            style={{
              background: 'var(--color-bg-card)',
              border: '2px dashed var(--color-border)',
              borderRadius: 'var(--radius-lg)',
              padding: '1.5rem 1rem',
              display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem',
            }}
          >
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--color-text-muted)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
              <circle cx="8.5" cy="8.5" r="1.5"/>
              <polyline points="21 15 16 10 5 21"/>
            </svg>
            <p style={{ fontSize: '0.72rem', color: 'var(--color-text-muted)', textAlign: 'center', fontWeight: 600 }}>
              {diagram.label}
            </p>
            <p style={{ fontSize: '0.65rem', color: 'var(--color-text-muted)', textAlign: 'center' }}>
              {diagram.side}
            </p>
            {/* Placeholder for articulatory diagram image */}
          </div>
        ))}
      </div>

      {/* Example words */}
      {exampleWords.length > 0 && (
        <div className="glass-card" style={{ borderRadius: 'var(--radius-lg)', padding: '1.25rem' }}>
          <h4 style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--color-text-primary)', marginBottom: '0.75rem' }}>
            Words using /{phoneme.ipaSymbol}/
          </h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {exampleWords.map((w) => (
              <div key={w.word} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.5rem 0', borderBottom: '1px solid var(--color-border)' }}>
                <span style={{ fontWeight: 600, color: 'var(--color-text-primary)' }}>{w.word}</span>
                <span style={{ color: 'var(--color-text-muted)', fontStyle: 'italic', fontSize: '0.85rem' }}>{w.phonetic}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
