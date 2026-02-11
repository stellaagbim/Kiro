import { useState, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, Filter, X } from 'lucide-react';
import { useAnimeSearch } from '../hooks/useAnime';
import { useDebounce } from '../hooks/useDebounce';
import { AnimeGrid } from '../components/anime/AnimeGrid';

const GENRES = [
  'Action', 'Adventure', 'Comedy', 'Drama', 'Fantasy',
  'Horror', 'Mecha', 'Music', 'Mystery', 'Psychological',
  'Romance', 'Sci-Fi', 'Slice of Life', 'Sports', 'Supernatural', 'Thriller',
];

const SEASONS = ['WINTER', 'SPRING', 'SUMMER', 'FALL'];
const STATUSES = ['FINISHED', 'RELEASING', 'NOT_YET_RELEASED'];
const SORT_OPTIONS = [
  { value: 'TRENDING_DESC', label: 'Trending' },
  { value: 'POPULARITY_DESC', label: 'Most Popular' },
  { value: 'SCORE_DESC', label: 'Highest Rated' },
  { value: 'START_DATE_DESC', label: 'Newest' },
];

export function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [showFilters, setShowFilters] = useState(false);

  const initialQuery = searchParams.get('q') || '';
  const [query, setQuery] = useState(initialQuery);
  const [selectedGenre, setSelectedGenre] = useState(searchParams.get('genres') || '');
  const [selectedSeason, setSelectedSeason] = useState('');
  const [selectedYear, setSelectedYear] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [selectedSort, setSelectedSort] = useState('TRENDING_DESC');
  const [page, setPage] = useState(1);

  const debouncedQuery = useDebounce(query, 400);

  const searchEnabled = !!(debouncedQuery || selectedGenre || selectedSeason);

  const { data, isLoading } = useAnimeSearch(
    searchEnabled
      ? {
          q: debouncedQuery || undefined,
          page,
          genres: selectedGenre || undefined,
          season: selectedSeason || undefined,
          year: selectedYear ? parseInt(selectedYear) : undefined,
          status: selectedStatus || undefined,
          sort: selectedSort,
        }
      : { q: '' }
  );

  const currentYear = new Date().getFullYear();
  const years = useMemo(
    () => Array.from({ length: 40 }, (_, i) => currentYear + 1 - i),
    [currentYear]
  );

  const clearFilters = () => {
    setSelectedGenre('');
    setSelectedSeason('');
    setSelectedYear('');
    setSelectedStatus('');
    setSelectedSort('TRENDING_DESC');
    setPage(1);
  };

  return (
    <div className="space-y-6">
      {/* Search header */}
      <div>
        <h1 className="text-2xl font-display font-bold mb-4">Search Anime</h1>
        <div className="flex items-center gap-3">
          <div className="flex-1 flex items-center gap-2 px-4 py-3 bg-kiro-card border border-kiro-border rounded-xl focus-within:border-kiro-accent transition-colors">
            <Search size={18} className="text-kiro-muted" />
            <input
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Type a title, genre, or studio..."
              className="flex-1 bg-transparent outline-none text-sm"
              autoFocus
            />
            {query && (
              <button onClick={() => setQuery('')} className="text-kiro-muted hover:text-white">
                <X size={16} />
              </button>
            )}
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`p-3 rounded-xl border transition-colors ${
              showFilters
                ? 'bg-kiro-accent/20 border-kiro-accent/50 text-kiro-accent-light'
                : 'bg-kiro-card border-kiro-border text-kiro-muted hover:text-white'
            }`}
          >
            <Filter size={18} />
          </button>
        </div>
      </div>

      {/* Filters */}
      {showFilters && (
        <div className="glass-panel rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold">Filters</h3>
            <button onClick={clearFilters} className="text-xs text-kiro-accent hover:text-kiro-accent-light">
              Clear all
            </button>
          </div>

          {/* Genre chips */}
          <div>
            <label className="text-xs text-kiro-muted block mb-2">Genre</label>
            <div className="flex flex-wrap gap-2">
              {GENRES.map((g) => (
                <button
                  key={g}
                  onClick={() => {
                    setSelectedGenre(selectedGenre === g ? '' : g);
                    setPage(1);
                  }}
                  className={`px-3 py-1 text-xs rounded-full border transition-colors ${
                    selectedGenre === g
                      ? 'bg-kiro-accent/30 border-kiro-accent text-kiro-accent-light'
                      : 'border-kiro-border text-kiro-muted hover:border-kiro-accent/50 hover:text-white'
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>

          {/* Dropdowns */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div>
              <label className="text-xs text-kiro-muted block mb-1">Season</label>
              <select
                value={selectedSeason}
                onChange={(e) => { setSelectedSeason(e.target.value); setPage(1); }}
                className="w-full bg-kiro-card border border-kiro-border rounded-lg px-3 py-2 text-xs outline-none focus:border-kiro-accent"
              >
                <option value="">Any</option>
                {SEASONS.map((s) => (
                  <option key={s} value={s}>{s.charAt(0) + s.slice(1).toLowerCase()}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs text-kiro-muted block mb-1">Year</label>
              <select
                value={selectedYear}
                onChange={(e) => { setSelectedYear(e.target.value); setPage(1); }}
                className="w-full bg-kiro-card border border-kiro-border rounded-lg px-3 py-2 text-xs outline-none focus:border-kiro-accent"
              >
                <option value="">Any</option>
                {years.map((y) => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs text-kiro-muted block mb-1">Status</label>
              <select
                value={selectedStatus}
                onChange={(e) => { setSelectedStatus(e.target.value); setPage(1); }}
                className="w-full bg-kiro-card border border-kiro-border rounded-lg px-3 py-2 text-xs outline-none focus:border-kiro-accent"
              >
                <option value="">Any</option>
                {STATUSES.map((s) => (
                  <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs text-kiro-muted block mb-1">Sort by</label>
              <select
                value={selectedSort}
                onChange={(e) => { setSelectedSort(e.target.value); setPage(1); }}
                className="w-full bg-kiro-card border border-kiro-border rounded-lg px-3 py-2 text-xs outline-none focus:border-kiro-accent"
              >
                {SORT_OPTIONS.map((s) => (
                  <option key={s.value} value={s.value}>{s.label}</option>
                ))}
              </select>
            </div>
          </div>
        </div>
      )}

      {/* Results */}
      <AnimeGrid anime={data?.data || []} isLoading={isLoading} />

      {/* Pagination */}
      {data?.pagination?.hasNextPage && (
        <div className="flex justify-center pt-4">
          <button
            onClick={() => setPage((p) => p + 1)}
            className="px-6 py-2.5 bg-kiro-card border border-kiro-border rounded-xl text-sm hover:border-kiro-accent/50 transition-colors"
          >
            Load More
          </button>
        </div>
      )}
    </div>
  );
}
