import { useState, useMemo } from 'react';
import { useSeasonalAnime } from '../hooks/useAnime';
import { AnimeGrid } from '../components/anime/AnimeGrid';

const SEASONS = ['WINTER', 'SPRING', 'SUMMER', 'FALL'];

export function SeasonalPage() {
  const currentYear = new Date().getFullYear();
  const currentMonth = new Date().getMonth();
  const currentSeasonIndex = currentMonth <= 2 ? 0 : currentMonth <= 5 ? 1 : currentMonth <= 8 ? 2 : 3;

  const [year, setYear] = useState(currentYear);
  const [season, setSeason] = useState(SEASONS[currentSeasonIndex]);

  const { data, isLoading } = useSeasonalAnime(year, season);

  const years = useMemo(
    () => Array.from({ length: 15 }, (_, i) => currentYear + 1 - i),
    [currentYear]
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold mb-2">Seasonal Anime</h1>
        <p className="text-sm text-kiro-muted">Track what is airing each season.</p>
      </div>

      {/* Season/Year picker */}
      <div className="flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-1 bg-kiro-card/50 rounded-xl p-1">
          {SEASONS.map((s) => (
            <button
              key={s}
              onClick={() => setSeason(s)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                season === s
                  ? 'bg-kiro-accent text-white'
                  : 'text-kiro-muted hover:text-white'
              }`}
            >
              {s.charAt(0) + s.slice(1).toLowerCase()}
            </button>
          ))}
        </div>

        <select
          value={year}
          onChange={(e) => setYear(parseInt(e.target.value))}
          className="bg-kiro-card border border-kiro-border rounded-lg px-3 py-2 text-sm outline-none focus:border-kiro-accent"
        >
          {years.map((y) => (
            <option key={y} value={y}>{y}</option>
          ))}
        </select>
      </div>

      <AnimeGrid anime={data?.data || []} isLoading={isLoading} />
    </div>
  );
}
