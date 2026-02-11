import { useTrending, useTopAnime, useSeasonalAnime } from '../hooks/useAnime';
import { HeroBanner } from '../components/anime/HeroBanner';
import { AnimeRail } from '../components/anime/AnimeRail';

function getCurrentSeason(): { season: string; year: number } {
  const now = new Date();
  const month = now.getMonth();
  const year = now.getFullYear();
  if (month <= 2) return { season: 'WINTER', year };
  if (month <= 5) return { season: 'SPRING', year };
  if (month <= 8) return { season: 'SUMMER', year };
  return { season: 'FALL', year };
}

export function HomePage() {
  const { season, year } = getCurrentSeason();
  const { data: trending, isLoading: trendingLoading } = useTrending();
  const { data: topAiring } = useTopAnime(1, 'airing');
  const { data: seasonal } = useSeasonalAnime(year, season);
  const { data: upcoming } = useTopAnime(1, 'upcoming');
  const { data: popular } = useTopAnime(1, 'bypopularity');

  return (
    <div className="space-y-10">
      <HeroBanner anime={trending?.data || []} />

      <AnimeRail
        title="Trending Now"
        anime={trending?.data || []}
        isLoading={trendingLoading}
      />

      <AnimeRail
        title="Currently Airing"
        anime={topAiring?.data || []}
      />

      <AnimeRail
        title={`${season.charAt(0)}${season.slice(1).toLowerCase()} ${year}`}
        anime={seasonal?.data || []}
      />

      <AnimeRail
        title="Upcoming"
        anime={upcoming?.data || []}
      />

      <AnimeRail
        title="Most Popular"
        anime={popular?.data || []}
      />
    </div>
  );
}
