import React from 'react';

interface Props {
  onClose: () => void;
  word?: string;
  phonetic?: string;
}

const CloseIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
  </svg>
);

export default function PronunciationOverlay({ onClose, word, phonetic }: Props) {
  return (
    <div className="modal-backdrop" style={{ zIndex: 60 }} onClick={onClose}>
      <div
        className="modal-sheet"
        onClick={(e) => e.stopPropagation()}
        style={{ minHeight: '50dvh', display: 'flex', flexDirection: 'column' }}
      >
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
          <div>
            <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.1rem' }}>
              Pronounce{word ? ` · "${word}"` : ''}
            </h3>
            {phonetic && (
              <p style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem', fontStyle: 'italic', marginTop: '2px' }}>
                {phonetic}
              </p>
            )}
          </div>
          <button className="btn-icon" onClick={onClose} id="pronunciation-overlay-close" aria-label="Close pronunciation overlay">
            <CloseIcon />
          </button>
        </div>

        {/* Placeholder */}
        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '1rem',
            background: 'var(--color-bg-card)',
            borderRadius: 'var(--radius-lg)',
            border: '2px dashed var(--color-border)',
            minHeight: '200px',
            padding: '2rem',
          }}
        >
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="var(--color-text-muted)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 2a3 3 0 0 1 3 3v7a3 3 0 0 1-6 0V5a3 3 0 0 1 3-3Z"/>
            <path d="M19 10v2a7 7 0 0 1-14 0v-2"/>
            <line x1="12" x2="12" y1="19" y2="22"/>
          </svg>
          <p style={{ color: 'var(--color-text-muted)', textAlign: 'center', fontSize: '0.9rem' }}>
            Speech assessment coming soon
          </p>
          <p style={{ color: 'var(--color-text-muted)', fontSize: '0.75rem', textAlign: 'center' }}>
            {/* TODO: Inject Speech Assessment UI (Azure Speech SDK) */}
          </p>
        </div>
      </div>
    </div>
  );
}
