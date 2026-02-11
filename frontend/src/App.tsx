import { lazy, Suspense, useState, useCallback } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { LoadingScreen } from './components/common/LoadingScreen';
import { SplashScreen } from './components/common/SplashScreen';
import { Layout } from './components/layout/Layout';

// Ensure theme is applied on module load
import './store/useThemeStore';

const HomePage = lazy(() => import('./pages/HomePage').then(m => ({ default: m.HomePage })));
const AnimeDetailPage = lazy(() => import('./pages/AnimeDetailPage').then(m => ({ default: m.AnimeDetailPage })));
const SearchPage = lazy(() => import('./pages/SearchPage').then(m => ({ default: m.SearchPage })));
const ExplorePage = lazy(() => import('./pages/ExplorePage').then(m => ({ default: m.ExplorePage })));
const SeasonalPage = lazy(() => import('./pages/SeasonalPage').then(m => ({ default: m.SeasonalPage })));
const WatchlistPage = lazy(() => import('./pages/WatchlistPage').then(m => ({ default: m.WatchlistPage })));
const DashboardPage = lazy(() => import('./pages/DashboardPage').then(m => ({ default: m.DashboardPage })));
const LoginPage = lazy(() => import('./pages/LoginPage').then(m => ({ default: m.LoginPage })));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage').then(m => ({ default: m.NotFoundPage })));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 2,
      staleTime: 3 * 60 * 1000,
      gcTime: 10 * 60 * 1000,
    },
  },
});

// Only show splash once per browser session
const hasSeenSplash = sessionStorage.getItem('kiro_splash_seen') === '1';

export default function App() {
  const [showSplash, setShowSplash] = useState(!hasSeenSplash);

  const onSplashFinished = useCallback(() => {
    sessionStorage.setItem('kiro_splash_seen', '1');
    setShowSplash(false);
  }, []);

  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        {showSplash && <SplashScreen onFinished={onSplashFinished} />}
        <BrowserRouter>
          <Suspense fallback={<LoadingScreen />}>
            <Routes>
              <Route path="/" element={<Layout />}>
                <Route index element={<HomePage />} />
                <Route path="anime/:id" element={<AnimeDetailPage />} />
                <Route path="search" element={<SearchPage />} />
                <Route path="explore" element={<ExplorePage />} />
                <Route path="seasonal" element={<SeasonalPage />} />
                <Route path="watchlist" element={<WatchlistPage />} />
                <Route path="dashboard" element={<DashboardPage />} />
                <Route path="login" element={<LoginPage />} />
                <Route path="*" element={<NotFoundPage />} />
              </Route>
            </Routes>
          </Suspense>
        </BrowserRouter>
        <Toaster
          position="bottom-right"
          toastOptions={{
            duration: 3000,
            style: {
              background: 'rgb(var(--kiro-card))',
              color: 'rgb(var(--kiro-text))',
              border: '1px solid rgb(var(--kiro-border))',
              borderRadius: '12px',
              fontSize: '13px',
              padding: '12px 16px',
            },
            success: {
              iconTheme: { primary: 'rgb(var(--kiro-cyan))', secondary: 'rgb(var(--kiro-card))' },
            },
            error: {
              iconTheme: { primary: 'rgb(var(--kiro-pink))', secondary: 'rgb(var(--kiro-card))' },
            },
          }}
        />
      </QueryClientProvider>
    </ErrorBoundary>
  );
}
