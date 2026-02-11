import { motion } from 'framer-motion';
import { Check, Minus } from 'lucide-react';

interface EpisodeTrackerProps {
  totalEpisodes: number;
  watchedEpisodes: number;
  onEpisodeClick?: (episode: number) => void;
}

export function EpisodeTracker({
  totalEpisodes,
  watchedEpisodes,
  onEpisodeClick,
}: EpisodeTrackerProps) {
  if (!totalEpisodes || totalEpisodes > 100) {
    // For long-running shows, show a progress bar instead of individual blocks
    const progress = totalEpisodes ? (watchedEpisodes / totalEpisodes) * 100 : 0;
    return (
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="text-kiro-muted">Progress</span>
          <span className="font-medium">
            {watchedEpisodes} / {totalEpisodes || '?'} episodes
          </span>
        </div>
        <div className="h-2 bg-kiro-card rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-gradient-to-r from-kiro-accent to-kiro-cyan rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-xs">
        <span className="text-kiro-muted">Episode Progress</span>
        <span className="font-medium">
          {watchedEpisodes} / {totalEpisodes}
        </span>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {Array.from({ length: totalEpisodes }, (_, i) => {
          const epNum = i + 1;
          const isWatched = epNum <= watchedEpisodes;
          return (
            <motion.button
              key={epNum}
              onClick={() => onEpisodeClick?.(epNum)}
              whileHover={{ scale: 1.2 }}
              whileTap={{ scale: 0.9 }}
              className={`w-7 h-7 rounded-md text-[10px] font-medium flex items-center justify-center transition-colors ${
                isWatched
                  ? 'bg-kiro-accent text-white'
                  : 'bg-kiro-card border border-kiro-border text-kiro-muted hover:border-kiro-accent/50'
              }`}
              title={`Episode ${epNum}`}
            >
              {isWatched ? <Check size={12} /> : epNum}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
