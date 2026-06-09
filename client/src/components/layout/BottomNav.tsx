import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAppStore } from '../../store/useAppStore';
import type { NavTab } from '../../types';

interface NavItem {
  tab: NavTab;
  path: string;
  label: string;
  icon: React.ReactNode;
}

const BrainIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9.5 2A2.5 2.5 0 0 1 12 4.5v15a2.5 2.5 0 0 1-4.96-.44 2.5 2.5 0 0 1-2.96-3.08 3 3 0 0 1-.34-5.58 2.5 2.5 0 0 1 1.32-4.24 2.5 2.5 0 0 1 1.98-3A2.5 2.5 0 0 1 9.5 2Z"/>
    <path d="M14.5 2A2.5 2.5 0 0 0 12 4.5v15a2.5 2.5 0 0 0 4.96-.44 2.5 2.5 0 0 0 2.96-3.08 3 3 0 0 0 .34-5.58 2.5 2.5 0 0 0-1.32-4.24 2.5 2.5 0 0 0-1.98-3A2.5 2.5 0 0 0 14.5 2Z"/>
  </svg>
);

const VaultIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
    <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
    <circle cx="12" cy="16" r="1" fill="currentColor"/>
  </svg>
);

const ExploreIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8"/>
    <path d="m21 21-4.35-4.35"/>
  </svg>
);

const StreamIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="m22 8-6 4 6 4V8Z"/>
    <rect x="2" y="6" width="14" height="12" rx="2" ry="2"/>
  </svg>
);

const MicIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 2a3 3 0 0 1 3 3v7a3 3 0 0 1-6 0V5a3 3 0 0 1 3-3Z"/>
    <path d="M19 10v2a7 7 0 0 1-14 0v-2"/>
    <line x1="12" x2="12" y1="19" y2="22"/>
  </svg>
);

const NAV_ITEMS: NavItem[] = [
  { tab: 'mastery',       path: '/mastery',       label: 'Mastery',  icon: <BrainIcon /> },
  { tab: 'vault',         path: '/vault',          label: 'Vault',    icon: <VaultIcon /> },
  { tab: 'explore',       path: '/explore',        label: 'Explore',  icon: <ExploreIcon /> },
  { tab: 'stream',        path: '/stream',         label: 'Stream',   icon: <StreamIcon /> },
  { tab: 'pronunciation', path: '/pronunciation',  label: 'Pronounce',icon: <MicIcon /> },
];

export default function BottomNav() {
  const navigate = useNavigate();
  const location = useLocation();
  const { activeTab, setActiveTab } = useAppStore();

  const handleNav = (item: NavItem) => {
    setActiveTab(item.tab);
    navigate(item.path);
  };

  const activePath = location.pathname;

  return (
    <nav
      style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        height: 'var(--nav-height)',
        background: 'rgba(10, 11, 20, 0.92)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        borderTop: '1px solid var(--color-border)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-around',
        padding: '0 0.5rem',
        zIndex: 40,
      }}
    >
      {NAV_ITEMS.map((item) => {
        const isActive = activePath.startsWith(item.path);
        return (
          <button
            key={item.tab}
            id={`nav-${item.tab}`}
            onClick={() => handleNav(item)}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '3px',
              padding: '0.5rem 0.75rem',
              background: 'transparent',
              border: 'none',
              cursor: 'pointer',
              borderRadius: 'var(--radius-md)',
              transition: 'all var(--transition-fast)',
              color: isActive ? 'var(--color-accent-primary)' : 'var(--color-text-muted)',
              position: 'relative',
            }}
          >
            {/* Active indicator glow */}
            {isActive && (
              <span
                style={{
                  position: 'absolute',
                  top: 0,
                  left: '50%',
                  transform: 'translateX(-50%)',
                  width: '32px',
                  height: '2px',
                  background: 'var(--gradient-accent)',
                  borderRadius: '0 0 var(--radius-sm) var(--radius-sm)',
                  boxShadow: '0 0 8px var(--color-accent-glow)',
                }}
              />
            )}
            <span style={{ transition: 'transform var(--transition-fast)', transform: isActive ? 'scale(1.1)' : 'scale(1)' }}>
              {item.icon}
            </span>
            <span
              style={{
                fontSize: '0.65rem',
                fontWeight: isActive ? 700 : 500,
                letterSpacing: '0.02em',
                transition: 'all var(--transition-fast)',
              }}
            >
              {item.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
}
