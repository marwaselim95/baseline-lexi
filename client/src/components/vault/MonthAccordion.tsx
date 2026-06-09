import React, { useState } from 'react';
import type { VaultGroup } from '../../types';
import VocabListItem from './VocabListItem';

interface Props {
  group: VaultGroup;
}

const ChevronIcon = ({ open }: { open: boolean }) => (
  <svg
    width="18" height="18" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
    style={{ transition: 'transform 0.25s ease', transform: open ? 'rotate(180deg)' : 'rotate(0deg)' }}
  >
    <polyline points="6 9 12 15 18 9"/>
  </svg>
);

export default function MonthAccordion({ group }: Props) {
  const [open, setOpen] = useState(false);

  return (
    <div
      className="glass-card"
      style={{ borderRadius: 'var(--radius-lg)', overflow: 'hidden', marginBottom: '0.75rem' }}
    >
      {/* Accordion header */}
      <button
        id={`vault-accordion-${group.sortKey}`}
        onClick={() => setOpen((o) => !o)}
        style={{
          width: '100%', display: 'flex', alignItems: 'center',
          justifyContent: 'space-between', padding: '1rem 1.25rem',
          background: 'transparent', border: 'none', cursor: 'pointer',
          color: 'var(--color-text-primary)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1rem' }}>
            {group.monthYear}
          </h3>
          <span
            style={{
              fontSize: '0.7rem', fontWeight: 700, padding: '0.15rem 0.55rem',
              borderRadius: 'var(--radius-full)',
              background: 'var(--color-accent-soft)', color: 'var(--color-accent-primary)',
              border: '1px solid rgba(108,99,255,0.2)',
            }}
          >
            {group.items.length}
          </span>
        </div>
        <span style={{ color: 'var(--color-text-muted)' }}>
          <ChevronIcon open={open} />
        </span>
      </button>

      {/* Expandable content */}
      {open && (
        <div style={{ borderTop: '1px solid var(--color-border)' }}>
          {group.items.map((item, idx) => (
            <VocabListItem
              key={item.vocabularyId}
              item={item}
              isLast={idx === group.items.length - 1}
            />
          ))}
        </div>
      )}
    </div>
  );
}
