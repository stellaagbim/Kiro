import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight, GitBranch } from 'lucide-react';
import type { AnimeRelation } from '../../types';

interface RelationsGraphProps {
  relations: AnimeRelation[];
  currentTitle: string;
}

const RELATION_COLORS: Record<string, string> = {
  SEQUEL: 'border-kiro-cyan text-kiro-cyan',
  PREQUEL: 'border-kiro-accent text-kiro-accent-light',
  SIDE_STORY: 'border-kiro-gold text-kiro-gold',
  SPIN_OFF: 'border-kiro-pink text-kiro-pink',
  PARENT: 'border-kiro-accent-light text-kiro-accent-light',
  ALTERNATIVE: 'border-kiro-muted text-kiro-muted',
  CHARACTER: 'border-kiro-cyan text-kiro-cyan',
  SUMMARY: 'border-kiro-gold text-kiro-gold',
  OTHER: 'border-kiro-border text-kiro-muted',
};

export function RelationsGraph({ relations, currentTitle }: RelationsGraphProps) {
  if (!relations || relations.length === 0) return null;

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-2">
        <GitBranch size={18} className="text-kiro-accent" />
        <h3 className="text-lg font-display font-semibold">Relations</h3>
      </div>

      <div className="relative">
        {/* Central node */}
        <div className="flex items-center justify-center mb-6">
          <div className="px-4 py-2 bg-kiro-accent/20 border border-kiro-accent/50 rounded-xl text-sm font-medium">
            {currentTitle}
          </div>
        </div>

        {/* Relation branches */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {relations.map((rel, i) => {
            const colorClass = RELATION_COLORS[rel.relation] || RELATION_COLORS.OTHER;
            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.08 }}
                className={`p-4 rounded-xl bg-kiro-card/50 border-l-2 ${colorClass.split(' ')[0]}`}
              >
                <p className={`text-[10px] font-bold uppercase tracking-widest mb-2 ${colorClass.split(' ')[1]}`}>
                  {rel.relation?.replace(/_/g, ' ')}
                </p>
                <div className="space-y-1.5">
                  {rel.entries?.map((entry, j) => {
                    const entryId = entry.anilist_id || entry.mal_id || 0;
                    return (
                      <Link
                        key={j}
                        to={`/anime/${entryId}`}
                        className="flex items-center gap-2 group"
                      >
                        <ArrowRight size={12} className="text-kiro-muted group-hover:text-kiro-accent-light transition-colors flex-shrink-0" />
                        <span className="text-sm group-hover:text-kiro-accent-light transition-colors truncate">
                          {entry.name}
                        </span>
                      </Link>
                    );
                  })}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
