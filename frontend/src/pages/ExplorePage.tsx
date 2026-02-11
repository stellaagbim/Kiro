import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useTrending, useTopAnime } from '../hooks/useAnime';
import { AnimeGrid } from '../components/anime/AnimeGrid';

const GENRE_HUBS = [
  { name: 'Action', color: 'from-red-500/20 to-orange-500/20', border: 'border-red-500/30' },
  { name: 'Romance', color: 'from-pink-500/20 to-rose-500/20', border: 'border-pink-500/30' },
  { name: 'Fantasy', color: 'from-purple-500/20 to-indigo-500/20', border: 'border-purple-500/30' },
  { name: 'Sci-Fi', color: 'from-cyan-500/20 to-blue-500/20', border: 'border-cyan-500/30' },
  { name: 'Comedy', color: 'from-yellow-500/20 to-amber-500/20', border: 'border-yellow-500/30' },
  { name: 'Horror', color: 'from-gray-500/20 to-slate-500/20', border: 'border-gray-500/30' },
  { name: 'Drama', color: 'from-emerald-500/20 to-teal-500/20', border: 'border-emerald-500/30' },
  { name: 'Mecha', color: 'from-blue-500/20 to-violet-500/20', border: 'border-blue-500/30' },
  { name: 'Sports', color: 'from-green-500/20 to-lime-500/20', border: 'border-green-500/30' },
  { name: 'Mystery', color: 'from-violet-500/20 to-purple-500/20', border: 'border-violet-500/30' },
  { name: 'Supernatural', color: 'from-indigo-500/20 to-blue-500/20', border: 'border-indigo-500/30' },
  { name: 'Slice of Life', color: 'from-teal-500/20 to-green-500/20', border: 'border-teal-500/30' },
];

const TABS = [
  { key: 'trending', label: 'Trending' },
  { key: 'top', label: 'Top Rated' },
  { key: 'popular', label: 'Most Popular' },
  { key: 'upcoming', label: 'Upcoming' },
];

export function ExplorePage() {
  const [tab, setTab] = useState('trending');
  const { data: trending, isLoading: trendingLoading } = useTrending();
  const { data: top, isLoading: topLoading } = useTopAnime(1, '');
  const { data: popular, isLoading: popularLoading } = useTopAnime(1, 'bypopularity');
  const { data: upcoming, isLoading: upcomingLoading } = useTopAnime(1, 'upcoming');

  const tabData: Record<string, { data: any[]; loading: boolean }> = {
    trending: { data: trending?.data || [], loading: trendingLoading },
    top: { data: top?.data || [], loading: topLoading },
    popular: { data: popular?.data || [], loading: popularLoading },
    upcoming: { data: upcoming?.data || [], loading: upcomingLoading },
  };

  const current = tabData[tab];

  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-2xl font-display font-bold mb-2">Explore</h1>
        <p className="text-sm text-kiro-muted">Browse anime by genre, popularity, or whatever catches your eye.</p>
      </div>

      {/* Genre hubs */}
      <section>
        <h2 className="text-lg font-display font-semibold mb-4">Genre Hubs</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
          {GENRE_HUBS.map((genre, i) => (
            <motion.div
              key={genre.name}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.03 }}
            >
              <Link
                to={`/search?genres=${genre.name}`}
                className={`block p-4 rounded-xl bg-gradient-to-br ${genre.color} border ${genre.border} text-center hover:scale-105 transition-transform`}
              >
                <span className="text-sm font-medium">{genre.name}</span>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Tab navigation */}
      <section>
        <div className="flex items-center gap-1 mb-6 bg-kiro-card/50 rounded-xl p-1 w-fit">
          {TABS.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                tab === t.key
                  ? 'bg-kiro-accent text-white'
                  : 'text-kiro-muted hover:text-white'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <AnimeGrid anime={current.data} isLoading={current.loading} />
      </section>
    </div>
  );
}
