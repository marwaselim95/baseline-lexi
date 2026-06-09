import React from 'react';

// TODO: Implement youtube-transcript parser to fetch and display real captions
const DUMMY_TRANSCRIPT = `[00:00] Patricia Kuhl studies the linguistic genius of babies, infants who are born citizens of the world.

[00:08] Babies, in the first months of life, are taking statistics on the sounds of language. They're listening to every sound in every language and making a statistical representation of those sounds.

[00:22] By six months of age, babies show preferences for the sounds of their native language. They're already beginning to lose the sounds of languages they haven't heard.

[00:35] By the end of the first year of life, the baby brain has organized itself to recognize the sounds of its native language, and it has perceptually closed the door on the sounds of foreign languages.

[00:48] What we've been able to show is that babies take statistics on what they hear and then use that to organize their brains.

[01:02] The critical period for language learning is the first year of life. After that, it becomes progressively harder to learn a new language.

[01:15] This is why learning a new language as an adult takes so much more effort than it does for children.

[01:28] But here's the remarkable thing — the brain remains plastic throughout life. With the right kind of practice, adults can make significant progress in language learning.

[01:45] The key is to train your ear to hear the sounds that your native language doesn't use. This is exactly what Lexi helps you do.

[02:00] Spaced repetition, combined with pronunciation practice, activates the same neural pathways that babies use when they first acquire language.`;

interface Props {
  selectedWord?: string;
}

export default function TranscriptPanel({ selectedWord }: Props) {
  return (
    <div
      style={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        background: 'var(--color-bg-secondary)',
        borderRadius: 'var(--radius-lg)',
        border: '1px solid var(--color-border)',
        overflow: 'hidden',
      }}
    >
      {/* Header */}
      <div
        style={{
          padding: '0.75rem 1rem',
          borderBottom: '1px solid var(--color-border)',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        }}
      >
        <span style={{ fontWeight: 600, fontSize: '0.85rem', color: 'var(--color-text-secondary)' }}>
          Transcript
        </span>
        <span style={{ fontSize: '0.7rem', color: 'var(--color-text-muted)' }}>
          Select text to look up
        </span>
      </div>

      {/* Scrollable transcript */}
      <div
        id="stream-transcript"
        style={{
          flex: 1, overflowY: 'auto', padding: '1rem',
          lineHeight: 1.7, fontSize: '0.9rem', color: 'var(--color-text-secondary)',
          userSelect: 'text', WebkitUserSelect: 'text',
        }}
      >
        {DUMMY_TRANSCRIPT.split('\n\n').map((para, i) => (
          <p key={i} style={{ marginBottom: '1rem' }}>
            {para.split('\n').map((line, j) => {
              const isTimestamp = line.startsWith('[');
              return (
                <span key={j}>
                  {isTimestamp ? (
                    <span style={{ color: 'var(--color-accent-primary)', fontWeight: 600, fontSize: '0.78rem', marginRight: '0.5rem' }}>
                      {line.match(/\[\d+:\d+\]/)?.[0]}
                    </span>
                  ) : null}
                  {line.replace(/\[\d+:\d+\]\s*/, '')}
                  {j < para.split('\n').length - 1 && <br />}
                </span>
              );
            })}
          </p>
        ))}
      </div>
    </div>
  );
}
