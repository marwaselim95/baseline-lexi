import React, { useEffect } from 'react';
import { useSRSStore } from '../store/useSRSStore';
import ProgressBar from '../components/mastery/ProgressBar';
import DynamicQuestionCard from '../components/mastery/DynamicQuestionCard';
import SkeletonCard from '../components/shared/SkeletonCard';

// Mock SRS queue for baseline (used when API is unavailable)
const MOCK_QUEUE = [
  {
    userId: 'mock', vocabularyId: 'v001', stage: 1,
    nextScheduledTime: new Date().toISOString(), stage6Streak: 0,
    correctCount: 0, incorrectCount: 0,
    word: 'Ephemeral', nativeTranslation: 'عابر / زائل',
    phonetic: '/ɪˈfem.ər.əl/', partOfSpeech: 'adjective',
  },
  {
    userId: 'mock', vocabularyId: 'v002', stage: 2,
    nextScheduledTime: new Date().toISOString(), stage6Streak: 0,
    correctCount: 3, incorrectCount: 1,
    word: 'Serendipity', nativeTranslation: 'اكتشاف سعيد بالصدفة',
    phonetic: '/ˌser.ənˈdɪp.ɪ.ti/', partOfSpeech: 'noun',
  },
  {
    userId: 'mock', vocabularyId: 'v004', stage: 3,
    nextScheduledTime: new Date().toISOString(), stage6Streak: 0,
    correctCount: 5, incorrectCount: 1,
    word: 'Nuance', nativeTranslation: 'فروق دقيقة',
    phonetic: '/ˈnjuː.ɑːns/', partOfSpeech: 'noun',
  },
];

export default function MasteryPage() {
  const {
    queue, currentIndex, sessionTotal, completedCount,
    isLoading, sessionComplete, isSubmitting, lastResult,
    loadQueue, submitAnswer, nextCard,
  } = useSRSStore();

  useEffect(() => {
    // Try loading from API; fall back to mock data
    loadQueue().catch(() => {});
  }, [loadQueue]);

  // Use mock data if no API queue (dev baseline mode)
  const activeQueue = queue.length > 0 ? queue : MOCK_QUEUE;
  const currentCard = activeQueue[currentIndex];
  const total = sessionTotal > 0 ? sessionTotal : MOCK_QUEUE.length;

  return (
    <div className="page-container">
      {/* Page header */}
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 className="section-header">🧠 Mastery</h1>
        <p style={{ color: 'var(--color-text-muted)', fontSize: '0.88rem' }}>
          Your spaced repetition review session
        </p>
      </div>

      {/* Progress bar */}
      <ProgressBar completed={completedCount} total={total} />

      {/* Loading state */}
      {isLoading && <SkeletonCard lines={4} />}

      {/* Session complete */}
      {!isLoading && (sessionComplete || (queue.length === 0 && completedCount >= total && completedCount > 0)) && (
        <div
          className="glass-card"
          style={{
            borderRadius: 'var(--radius-xl)', padding: '3rem 2rem',
            textAlign: 'center', animation: 'fadeIn 0.4s ease forwards',
          }}
        >
          <div style={{ fontSize: '3rem', marginBottom: '0.75rem' }}>🎉</div>
          <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.4rem', marginBottom: '0.5rem' }}>
            Session Complete!
          </h2>
          <p style={{ color: 'var(--color-text-secondary)', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
            You reviewed {completedCount} item{completedCount !== 1 ? 's' : ''}. Come back later for more.
          </p>
          <button className="btn-accent" onClick={loadQueue}>
            Refresh Queue
          </button>
        </div>
      )}

      {/* SRS Card */}
      {!isLoading && !sessionComplete && currentCard && (
        <>
          <DynamicQuestionCard
            item={currentCard}
            isSubmitting={isSubmitting}
            onAnswer={async (correct) => {
              await submitAnswer(correct);
              // Small delay to show result feedback, then advance
              setTimeout(nextCard, 600);
            }}
          />

          {/* Result feedback banner */}
          {lastResult && (
            <div
              style={{
                marginTop: '1rem',
                padding: '0.75rem 1rem',
                borderRadius: 'var(--radius-md)',
                background: lastResult.mastered
                  ? 'rgba(108,99,255,0.15)'
                  : lastResult.newStage > lastResult.previousStage
                    ? 'rgba(34,197,94,0.12)'
                    : 'rgba(239,68,68,0.12)',
                border: `1px solid ${lastResult.mastered ? 'rgba(108,99,255,0.3)' : lastResult.newStage > lastResult.previousStage ? 'rgba(34,197,94,0.3)' : 'rgba(239,68,68,0.3)'}`,
                fontSize: '0.82rem', color: 'var(--color-text-secondary)',
                animation: 'fadeIn 0.2s ease forwards',
              }}
            >
              {lastResult.mastered
                ? `🏆 Mastered! This word has graduated.`
                : lastResult.newStage > lastResult.previousStage
                  ? `✓ Promoted to Stage ${lastResult.newStage}`
                  : `✗ Demoted to Stage ${lastResult.newStage}. Next review in progress.`}
            </div>
          )}
        </>
      )}

      {/* Empty state: no items due */}
      {!isLoading && !sessionComplete && activeQueue.length === 0 && (
        <div
          className="glass-card"
          style={{
            borderRadius: 'var(--radius-xl)', padding: '3rem 2rem',
            textAlign: 'center', animation: 'fadeIn 0.4s ease forwards',
          }}
        >
          <div style={{ fontSize: '2.5rem', marginBottom: '0.75rem' }}>☀️</div>
          <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.2rem', marginBottom: '0.5rem' }}>
            All caught up!
          </h2>
          <p style={{ color: 'var(--color-text-muted)', fontSize: '0.88rem' }}>
            No reviews due right now. Add more words in Explore to grow your queue.
          </p>
        </div>
      )}
    </div>
  );
}
