import { motion } from 'framer-motion';
import { Tv, Play, Star, TrendingUp, Clock } from 'lucide-react';
import { AnimatedCounter } from '../common/AnimatedCounter';
import type { UserStats } from '../../types';

interface StatsOverviewProps {
  stats: UserStats;
}

const cards = [
  { key: 'total_anime', label: 'Total Anime', icon: Tv, color: 'text-kiro-accent-light', gradient: 'from-kiro-accent/20 to-transparent' },
  { key: 'total_episodes', label: 'Episodes Watched', icon: Play, color: 'text-kiro-cyan', gradient: 'from-kiro-cyan/20 to-transparent' },
  { key: 'average_rating', label: 'Avg Rating', icon: Star, color: 'text-kiro-gold', gradient: 'from-kiro-gold/20 to-transparent' },
  { key: 'completion_rate', label: 'Completion %', icon: TrendingUp, color: 'text-kiro-pink', gradient: 'from-kiro-pink/20 to-transparent' },
];

export function StatsOverview({ stats }: StatsOverviewProps) {
  const estimatedHours = Math.round((stats.total_episodes * 24) / 60);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((card, i) => {
          const rawValue = stats[card.key as keyof UserStats];
          const numericValue = typeof rawValue === 'number' ? rawValue : 0;

          return (
            <motion.div
              key={card.key}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="glass-panel rounded-xl p-5 hover-glow relative overflow-hidden"
            >
              <div className={`absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl ${card.gradient} rounded-bl-full opacity-50`} />
              <div className="relative">
                <div className="flex items-center justify-between mb-3">
                  <card.icon size={20} className={card.color} />
                </div>
                <div className="text-2xl font-display font-bold">
                  <AnimatedCounter
                    target={numericValue}
                    decimals={card.key === 'average_rating' ? 1 : 0}
                    suffix={card.key === 'completion_rate' ? '%' : ''}
                    duration={1500}
                  />
                </div>
                <p className="text-xs text-kiro-muted mt-1">{card.label}</p>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Extra stat bar */}
      {estimatedHours > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="glass-panel rounded-xl px-5 py-3 flex items-center gap-3"
        >
          <Clock size={16} className="text-kiro-accent-light" />
          <span className="text-sm text-kiro-muted">
            Estimated time spent watching:{' '}
            <span className="text-white font-medium">
              ~{estimatedHours} hours
            </span>
            {estimatedHours >= 24 && (
              <span className="text-kiro-muted">
                {' '}({Math.round(estimatedHours / 24)} days)
              </span>
            )}
          </span>
        </motion.div>
      )}
    </div>
  );
}
