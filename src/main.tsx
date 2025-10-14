import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthPage } from './pages/AuthPage';
import { TalentDashboard } from './pages/TalentDashboard';
import { BrandDashboard } from './pages/BrandDashboard';
import { Protected } from './pages/Protected';
import { TalentOnboarding } from './pages/TalentOnboarding';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<App />} />
        <Route path="/auth" element={<AuthPage />} />
        <Route
          path="/talent"
          element={
            <Protected>
              <TalentDashboard />
            </Protected>
          }
        />
        <Route
          path="/talent/join"
          element={
            <Protected>
              <TalentOnboarding />
            </Protected>
          }
        />
        <Route
          path="/brands"
          element={
            <Protected>
              <BrandDashboard />
            </Protected>
          }
        />
      </Routes>
    </BrowserRouter>
  </StrictMode>
);
