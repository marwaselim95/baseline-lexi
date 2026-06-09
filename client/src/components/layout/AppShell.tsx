import React from 'react';
import { Outlet } from 'react-router-dom';
import BottomNav from './BottomNav';

export default function AppShell() {
  return (
    <div
      style={{
        minHeight: '100dvh',
        background: 'var(--gradient-bg)',
        position: 'relative',
      }}
    >
      {/* Main content area */}
      <main
        style={{
          flex: 1,
          overflowY: 'auto',
          paddingBottom: 'var(--nav-height)',
        }}
      >
        <Outlet />
      </main>

      {/* Sticky bottom navigation */}
      <BottomNav />
    </div>
  );
}
