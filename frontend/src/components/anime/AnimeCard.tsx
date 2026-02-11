import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import type { Anime } from '../../types';
import { ScoreRing } from '../common/ScoreRing';

interface AnimeCardProps {
  anime: Anime;
  index?: number;
}

export function AnimeCard({ anime, index = 0 }: AnimeCardProps) {
  const id = anime.anilist_id || anime.mal_id || 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.05 }}
      whileHover={{ y: -6, transition: { duration: 0.2 } }}
    >
      <Link to={`/anime/${id}`} className="group block">
        <div className="relative rounded-xl overflow-hidden card-shine">
          <div className="aspect-[3/4] bg-kiro-card">
            {anime.cover_image ? (
              <img
                src={anime.cover_image}
                alt={anime.title}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                loading="lazy"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-kiro-muted text-sm">
                No Image
              </div>
            )}
          </div>

          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

          {anime.score && (
            <div className="absolute top-2 right-2">
              <ScoreRing score={anime.score} size={38} />
            </div>
          )}

          {anime.status === 'RELEASING' && (
            <div className="absolute top-2 left-2 px-2 py-0.5 bg-kiro-cyan/90 text-black text-[10px] font-bold rounded-full uppercase tracking-wide">
              Airing
            </div>
          )}

          <div className="absolute bottom-0 left-0 right-0 p-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            <div className="flex flex-wrap gap-1">
              {anime.genres?.slice(0, 3).map((genre) => (
                <span
                  key={genre}
                  className="px-1.5 py-0.5 bg-kiro-accent/30 text-kiro-accent-light text-[10px] rounded-full"
                >
                  {genre}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-2.5 px-0.5">
          <h3 className="text-sm font-medium leading-snug line-clamp-2 group-hover:text-kiro-accent-light transition-colors">
            {anime.title_english || anime.title}
          </h3>
          <div className="flex items-center gap-2 mt-1 text-xs text-kiro-muted">
            {anime.studio && <span>{anime.studio}</span>}
            {anime.episodes && <span>{anime.episodes} eps</span>}
            {anime.season_year && <span>{anime.season_year}</span>}
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
