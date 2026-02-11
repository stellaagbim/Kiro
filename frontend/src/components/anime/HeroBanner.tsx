import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Plus, Star, Info } from 'lucide-react';
import type { Anime } from '../../types';

interface HeroBannerProps {
  anime: Anime[];
}

export function HeroBanner({ anime }: HeroBannerProps) {
  const [current, setCurrent] = useState(0);
  const featured = anime.slice(0, 5);

  useEffect(() => {
    if (featured.length <= 1) return;
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % featured.length);
    }, 7000);
    return () => clearInterval(timer);
  }, [featured.length]);

  if (!featured.length) return null;

  const active = featured[current];
  const id = active.anilist_id || active.mal_id || 0;

  return (
    <div className="relative h-[420px] md:h-[500px] rounded-2xl overflow-hidden mb-10">
      <AnimatePresence mode="wait">
        <motion.div
          key={current}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.8 }}
          className="absolute inset-0"
        >
          {active.banner_image || active.cover_image ? (
            <img
              src={active.banner_image || active.cover_image}
              alt=""
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-kiro-accent/20 to-kiro-pink/20" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-kiro-bg via-kiro-bg/60 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-r from-kiro-bg/80 via-transparent to-transparent" />
        </motion.div>
      </AnimatePresence>

      <div className="absolute bottom-0 left-0 right-0 p-6 md:p-10">
        <AnimatePresence mode="wait">
          <motion.div
            key={current}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.5 }}
          >
            <div className="flex items-center gap-2 mb-3">
              {active.score && (
                <span className="flex items-center gap-1 text-kiro-gold text-sm font-medium">
                  <Star size={14} fill="currentColor" />
                  {active.score.toFixed(1)}
                </span>
              )}
              {active.season_year && (
                <span className="text-kiro-muted text-sm">{active.season} {active.season_year}</span>
              )}
              {active.episodes && (
                <span className="text-kiro-muted text-sm">{active.episodes} episodes</span>
              )}
            </div>

            <h1 className="text-3xl md:text-5xl font-display font-bold mb-3 max-w-2xl leading-tight">
              {active.title_english || active.title}
            </h1>

            <p className="text-sm md:text-base text-kiro-text/80 max-w-xl mb-5 line-clamp-3">
              {active.synopsis?.replace(/<[^>]*>/g, '')}
            </p>

            <div className="flex items-center gap-3">
              {active.trailer_id && (
                <Link
                  to={`/anime/${id}`}
                  className="flex items-center gap-2 px-5 py-2.5 bg-kiro-accent hover:bg-kiro-accent/80 rounded-lg font-medium text-sm transition-colors"
                >
                  <Play size={16} fill="white" />
                  Watch Trailer
                </Link>
              )}
              <Link
                to={`/anime/${id}`}
                className="flex items-center gap-2 px-5 py-2.5 bg-white/10 hover:bg-white/20 border border-white/20 rounded-lg font-medium text-sm transition-colors"
              >
                <Info size={16} />
                Details
              </Link>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="absolute bottom-4 right-6 flex gap-2">
        {featured.map((_, i) => (
          <button
            key={i}
            onClick={() => setCurrent(i)}
            className={`w-2 h-2 rounded-full transition-all duration-300 ${
              i === current ? 'bg-kiro-accent w-6' : 'bg-white/30 hover:bg-white/50'
            }`}
            aria-label={`Go to slide ${i + 1}`}
          />
        ))}
      </div>
    </div>
  );
}
