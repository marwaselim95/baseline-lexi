import React, { useEffect } from 'react';
import { useVaultStore } from '../store/useVaultStore';
import { useAppStore } from '../store/useAppStore';
import MonthAccordion from '../components/vault/MonthAccordion';
import SkeletonCard from '../components/shared/SkeletonCard';
import DetailBlock from '../components/shared/DetailBlock';

export default function VaultPage() {
  const { groups, isLoading, totalSaved, loadVault } = useVaultStore();
  const { detailModal, openDetailModal, closeDetailModal } = useAppStore();

  useEffect(() => {
    loadVault().catch(() => {});
  }, [loadVault]);

  return (
    <div className="page-container">
      {/* Page header */}
      <div style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h1 className="section-header">🔐 Vault</h1>
          <p style={{ color: 'var(--color-text-muted)', fontSize: '0.88rem' }}>
            Your personal word ledger
          </p>
        </div>
        {totalSaved > 0 && (
          <span
            style={{
              fontWeight: 700, fontSize: '0.8rem',
              background: 'var(--color-accent-soft)',
              color: 'var(--color-accent-primary)',
              padding: '0.3rem 0.8rem',
              borderRadius: 'var(--radius-full)',
              border: '1px solid rgba(108,99,255,0.2)',
            }}
          >
            {totalSaved} words
          </span>
        )}
      </div>

      {/* Loading */}
      {isLoading && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {[1, 2, 3].map((i) => <SkeletonCard key={i} lines={3} />)}
        </div>
      )}

      {/* Empty state */}
      {!isLoading && groups.length === 0 && (
        <div
          className="glass-card"
          style={{
            borderRadius: 'var(--radius-xl)', padding: '3rem 2rem',
            textAlign: 'center', animation: 'fadeIn 0.4s ease forwards',
          }}
        >
          <div style={{ fontSize: '3rem', marginBottom: '0.75rem' }}>📭</div>
          <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.2rem', marginBottom: '0.75rem' }}>
            Your Vault is empty.
          </h2>
          <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.88rem', lineHeight: 1.6 }}>
            Use the Add icon or the browser extension to start saving words!
          </p>
        </div>
      )}

      {/* Accordion groups */}
      {!isLoading && groups.length > 0 && (
        <div>
          {groups.map((group) => (
            <MonthAccordion key={group.sortKey} group={group} />
          ))}
        </div>
      )}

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
