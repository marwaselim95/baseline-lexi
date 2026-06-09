import React, { useEffect, useRef, useState } from 'react';
import { useAppStore } from '../../store/useAppStore';

interface Props {
  selectedWord: string | null;
  onDismiss: () => void;
}

export default function SelectionTooltip({ selectedWord, onDismiss }: Props) {
  const { openDetailModal } = useAppStore();
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const tooltipRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!selectedWord) return;

    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) return;

    const range = selection.getRangeAt(0);
    const rect = range.getBoundingClientRect();

    setPosition({
      x: rect.left + rect.width / 2,
      y: rect.top - 12 + window.scrollY,
    });
  }, [selectedWord]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (tooltipRef.current && !tooltipRef.current.contains(e.target as Node)) {
        onDismiss();
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [onDismiss]);

  if (!selectedWord) return null;

  return (
    <div
      ref={tooltipRef}
      id="stream-selection-tooltip"
      style={{
        position: 'absolute',
        left: `${position.x}px`,
        top: `${position.y}px`,
        transform: 'translate(-50%, -100%)',
        background: 'var(--color-bg-card)',
        border: '1px solid var(--color-accent-primary)',
        borderRadius: 'var(--radius-md)',
        padding: '0.5rem 0.75rem',
        boxShadow: '0 8px 24px rgba(0,0,0,0.4), 0 0 0 1px var(--color-accent-soft)',
        display: 'flex', alignItems: 'center', gap: '0.5rem',
        zIndex: 30, animation: 'fadeIn 0.15s ease forwards',
        whiteSpace: 'nowrap',
      }}
    >
      <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--color-text-primary)', maxWidth: '120px', overflow: 'hidden', textOverflow: 'ellipsis' }}>
        "{selectedWord}"
      </span>
      <button
        id="tooltip-view-save-btn"
        onClick={() => {
          openDetailModal(selectedWord);
          onDismiss();
        }}
        style={{
          background: 'var(--gradient-accent)',
          border: 'none', borderRadius: 'var(--radius-sm)',
          color: '#fff', fontSize: '0.75rem', fontWeight: 700,
          padding: '0.3rem 0.65rem', cursor: 'pointer',
          transition: 'opacity var(--transition-fast)',
        }}
      >
        View & Save
      </button>
      {/* Tooltip arrow */}
      <div style={{
        position: 'absolute', bottom: '-6px', left: '50%',
        transform: 'translateX(-50%)',
        width: '10px', height: '6px',
        background: 'var(--color-bg-card)',
        clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
        borderBottom: '1px solid var(--color-accent-primary)',
      }} />
    </div>
  );
}
