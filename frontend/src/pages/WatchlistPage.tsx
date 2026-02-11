import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { Trash2, Edit3, Star, BookOpen } from 'lucide-react';
import { watchlistService, type StoredEntry } from '../services/watchlistService';
import { useAuthStore } from '../store/useAuthStore';
import { Link, Navigate } from 'react-router-dom';
import toast from 'react-hot-toast';

const STATUS_TABS = [
  { key: '', label: 'All' },
  { key: 'watching', label: 'Watching' },
  { key: 'plan_to_watch', label: 'Plan to Watch' },
  { key: 'completed', label: 'Completed' },
  { key: 'on_hold', label: 'On Hold' },
  { key: 'dropped', label: 'Dropped' },
];

const STATUS_COLORS: Record<string, string> = {
  watching: 'bg-kiro-accent/20 text-kiro-accent-light',
  completed: 'bg-kiro-cyan/20 text-kiro-cyan',
  plan_to_watch: 'bg-kiro-accent-light/20 text-kiro-accent-light',
  dropped: 'bg-kiro-pink/20 text-kiro-pink',
  on_hold: 'bg-kiro-gold/20 text-kiro-gold',
};

export function WatchlistPage() {
  const { isAuthenticated } = useAuthStore();
  const [activeTab, setActiveTab] = useState('');
  const [editingId, setEditingId] = useState<number | null>(null);
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['watchlist', activeTab],
    queryFn: () => watchlistService.getAll(activeTab || undefined),
    enabled: isAuthenticated,
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, updates }: { id: number; updates: any }) =>
      watchlistService.update(id, updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['watchlist'] });
      setEditingId(null);
      toast.success('Updated');
    },
  });

  const removeMutation = useMutation({
    mutationFn: (id: number) => watchlistService.remove(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['watchlist'] });
      toast.success('Removed');
    },
  });

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  const entries: StoredEntry[] = data?.data || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold mb-2">My Watchlist</h1>
        <p className="text-sm text-kiro-muted">
          {data?.total || 0} anime tracked
        </p>
      </div>

      <div className="flex flex-wrap gap-1 bg-kiro-card/50 rounded-xl p-1 w-fit">
        {STATUS_TABS.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              activeTab === tab.key
                ? 'bg-kiro-accent text-white'
                : 'text-kiro-muted hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="skeleton h-20 rounded-xl" />
          ))}
        </div>
      ) : entries.length === 0 ? (
        <div className="text-center py-20">
          <BookOpen size={40} className="mx-auto text-kiro-muted/40 mb-4" />
          <p className="text-kiro-muted text-lg">Nothing here yet</p>
          <p className="text-kiro-muted/60 text-sm mt-1 mb-4">
            Browse anime and add them to your list
          </p>
          <Link
            to="/explore"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-kiro-accent hover:bg-kiro-accent/80 rounded-lg text-sm font-medium transition-colors"
          >
            Start exploring
          </Link>
        </div>
      ) : (
        <div className="space-y-2">
          <AnimatePresence>
            {entries.map((entry, i) => (
              <motion.div
                key={entry.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -50 }}
                transition={{ delay: i * 0.03 }}
                className="flex items-center gap-4 p-3 bg-kiro-card/50 border border-kiro-border/30 rounded-xl hover:border-kiro-accent/30 transition-colors group"
              >
                {/* Cover thumbnail */}
                <Link to={`/anime/${entry.anime_id}`} className="flex-shrink-0">
                  {entry.anime_cover ? (
                    <img
                      src={entry.anime_cover}
                      alt=""
                      className="w-12 h-16 object-cover rounded-lg"
                      loading="lazy"
                    />
                  ) : (
                    <div className="w-12 h-16 bg-kiro-card rounded-lg flex items-center justify-center text-kiro-muted text-xs">
                      ?
                    </div>
                  )}
                </Link>

                {/* Info */}
                <Link to={`/anime/${entry.anime_id}`} className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate group-hover:text-kiro-accent-light transition-colors">
                    {entry.anime_title || `Anime #${entry.anime_id}`}
                  </p>
                  <div className="flex items-center gap-3 mt-1.5 flex-wrap">
                    <span
                      className={`px-2 py-0.5 text-[10px] rounded-full font-medium capitalize ${
                        STATUS_COLORS[entry.status] || 'bg-kiro-card text-kiro-muted'
                      }`}
                    >
                      {entry.status.replace(/_/g, ' ')}
                    </span>
                    <span className="text-xs text-kiro-muted">
                      Ep {entry.episodes_watched}{entry.anime_episodes ? `/${entry.anime_episodes}` : ''}
                    </span>
                    {entry.anime_studio && (
                      <span className="text-xs text-kiro-muted hidden sm:inline">
                        {entry.anime_studio}
                      </span>
                    )}
                    {entry.personal_rating && (
                      <span className="flex items-center gap-0.5 text-xs text-kiro-gold">
                        <Star size={10} fill="currentColor" />
                        {entry.personal_rating}
                      </span>
                    )}
                  </div>
                </Link>

                {/* Actions */}
                <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
                  {editingId === entry.id ? (
                    <div className="flex items-center gap-2">
                      <select
                        defaultValue={entry.status}
                        onChange={(e) =>
                          updateMutation.mutate({
                            id: entry.id,
                            updates: { status: e.target.value },
                          })
                        }
                        className="bg-kiro-surface border border-kiro-border rounded-lg px-2 py-1 text-xs outline-none"
                      >
                        {STATUS_TABS.filter((t) => t.key).map((t) => (
                          <option key={t.key} value={t.key}>
                            {t.label}
                          </option>
                        ))}
                      </select>
                      <button
                        onClick={() => setEditingId(null)}
                        className="text-xs text-kiro-muted hover:text-white"
                      >
                        Done
                      </button>
                    </div>
                  ) : (
                    <>
                      <button
                        onClick={() => setEditingId(entry.id)}
                        className="p-1.5 rounded-lg hover:bg-kiro-accent/20 text-kiro-muted hover:text-kiro-accent-light transition-colors"
                        title="Change status"
                      >
                        <Edit3 size={14} />
                      </button>
                      <button
                        onClick={() => removeMutation.mutate(entry.id)}
                        className="p-1.5 rounded-lg hover:bg-kiro-pink/20 text-kiro-muted hover:text-kiro-pink transition-colors"
                        title="Remove"
                      >
                        <Trash2 size={14} />
                      </button>
                    </>
                  )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
