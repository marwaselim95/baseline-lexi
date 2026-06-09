import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { fetchPhonemeScores, fetchPhonemeDetail } from '../api/phonemes';
import type { PhonemeScore } from '../types';
import PhonemeGrid from '../components/pronunciation/PhonemeGrid';
import PhonemeDetailView from '../components/pronunciation/PhonemeDetailView';
import SkeletonCard from '../components/shared/SkeletonCard';

// Static mock phoneme scores for baseline (when API unavailable)
// TODO: Integrate Azure Speech SDK for real-time phoneme scoring
const MOCK_PHONEME_SCORES: PhonemeScore[] = [
  { id: '1',  ipaSymbol: 'θ',  phonemeName: 'Voiceless TH (think)',  accuracyScore: 0.32, attempts: 45, lastTestedAt: null },
  { id: '2',  ipaSymbol: 'ð',  phonemeName: 'Voiced TH (this)',      accuracyScore: 0.38, attempts: 40, lastTestedAt: null },
  { id: '3',  ipaSymbol: 'p',  phonemeName: 'Voiceless P (pen)',      accuracyScore: 0.45, attempts: 60, lastTestedAt: null },
  { id: '4',  ipaSymbol: 'v',  phonemeName: 'Voiced V (van)',         accuracyScore: 0.48, attempts: 55, lastTestedAt: null },
  { id: '5',  ipaSymbol: 'ŋ',  phonemeName: 'NG (sing)',              accuracyScore: 0.52, attempts: 38, lastTestedAt: null },
  { id: '6',  ipaSymbol: 'æ',  phonemeName: 'Short A (cat)',          accuracyScore: 0.56, attempts: 70, lastTestedAt: null },
  { id: '7',  ipaSymbol: 'ə',  phonemeName: 'Schwa (about)',          accuracyScore: 0.61, attempts: 80, lastTestedAt: null },
  { id: '8',  ipaSymbol: 'ɪ',  phonemeName: 'Short I (sit)',          accuracyScore: 0.65, attempts: 65, lastTestedAt: null },
  { id: '9',  ipaSymbol: 'ʃ',  phonemeName: 'SH (she)',               accuracyScore: 0.72, attempts: 50, lastTestedAt: null },
  { id: '10', ipaSymbol: 'tʃ', phonemeName: 'CH (chair)',             accuracyScore: 0.75, attempts: 42, lastTestedAt: null },
  { id: '11', ipaSymbol: 'dʒ', phonemeName: 'J (jump)',               accuracyScore: 0.78, attempts: 48, lastTestedAt: null },
  { id: '12', ipaSymbol: 'ɒ',  phonemeName: 'Short O (hot)',          accuracyScore: 0.80, attempts: 35, lastTestedAt: null },
  { id: '13', ipaSymbol: 'ʌ',  phonemeName: 'Short U (cup)',          accuracyScore: 0.82, attempts: 45, lastTestedAt: null },
  { id: '14', ipaSymbol: 'eɪ', phonemeName: 'Long A (face)',          accuracyScore: 0.85, attempts: 55, lastTestedAt: null },
  { id: '15', ipaSymbol: 'iː', phonemeName: 'Long E (see)',           accuracyScore: 0.88, attempts: 72, lastTestedAt: null },
  { id: '16', ipaSymbol: 'uː', phonemeName: 'Long U (food)',          accuracyScore: 0.90, attempts: 60, lastTestedAt: null },
  { id: '17', ipaSymbol: 'aɪ', phonemeName: 'Long I (five)',          accuracyScore: 0.91, attempts: 68, lastTestedAt: null },
  { id: '18', ipaSymbol: 'aʊ', phonemeName: 'OW (now)',               accuracyScore: 0.93, attempts: 52, lastTestedAt: null },
  { id: '19', ipaSymbol: 'l',  phonemeName: 'L (let)',                accuracyScore: 0.95, attempts: 85, lastTestedAt: null },
  { id: '20', ipaSymbol: 'r',  phonemeName: 'R (red)',                accuracyScore: 0.97, attempts: 90, lastTestedAt: null },
];

export default function PronunciationPage() {
  const { symbol } = useParams<{ symbol?: string }>();
  const [phonemes, setPhonemes] = useState<PhonemeScore[]>([]);
  const [detailPhoneme, setDetailPhoneme] = useState<PhonemeScore | null>(null);
  const [exampleWords, setExampleWords] = useState<{ word: string; phonetic: string }[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Load all phoneme scores
  useEffect(() => {
    fetchPhonemeScores()
      .then((data) => setPhonemes(data.phonemes))
      .catch(() => setPhonemes(MOCK_PHONEME_SCORES))
      .finally(() => setIsLoading(false));
  }, []);

  // When symbol param changes, load that phoneme's detail
  useEffect(() => {
    if (!symbol) {
      setDetailPhoneme(null);
      setExampleWords([]);
      return;
    }
    const decodedSymbol = decodeURIComponent(symbol);

    // Try from already loaded list first
    const fromList = phonemes.find((p) => p.ipaSymbol === decodedSymbol);
    if (fromList) {
      setDetailPhoneme(fromList);
      return;
    }
    // Else fetch from API
    fetchPhonemeDetail(decodedSymbol)
      .then((data) => {
        setDetailPhoneme(data);
        setExampleWords(data.exampleWords || []);
      })
      .catch(() => {
        const mock = MOCK_PHONEME_SCORES.find((p) => p.ipaSymbol === decodedSymbol);
        if (mock) setDetailPhoneme(mock);
      });
  }, [symbol, phonemes]);

  if (isLoading) {
    return (
      <div className="page-container">
        <h1 className="section-header">🎤 Pronunciation</h1>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(90px, 1fr))', gap: '0.75rem' }}>
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={i} className="skeleton" style={{ height: '90px', borderRadius: 'var(--radius-md)' }} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      {!symbol ? (
        // ── Grid view ─────────────────────────────────────────────────────
        <>
          <div style={{ marginBottom: '1.25rem' }}>
            <h1 className="section-header">🎤 Pronunciation</h1>
            <p style={{ color: 'var(--color-text-muted)', fontSize: '0.88rem' }}>
              English phonemes ranked by your accuracy — Arabic speaker focus areas first.
            </p>
          </div>
          <PhonemeGrid phonemes={phonemes} />
        </>
      ) : (
        // ── Detail view (deep-linked) ──────────────────────────────────────
        detailPhoneme ? (
          <PhonemeDetailView phoneme={detailPhoneme} exampleWords={exampleWords} />
        ) : (
          <div style={{ padding: '2rem 0', textAlign: 'center', color: 'var(--color-text-muted)' }}>
            Phoneme not found.
          </div>
        )
      )}
    </div>
  );
}
