import React from 'react';

interface Props {
  lines?: number;
  className?: string;
}

export default function SkeletonCard({ lines = 3, className = '' }: Props) {
  return (
    <div
      className={`glass-card ${className}`}
      style={{ padding: '1.25rem', borderRadius: 'var(--radius-lg)' }}
    >
      <div className="skeleton" style={{ height: '1.5rem', width: '55%', marginBottom: '0.75rem' }} />
      <div className="skeleton" style={{ height: '1rem', width: '35%', marginBottom: '1.25rem' }} />
      {Array.from({ length: lines }).map((_, i) => (
        <div
          key={i}
          className="skeleton"
          style={{
            height: '0.85rem',
            width: `${75 + Math.random() * 20}%`,
            marginBottom: '0.5rem',
          }}
        />
      ))}
    </div>
  );
}
