import React, { useState, useEffect, useCallback, useRef } from 'react';
import { searchVocabulary } from '../api/vocabulary';
import { useVaultStore } from '../store/useVaultStore';
import { useAppStore } from '../store/useAppStore';
import type { Vocabulary, WordOfDay } from '../types';
import SearchBar from '../components/explore/SearchBar';
import WordOfDayCard from '../components/explore/WordOfDayCard';
import SkeletonCard from '../components/shared/SkeletonCard';
import DetailBlock from '../components/shared/DetailBlock';

// Static mock Word of the Day cards (shown when vault is empty)
const MOCK_WORDS_OF_DAY: WordOfDay[] = [
  { id: 'v001', word: 'Ephemeral',   nativeTranslation: 'عابر / زائل',          phonetic: '/ɪˈfem.ər.əl/',  teaser: 'Lasting for only a short time — like morning dew or a shooting star.', tag: 'General' },
  { id: 'v002', word: 'Serendipity', nativeTranslation: 'اكتشاف سعيد بالصدفة', phonetic: '/ˌser.ənˈdɪp.ɪ.ti/', teaser: 'The art of finding something wonderful when you weren\'t even looking.', tag: 'General' },
  { id: 'v013', word: 'Paradigm',    nativeTranslation: 'نموذج / إطار فكري',    phonetic: '/ˈpær.ə.daɪm/',  teaser: 'The mental model or framework through which you see the world.', tag: 'Technology' },
  { id: 'v019', word: 'Synthesis',   nativeTranslation: 'تركيب / دمج',           phonetic: '/ˈsɪn.θɪ.sɪs/', teaser: 'Combining separate ideas or elements into a coherent whole.', tag: 'Medical' },
  { id: 'v018', word: 'Meticulous',  nativeTranslation: 'دقيق / متأنٍّ',         phonetic: '/məˈtɪk.jʊ.ləs/', teaser: 'Showing extreme care and attention to even the smallest details.', tag: 'General' },
];

export default function ExplorePage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [results, setResults] = useState<Vocabulary[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  const { totalSaved } = useVaultStore();
  const { detailModal, openDetailModal, closeDetailModal } = useAppStore();

  // Debounced search
  const performSearch = useCallback(async (query: string, p: number, append: boolean) => {
    if (p === 1) setIsSearching(true);
    else setIsLoadingMore(true);

    try {
      // TODO: Integrate vector database / LLM for semantic search
      const data = await searchVocabulary(query, p, 8);
      setResults((prev) => append ? [...prev, ...data.items] : data.items);
      setHasMore(data.hasMore);
      setPage(p);
    } catch (err) {
      console.error('Search failed:', err);
      // Fallback to mock data
      if (!append) setResults([]);
    } finally {
      setIsSearching(false);
      setIsLoadingMore(false);
    }
  }, []);

  useEffect(() => {
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      performSearch(searchQuery, 1, false);
    }, 350);
    return () => clearTimeout(debounceRef.current);
  }, [searchQuery, performSearch]);

  const showWordOfDay = !searchQuery && (totalSaved === 0 || results.length === 0);
  const showResults = searchQuery || (!showWordOfDay && results.length > 0);

  return (
    <div style={{ position: 'relative' }}>
      {/* Sticky search bar */}
      <div
        style={{
          position: 'sticky', top: 0, zIndex: 20,
          background: 'var(--color-bg-primary)',
          borderBottom: '1px solid var(--color-border)',
          padding: '1rem',
        }}
      >
        <h1 className="section-header" style={{ marginBottom: '0.75rem' }}>🔍 Explore</h1>
        <SearchBar
          value={searchQuery}
          onChange={(val) => setSearchQuery(val)}
          placeholder="Search English or Arabic words..."
        />
      </div>

      <div className="page-container" style={{ paddingTop: '1rem' }}>
        {/* Word of the Day (empty vault, no search) */}
        {showWordOfDay && !isSearching && (
          <div>
            <p style={{ color: 'var(--color-text-muted)', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.07em', fontWeight: 600, marginBottom: '1rem' }}>
              Featured Words
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {MOCK_WORDS_OF_DAY.map((w) => (
                <WordOfDayCard key={w.id} word={w} />
              ))}
            </div>
          </div>
        )}

        {/* Search loading skeleton */}
        {isSearching && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {[1, 2, 3, 4].map((i) => <SkeletonCard key={i} lines={2} />)}
          </div>
        )}

        {/* Search results */}
        {!isSearching && showResults && (
          <div>
            {searchQuery && (
              <p style={{ color: 'var(--color-text-muted)', fontSize: '0.8rem', marginBottom: '0.75rem' }}>
                {results.length === 0 ? `No results for "${searchQuery}"` : `${results.length} result${results.length !== 1 ? 's' : ''} for "${searchQuery}"`}
              </p>
            )}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {results.map((item) => (
                <button
                  key={item.id}
                  id={`explore-result-${item.id}`}
                  className="glass-card"
                  onClick={() => openDetailModal(item.id)}
                  style={{
                    borderRadius: 'var(--radius-lg)', padding: '1rem 1.25rem',
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    background: 'transparent', border: '1px solid var(--color-border)',
                    cursor: 'pointer', textAlign: 'left', gap: '0.75rem',
                    transition: 'all var(--transition-fast)',
                    width: '100%',
                  }}
                  onMouseEnter={(e) => {
                    (e.currentTarget as HTMLButtonElement).style.borderColor = 'var(--color-accent-primary)';
                    (e.currentTarget as HTMLButtonElement).style.background = 'var(--color-accent-soft)';
                  }}
                  onMouseLeave={(e) => {
                    (e.currentTarget as HTMLButtonElement).style.borderColor = 'var(--color-border)';
                    (e.currentTarget as HTMLButtonElement).style.background = 'transparent';
                  }}
                >
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                      <span style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--color-text-primary)' }}>
                        {item.word}
                      </span>
                      {item.partOfSpeech && (
                        <span className="tag-pill">{item.partOfSpeech}</span>
                      )}
                      {item.isSaved && (
                        <span style={{ fontSize: '0.65rem', color: 'var(--color-success)', fontWeight: 600 }}>✓ Saved</span>
                      )}
                    </div>
                    <p dir="rtl" style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)', textAlign: 'right' }}>
                      {item.nativeTranslation}
                    </p>
                    {item.phonetic && (
                      <p style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', fontStyle: 'italic', marginTop: '0.2rem' }}>
                        {item.phonetic}
                      </p>
                    )}
                  </div>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--color-text-muted)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                    <polyline points="9 18 15 12 9 6"/>
                  </svg>
                </button>
              ))}
            </div>

            {/* Infinite scroll / Load more */}
            {hasMore && (
              <div style={{ textAlign: 'center', marginTop: '1.5rem' }}>
                {isLoadingMore ? (
                  <SkeletonCard lines={2} />
                ) : (
                  <button
                    id="explore-load-more-btn"
                    className="btn-ghost"
                    onClick={() => performSearch(searchQuery, page + 1, true)}
                    style={{ width: '100%' }}
                  >
                    Load more
                  </button>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* DetailBlock modal */}
      {detailModal.isOpen && detailModal.vocabularyId && (
        <DetailBlock
          vocabularyId={detailModal.vocabularyId}
          onClose={closeDetailModal}
        />
      )}
    </div>
  );
}
