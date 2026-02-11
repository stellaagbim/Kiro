import type { Anime } from '../../types';
import { AnimeCard } from './AnimeCard';
import { SkeletonRow } from '../common/SkeletonCard';

interface AnimeGridProps {
  anime: Anime[];
  isLoading?: boolean;
  columns?: string;
}

export function AnimeGrid({
  anime,
  isLoading = false,
  columns = 'grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6',
}: AnimeGridProps) {
  if (isLoading) {
    return <SkeletonRow count={12} />;
  }

  if (!anime.length) {
    return (
      <div className="text-center py-16 text-kiro-muted">
        <p className="text-lg">Nothing here yet</p>
        <p className="text-sm mt-1">Try adjusting your search or filters</p>
      </div>
    );
  }

  return (
    <div className={`grid ${columns} gap-4 md:gap-5`}>
      {anime.map((a, i) => (
        <AnimeCard key={a.anilist_id || a.mal_id || i} anime={a} index={i} />
      ))}
    </div>
  );
}
