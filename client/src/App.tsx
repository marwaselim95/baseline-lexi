import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import AppShell from './components/layout/AppShell';
import MasteryPage from './pages/MasteryPage';
import VaultPage from './pages/VaultPage';
import ExplorePage from './pages/ExplorePage';
import StreamPage from './pages/StreamPage';
import PronunciationPage from './pages/PronunciationPage';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppShell />}>
          <Route index element={<Navigate to="/mastery" replace />} />
          <Route path="/mastery"            element={<MasteryPage />} />
          <Route path="/vault"              element={<VaultPage />} />
          <Route path="/explore"            element={<ExplorePage />} />
          <Route path="/stream"             element={<StreamPage />} />
          {/* Deep-link support: /pronunciation and /pronunciation/:symbol */}
          <Route path="/pronunciation"      element={<PronunciationPage />} />
          <Route path="/pronunciation/:symbol" element={<PronunciationPage />} />
          {/* Fallback */}
          <Route path="*" element={<Navigate to="/mastery" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
