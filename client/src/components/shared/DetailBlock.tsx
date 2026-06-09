import React, { useEffect, useState } from 'react';
import { fetchVocabularyDetail } from '../../api/vocabulary';
import { useVaultStore } from '../../store/useVaultStore';
import { useAppStore } from '../../store/useAppStore';
import type { VocabularyWithContexts } from '../../types';
import VideoWidgetOverlay from './VideoWidgetOverlay';
import PronunciationOverlay from './PronunciationOverlay';

interface Props {
  vocabularyId: string;
  onClose: () => void;
}

const CloseIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
  </svg>
);

const BookmarkIcon = ({ filled }: { filled: boolean }) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/>
  </svg>
);

const PlayIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="5 3 19 12 5 21 5 3"/>
  </svg>
);

const MicIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 2a3 3 0 0 1 3 3v7a3 3 0 0 1-6 0V5a3 3 0 0 1 3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" x2="12" y1="19" y2="22"/>
  </svg>
);

const DIFFICULTY_LABELS = ['', 'Beginner', 'Intermediate', 'Advanced'];
const DIFFICULTY_COLORS = ['', 'var(--color-success)', 'var(--color-warning)', 'var(--color-danger)'];

export default function DetailBlock({ vocabularyId, onClose }: Props) {
  const [vocab, setVocab] = useState<VocabularyWithContexts | null>(null);
  const [loading, setLoading] = useState(true);
  const [showVideo, setShowVideo] = useState(false);
  const [showPronunciation, setShowPronunciation] = useState(false);

  const { isSaved, optimisticSave, syncSave, optimisticUnsave, syncUnsave } = useVaultStore();
  const saved = vocab ? isSaved(vocab.id) : false;

  useEffect(() => {
    setLoading(true);
    fetchVocabularyDetail(vocabularyId)
      .then(setVocab)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [vocabularyId]);

  const handleSaveToggle = () => {
    if (!vocab) return;
    if (saved) {
      const confirmed = window.confirm(
        `⚠️ Unsaving "${vocab.word}" will permanently delete all your SRS progress for this word. Are you sure?`
      );
      if (!confirmed) return;
      optimisticUnsave(vocab.id);
      syncUnsave(vocab.id);
    } else {
      optimisticSave({
        vocabularyId: vocab.id,
        word: vocab.word,
        nativeTranslation: vocab.nativeTranslation,
        phonetic: vocab.phonetic,
        partOfSpeech: vocab.partOfSpeech,
        stage: 1,
        createdAt: new Date().toISOString(),
      });
      syncSave(vocab.id);
    }
  };

  return (
    <>
      {/* Backdrop */}
      <div
        className="modal-backdrop"
        onClick={onClose}
        role="dialog"
        aria-modal="true"
        aria-label={`Word detail: ${vocab?.word ?? 'Loading'}`}
      >
        <div
          className="modal-sheet"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Handle bar */}
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1rem' }}>
            <div style={{ width: '40px', height: '4px', borderRadius: '99px', background: 'var(--color-border)' }} />
          </div>

          {/* Close button */}
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '0.5rem' }}>
            <button className="btn-icon" onClick={onClose} id="detail-close-btn" aria-label="Close">
              <CloseIcon />
            </button>
          </div>

          {loading ? (
            <div style={{ padding: '2rem 0' }}>
              <div className="skeleton" style={{ height: '40px', width: '60%', marginBottom: '0.75rem' }} />
              <div className="skeleton" style={{ height: '24px', width: '40%', marginBottom: '1.5rem' }} />
              <div className="skeleton" style={{ height: '120px', marginBottom: '0.75rem' }} />
              <div className="skeleton" style={{ height: '120px' }} />
            </div>
          ) : vocab ? (
            <>
              {/* Word header */}
              <div style={{ marginBottom: '1.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '1rem' }}>
                  <div>
                    <h2
                      style={{
                        fontFamily: 'var(--font-display)',
                        fontSize: '2rem',
                        fontWeight: 800,
                        color: 'var(--color-text-primary)',
                        lineHeight: 1.1,
                        letterSpacing: '-0.02em',
                      }}
                    >
                      {vocab.word}
                    </h2>
                    {vocab.phonetic && (
                      <span style={{ color: 'var(--color-text-secondary)', fontSize: '0.95rem', fontStyle: 'italic' }}>
                        {vocab.phonetic}
                      </span>
                    )}
                  </div>
                  <span
                    style={{
                      fontSize: '0.7rem',
                      fontWeight: 600,
                      padding: '0.25rem 0.6rem',
                      borderRadius: '99px',
                      background: `${DIFFICULTY_COLORS[vocab.difficultyLevel]}22`,
                      color: DIFFICULTY_COLORS[vocab.difficultyLevel],
                      border: `1px solid ${DIFFICULTY_COLORS[vocab.difficultyLevel]}44`,
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {DIFFICULTY_LABELS[vocab.difficultyLevel]}
                  </span>
                </div>

                <div style={{ marginTop: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  {/* Arabic translation — RTL */}
                  <p
                    dir="rtl"
                    style={{
                      fontSize: '1.2rem',
                      fontWeight: 600,
                      color: 'var(--color-accent-primary)',
                      fontFamily: 'var(--font-sans)',
                    }}
                  >
                    {vocab.nativeTranslation}
                  </p>
                  {vocab.partOfSpeech && (
                    <span className="tag-pill">{vocab.partOfSpeech}</span>
                  )}
                </div>
              </div>

              <div className="divider" />

              {/* Context blocks */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '1.5rem' }}>
                {vocab.contexts.map((ctx) => (
                  <div
                    key={ctx.id}
                    style={{
                      background: 'var(--color-bg-card)',
                      border: '1px solid var(--color-border)',
                      borderRadius: 'var(--radius-md)',
                      padding: '1rem',
                      borderLeft: '3px solid var(--color-accent-primary)',
                    }}
                  >
                    <span className="tag-pill" style={{ marginBottom: '0.6rem', display: 'inline-block' }}>
                      {ctx.industryTag}
                    </span>
                    <p style={{ color: 'var(--color-text-primary)', marginBottom: '0.5rem', lineHeight: 1.5 }}>
                      {ctx.definition}
                    </p>
                    <p
                      style={{
                        color: 'var(--color-text-secondary)',
                        fontSize: '0.9rem',
                        fontStyle: 'italic',
                        lineHeight: 1.5,
                      }}
                    >
                      "{ctx.exampleSentence}"
                    </p>
                  </div>
                ))}
              </div>

              {/* Footer buttons */}
              <div style={{ display: 'flex', gap: '0.75rem' }}>
                <button
                  id="detail-stream-btn"
                  className="btn-ghost"
                  onClick={() => setShowVideo(true)}
                  style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}
                >
                  <PlayIcon /> Stream
                </button>
                <button
                  id="detail-pronounce-btn"
                  className="btn-ghost"
                  onClick={() => setShowPronunciation(true)}
                  style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}
                >
                  <MicIcon /> Pronounce
                </button>
                <button
                  id="detail-save-btn"
                  className={saved ? 'btn-accent' : 'btn-ghost'}
                  onClick={handleSaveToggle}
                  style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}
                >
                  <BookmarkIcon filled={saved} />
                  {saved ? 'Saved' : 'Save'}
                </button>
              </div>
            </>
          ) : (
            <p style={{ color: 'var(--color-text-muted)', textAlign: 'center', padding: '2rem 0' }}>
              Word not found.
            </p>
          )}
        </div>
      </div>

      {/* Nested overlays */}
      {showVideo && <VideoWidgetOverlay onClose={() => setShowVideo(false)} word={vocab?.word} />}
      {showPronunciation && <PronunciationOverlay onClose={() => setShowPronunciation(false)} word={vocab?.word} phonetic={vocab?.phonetic} />}
    </>
  );
}
