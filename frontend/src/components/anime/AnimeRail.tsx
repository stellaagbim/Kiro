import { useRef } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { Anime } from '../../types';
import { AnimeCard } from './AnimeCard';

interface AnimeRailProps {
  title: string;
  anime: Anime[];
  isLoading?: boolean;
}

export function AnimeRail({ title, anime, isLoading }: AnimeRailProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: 'left' | 'right') => {
    if (!scrollRef.current) return;
    const amount = scrollRef.current.clientWidth * 0.7;
    scrollRef.current.scrollBy({
      left: direction === 'left' ? -amount : amount,
      behavior: 'smooth',
    });
  };

  return (
    <section className="relative">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-display font-semibold">{title}</h2>
        <div className="flex gap-1.5">
          <button
            onClick={() => scroll('left')}
            className="p-1.5 rounded-lg bg-kiro-card/80 border border-kiro-border hover:bg-kiro-accent/20 hover:border-kiro-accent/50 transition-all"
            aria-label="Scroll left"
          >
            <ChevronLeft size={18} />
          </button>
          <button
            onClick={() => scroll('right')}
            className="p-1.5 rounded-lg bg-kiro-card/80 border border-kiro-border hover:bg-kiro-accent/20 hover:border-kiro-accent/50 transition-all"
            aria-label="Scroll right"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="flex gap-4 overflow-hidden">
          {Array.from({ length: 7 }).map((_, i) => (
            <div key={i} className="flex-shrink-0 w-[160px]">
              <div className="skeleton aspect-[3/4] rounded-xl" />
              <div className="mt-2 skeleton h-4 w-3/4 rounded" />
            </div>
          ))}
        </div>
      ) : (
        <div
          ref={scrollRef}
          className="flex gap-4 overflow-x-auto scrollbar-hide pb-2"
          style={{ scrollSnapType: 'x mandatory' }}
        >
          {anime.map((a, i) => (
            <motion.div
              key={a.anilist_id || a.mal_id || i}
              className="flex-shrink-0 w-[150px] sm:w-[160px] md:w-[175px]"
              style={{ scrollSnapAlign: 'start' }}
            >
              <AnimeCard anime={a} index={i} />
            </motion.div>
          ))}
        </div>
      )}
    </section>
  );
}
