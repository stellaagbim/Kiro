import type { Character } from '../../types';
import { CharacterCard } from './CharacterCard';

interface CharacterGridProps {
  characters: Character[];
  isLoading?: boolean;
}

export function CharacterGrid({ characters, isLoading }: CharacterGridProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
        {Array.from({ length: 12 }).map((_, i) => (
          <div key={i} className="rounded-xl overflow-hidden">
            <div className="skeleton aspect-[3/4]" />
            <div className="p-3 space-y-2">
              <div className="skeleton h-4 w-3/4 rounded" />
              <div className="skeleton h-3 w-1/2 rounded" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (!characters.length) {
    return (
      <div className="text-center py-12 text-kiro-muted">
        <p>No characters found</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
      {characters.map((char, i) => (
        <CharacterCard
          key={char.anilist_id || char.mal_id || i}
          character={char}
          index={i}
        />
      ))}
    </div>
  );
}
