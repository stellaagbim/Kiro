import { useQuery } from '@tanstack/react-query';
import { Navigate } from 'react-router-dom';
import { watchlistService } from '../services/watchlistService';
import { recommendationService } from '../services/recommendationService';
import { useAuthStore } from '../store/useAuthStore';
import { StatsOverview } from '../components/dashboard/StatsOverview';
import { StatusChart } from '../components/dashboard/StatusChart';
import { TasteRadar } from '../components/dashboard/TasteRadar';
import type { UserStats, TasteProfile } from '../types';

export function DashboardPage() {
  const { isAuthenticated, user } = useAuthStore();

  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['watchlist', 'stats'],
    queryFn: () => watchlistService.getStats(),
    enabled: isAuthenticated,
  });

  const { data: taste } = useQuery({
    queryKey: ['recommendations', 'taste-profile'],
    queryFn: () => recommendationService.getTasteProfile(),
    enabled: isAuthenticated,
  });

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  const defaultStats: UserStats = {
    total_anime: 0,
    total_episodes: 0,
    status_breakdown: {},
    average_rating: 0,
    completion_rate: 0,
  };

  const defaultTaste: TasteProfile = {
    genres: {},
    studios: {},
    total_episodes: 0,
    total_anime: 0,
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-display font-bold mb-1">
          {user?.display_name || user?.username}'s Dashboard
        </h1>
        <p className="text-sm text-kiro-muted">Your anime journey at a glance.</p>
      </div>

      {statsLoading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="skeleton h-28 rounded-xl" />
          ))}
        </div>
      ) : (
        <StatsOverview stats={stats || defaultStats} />
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <StatusChart breakdown={stats?.status_breakdown || {}} />
        <TasteRadar profile={taste || defaultTaste} />
      </div>
    </div>
  );
}
