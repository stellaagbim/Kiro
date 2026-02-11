import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, X } from 'lucide-react';
import { useDebounce } from '../../hooks/useDebounce';
import { useAnimeSearch } from '../../hooks/useAnime';

export function SearchBar() {
  const [query, setQuery] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const debouncedQuery = useDebounce(query, 400);
  const navigate = useNavigate();

  const { data: results, isLoading } = useAnimeSearch({
    q: debouncedQuery,
    page: 1,
  });

  const handleSelect = useCallback(
    (id: number) => {
      setQuery('');
      setIsFocused(false);
      navigate(`/anime/${id}`);
    },
    [navigate]
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      navigate(`/search?q=${encodeURIComponent(query.trim())}`);
      setQuery('');
      setIsFocused(false);
    }
  };

  return (
    <div className="relative w-full max-w-md">
      <form onSubmit={handleSubmit}>
        <div
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border transition-all duration-300 ${
            isFocused
              ? 'border-kiro-accent bg-kiro-surface shadow-lg shadow-kiro-accent/10'
              : 'border-kiro-border bg-kiro-card/50'
          }`}
        >
          <Search size={18} className="text-kiro-muted flex-shrink-0" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setTimeout(() => setIsFocused(false), 200)}
            placeholder="Search anime..."
            className="flex-1 bg-transparent text-sm outline-none placeholder:text-kiro-muted"
          />
          {query && (
            <button type="button" onClick={() => setQuery('')} className="text-kiro-muted hover:text-white">
              <X size={16} />
            </button>
          )}
        </div>
      </form>

      <AnimatePresence>
        {isFocused && debouncedQuery && results?.data && results.data.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="absolute top-full mt-2 w-full bg-kiro-surface border border-kiro-border rounded-xl overflow-hidden shadow-2xl z-50"
          >
            {results.data.slice(0, 6).map((anime) => {
              const id = anime.anilist_id || anime.mal_id || 0;
              return (
                <button
                  key={id}
                  onClick={() => handleSelect(id)}
                  className="flex items-center gap-3 w-full p-3 hover:bg-kiro-card/80 transition-colors text-left"
                >
                  {anime.cover_image && (
                    <img
                      src={anime.cover_image}
                      alt=""
                      className="w-10 h-14 object-cover rounded-md flex-shrink-0"
                      loading="lazy"
                    />
                  )}
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">{anime.title}</p>
                    <p className="text-xs text-kiro-muted">
                      {anime.media_type} {anime.episodes ? `- ${anime.episodes} eps` : ''}{' '}
                      {anime.season_year || ''}
                    </p>
                  </div>
                  {anime.score && (
                    <span className="ml-auto text-xs font-semibold text-kiro-cyan flex-shrink-0">
                      {anime.score.toFixed(1)}
                    </span>
                  )}
                </button>
              );
            })}
            <button
              onClick={() => {
                navigate(`/search?q=${encodeURIComponent(debouncedQuery)}`);
                setQuery('');
                setIsFocused(false);
              }}
              className="w-full p-3 text-sm text-kiro-accent hover:bg-kiro-card/50 transition-colors border-t border-kiro-border"
            >
              View all results
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {isFocused && isLoading && debouncedQuery && (
        <div className="absolute top-full mt-2 w-full bg-kiro-surface border border-kiro-border rounded-xl p-4 text-center text-sm text-kiro-muted z-50">
          Searching...
        </div>
      )}
    </div>
  );
}
