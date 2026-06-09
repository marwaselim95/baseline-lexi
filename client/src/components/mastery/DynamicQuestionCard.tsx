import React, { useState, useRef, useEffect } from 'react';
import type { SRSQueueItem } from '../../types';

interface Props {
  item: SRSQueueItem;
  isSubmitting: boolean;
  onAnswer: (correct: boolean) => void;
}

const STAGE_LABELS: Record<number, string> = {
  1: 'New',
  2: 'Learning',
  3: 'Reviewing',
  4: 'Proficient',
  5: 'Advanced',
  6: 'Expert',
  7: 'Mastered',
};

function getQuestionType(stage: number): 'recognition' | 'production' | 'recall' {
  if (stage <= 2) return 'recognition';
  if (stage <= 4) return 'production';
  return 'recall';
}

export default function DynamicQuestionCard({ item, isSubmitting, onAnswer }: Props) {
  const [flipped, setFlipped] = useState(false);
  const [userInput, setUserInput] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const questionType = getQuestionType(item.stage);
  const needsInput = item.stage >= 3; // Stages 3, 4, 6 use text input

  useEffect(() => {
    // Reset state when item changes
    setFlipped(false);
    setUserInput('');
    setSubmitted(false);
    setIsCorrect(null);
    setTimeout(() => inputRef.current?.focus(), 100);
  }, [item.vocabularyId]);

  const handleReveal = () => setFlipped(true);

  const handleInputSubmit = () => {
    if (submitted || !userInput.trim()) return;

    // TODO: Implement Levenshtein distance fuzzy matching for typo tolerance
    const correct = userInput.trim().toLowerCase() === item.word.toLowerCase();
    setIsCorrect(correct);
    setSubmitted(true);
    setFlipped(true);
  };

  const handleSelfGrade = (correct: boolean) => {
    setIsCorrect(correct);
    setSubmitted(true);
    onAnswer(correct);
  };

  const handleConfirmAnswer = () => {
    if (isCorrect !== null) {
      onAnswer(isCorrect);
    }
  };

  return (
    <div
      className="glass-card"
      style={{
        borderRadius: 'var(--radius-xl)',
        padding: '2rem 1.5rem',
        minHeight: '340px',
        display: 'flex',
        flexDirection: 'column',
        gap: '1.25rem',
        animation: 'fadeIn 0.3s ease forwards',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Background glow accent */}
      <div style={{
        position: 'absolute', top: '-40px', right: '-40px',
        width: '160px', height: '160px',
        background: 'var(--color-accent-glow)',
        borderRadius: '50%', filter: 'blur(60px)', opacity: 0.3, pointerEvents: 'none'
      }} />

      {/* Stage badge */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span
          style={{
            fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase',
            letterSpacing: '0.08em', color: 'var(--color-accent-primary)',
            background: 'var(--color-accent-soft)', padding: '0.25rem 0.65rem',
            borderRadius: 'var(--radius-full)', border: '1px solid rgba(108,99,255,0.2)',
          }}
        >
          Stage {item.stage} · {STAGE_LABELS[item.stage]}
        </span>
        <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', fontFamily: 'var(--font-mono)' }}>
          {item.partOfSpeech}
        </span>
      </div>

      {/* Question */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {questionType === 'recognition' ? (
          // Stage 1-2: Show the English word, user identifies meaning
          <>
            <p style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', marginBottom: '-0.5rem' }}>
              What does this word mean in Arabic?
            </p>
            <h2
              style={{
                fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '2.5rem',
                color: 'var(--color-text-primary)', letterSpacing: '-0.02em',
              }}
            >
              {item.word}
            </h2>
            {item.phonetic && (
              <p style={{ color: 'var(--color-text-muted)', fontStyle: 'italic', fontSize: '1rem' }}>
                {item.phonetic}
              </p>
            )}
          </>
        ) : (
          // Stage 3+: Show Arabic translation, user types the English word
          <>
            <p style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', marginBottom: '-0.5rem' }}>
              Type the English word for:
            </p>
            <h2
              dir="rtl"
              style={{
                fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.8rem',
                color: 'var(--color-accent-primary)', letterSpacing: '0',
              }}
            >
              {item.nativeTranslation}
            </h2>
          </>
        )}

        {/* Input for stages 3+ */}
        {needsInput && !submitted && (
          <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
            <input
              ref={inputRef}
              id="srs-answer-input"
              className="input-base"
              type="text"
              placeholder="Type your answer..."
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleInputSubmit()}
              disabled={submitted}
              style={{ flex: 1 }}
            />
            <button
              id="srs-submit-btn"
              className="btn-accent"
              onClick={handleInputSubmit}
              disabled={!userInput.trim() || submitted}
              style={{ padding: '0.65rem 1rem' }}
            >
              Check
            </button>
          </div>
        )}

        {/* Answer reveal (recognition mode) */}
        {!needsInput && !flipped && (
          <button id="srs-reveal-btn" className="btn-ghost" onClick={handleReveal} style={{ marginTop: 'auto' }}>
            Reveal Answer
          </button>
        )}

        {/* Answer shown */}
        {flipped && (
          <div
            style={{
              background: submitted && isCorrect !== null
                ? isCorrect
                  ? 'rgba(34, 197, 94, 0.1)'
                  : 'rgba(239, 68, 68, 0.1)'
                : 'var(--color-bg-card)',
              border: `1px solid ${submitted && isCorrect !== null ? (isCorrect ? 'rgba(34,197,94,0.3)' : 'rgba(239,68,68,0.3)') : 'var(--color-border)'}`,
              borderRadius: 'var(--radius-md)',
              padding: '1rem',
              animation: 'fadeIn 0.25s ease forwards',
            }}
          >
            {questionType === 'recognition' ? (
              <p dir="rtl" style={{ fontSize: '1.3rem', fontWeight: 700, color: 'var(--color-text-primary)' }}>
                {item.nativeTranslation}
              </p>
            ) : (
              <div>
                <p style={{ fontSize: '1.3rem', fontWeight: 700, color: 'var(--color-text-primary)' }}>
                  {item.word}
                </p>
                {submitted && (
                  <p style={{ fontSize: '0.85rem', color: isCorrect ? 'var(--color-success)' : 'var(--color-danger)', marginTop: '0.35rem' }}>
                    {isCorrect ? '✓ Correct!' : `✗ Your answer: "${userInput}"`}
                  </p>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Self-grade buttons (recognition) or confirm (input) */}
      {flipped && !isSubmitting && (
        <div style={{ display: 'flex', gap: '0.75rem', marginTop: 'auto' }}>
          {needsInput ? (
            // After input-mode submission, just confirm and move on
            <button
              id="srs-next-btn"
              className="btn-accent"
              onClick={handleConfirmAnswer}
              style={{ flex: 1 }}
            >
              Next →
            </button>
          ) : (
            // Recognition mode: self-grade
            <>
              <button
                id="srs-wrong-btn"
                className="btn-ghost"
                onClick={() => handleSelfGrade(false)}
                style={{ flex: 1, borderColor: 'rgba(239,68,68,0.4)', color: 'var(--color-danger)' }}
              >
                ✗ Got it Wrong
              </button>
              <button
                id="srs-correct-btn"
                className="btn-accent"
                onClick={() => handleSelfGrade(true)}
                style={{ flex: 1 }}
              >
                ✓ Got it Right
              </button>
            </>
          )}
        </div>
      )}

      {isSubmitting && (
        <div style={{ textAlign: 'center', color: 'var(--color-text-muted)', fontSize: '0.85rem' }}>
          Updating...
        </div>
      )}
    </div>
  );
}
