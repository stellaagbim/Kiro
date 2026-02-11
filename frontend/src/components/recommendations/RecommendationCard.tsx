import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import type { Anime } from '../../types';

interface RecommendationCardProps {
  anime: Anime;
  score?: number;
  index?: number;
}

export function RecommendationCard({ anime, score, index = 0 }: RecommendationCardProps) {
  const id = anime.anilist_id || anime.mal_id || 0;

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.08 }}
    >
      <Link
        to={`/anime/${id}`}
        className="flex items-center gap-4 p-3 rounded-xl bg-kiro-card/50 border border-kiro-border/30 hover:border-kiro-accent/40 hover:bg-kiro-card transition-all group"
      >
        {anime.cover_image && (
          <img
            src={anime.cover_image}
            alt=""
            className="w-14 h-20 object-cover rounded-lg flex-shrink-0"
            loading="lazy"
          />
        )}
        <div className="min-w-0 flex-1">
          <h4 className="text-sm font-medium truncate group-hover:text-kiro-accent-light transition-colors">
            {anime.title_english || anime.title}
          </h4>
          <p className="text-xs text-kiro-muted mt-0.5">
            {anime.genres?.slice(0, 3).join(', ')}
          </p>
          {anime.studio && (
            <p className="text-xs text-kiro-muted mt-0.5">{anime.studio}</p>
          )}
        </div>
        {score !== undefined && (
          <div className="flex items-center gap-1 text-kiro-gold text-xs flex-shrink-0">
            <Sparkles size={12} />
            {(score * 100).toFixed(0)}% match
          </div>
        )}
      </Link>
    </motion.div>
  );
}
