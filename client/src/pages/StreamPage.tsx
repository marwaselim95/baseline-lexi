import React, { useState, useEffect } from 'react';
import { useVaultStore } from '../store/useVaultStore';
import { useAppStore } from '../store/useAppStore';
import YouTubePlayer from '../components/stream/YouTubePlayer';
import TranscriptPanel from '../components/stream/TranscriptPanel';
import SavedWordsPanel from '../components/stream/SavedWordsPanel';
import SelectionTooltip from '../components/stream/SelectionTooltip';
import DetailBlock from '../components/shared/DetailBlock';

type MobileTab = 'transcript' | 'saved';

export default function StreamPage() {
  const [selectedWord, setSelectedWord] = useState<string | null>(null);
  const [mobileTab, setMobileTab] = useState<MobileTab>('transcript');
  const [isDesktop, setIsDesktop] = useState(false);

  const { loadVault } = useVaultStore();
  const { detailModal, openDetailModal, closeDetailModal } = useAppStore();

  useEffect(() => {
    loadVault().catch(() => {});
  }, [loadVault]);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 900px)');
    const handler = (e: MediaQueryListEvent) => setIsDesktop(e.matches);
    setIsDesktop(mq.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  return (
    <div style={{ position: 'relative', minHeight: '100dvh', padding: '1rem' }}>
      <h1 className="section-header" style={{ marginBottom: '1rem' }}>📺 Stream</h1>

      {isDesktop ? (
        // ── Desktop split view ─────────────────────────────────────────────
        <div style={{ display: 'grid', gridTemplateColumns: '220px 1fr', gridTemplateRows: 'auto 1fr', gap: '1rem', height: 'calc(100dvh - var(--nav-height) - 6rem)' }}>
          {/* Left: Saved words */}
          <div style={{ gridRow: '1 / 3', overflow: 'hidden' }}>
            <SavedWordsPanel />
          </div>
          {/* Center: Player */}
          <div>
            <YouTubePlayer onWordSelected={setSelectedWord} />
          </div>
          {/* Bottom: Transcript */}
          <div style={{ overflow: 'hidden' }}>
            <TranscriptPanel selectedWord={selectedWord ?? undefined} />
          </div>
        </div>
      ) : (
        // ── Mobile layout ──────────────────────────────────────────────────
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {/* Video on top */}
          <YouTubePlayer onWordSelected={setSelectedWord} />

          {/* Tab toggle */}
          <div
            style={{
              display: 'flex', gap: '0', border: '1px solid var(--color-border)',
              borderRadius: 'var(--radius-full)', overflow: 'hidden',
              background: 'var(--color-bg-secondary)',
            }}
          >
            {(['transcript', 'saved'] as const).map((tab) => (
              <button
                key={tab}
                id={`stream-tab-${tab}`}
                onClick={() => setMobileTab(tab)}
                style={{
                  flex: 1, padding: '0.6rem',
                  background: mobileTab === tab ? 'var(--gradient-accent)' : 'transparent',
                  border: 'none', cursor: 'pointer',
                  color: mobileTab === tab ? '#fff' : 'var(--color-text-muted)',
                  fontWeight: 600, fontSize: '0.82rem',
                  transition: 'all var(--transition-fast)',
                }}
              >
                {tab === 'transcript' ? 'Transcript' : 'Saved Words'}
              </button>
            ))}
          </div>

          {/* Tab content */}
          <div style={{ minHeight: '300px' }}>
            {mobileTab === 'transcript' && <TranscriptPanel selectedWord={selectedWord ?? undefined} />}
            {mobileTab === 'saved' && <SavedWordsPanel />}
          </div>
        </div>
      )}

      {/* Selection tooltip */}
      <SelectionTooltip
        selectedWord={selectedWord}
        onDismiss={() => setSelectedWord(null)}
      />

      {/* DetailBlock modal */}
      {detailModal.isOpen && detailModal.vocabularyId && (
        <DetailBlock
          vocabularyId={detailModal.vocabularyId}
          onClose={() => {
            closeDetailModal();
            setSelectedWord(null);
          }}
        />
      )}
    </div>
  );
}
