import { useState } from 'react';
import { motion } from 'framer-motion';
import type { Character } from '../../types';

interface CharacterCardProps {
  character: Character;
  index?: number;
}

export function CharacterCard({ character, index = 0 }: CharacterCardProps) {
  const [isFlipped, setIsFlipped] = useState(false);
  const japaneseVA = character.voice_actors?.find(
    (va) => va.language === 'Japanese' || va.language === 'JAPANESE'
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.06 }}
      whileHover={{
        y: -4,
        transition: { duration: 0.25, ease: 'easeOut' },
      }}
      className="group relative"
      onMouseEnter={() => setIsFlipped(true)}
      onMouseLeave={() => setIsFlipped(false)}
    >
      <div className="relative rounded-xl overflow-hidden bg-kiro-card border border-kiro-border/50 hover:border-kiro-accent/40 transition-all duration-300">
        {/* Character portrait with breathing glow */}
        <div className="relative aspect-[3/4] overflow-hidden">
          {character.image_url ? (
            <motion.img
              src={character.image_url}
              alt={character.name}
              className="w-full h-full object-cover"
              loading="lazy"
              animate={{
                scale: isFlipped ? 1.05 : 1,
              }}
              transition={{ duration: 0.4 }}
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-kiro-accent/20 to-kiro-pink/20 flex items-center justify-center text-kiro-muted">
              ?
            </div>
          )}

          {/* Breathing glow overlay */}
          <motion.div
            className="absolute inset-0 pointer-events-none"
            animate={{
              boxShadow: [
                'inset 0 0 30px rgba(108, 92, 231, 0)',
                'inset 0 0 30px rgba(108, 92, 231, 0.15)',
                'inset 0 0 30px rgba(108, 92, 231, 0)',
              ],
            }}
            transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
          />

          {/* Role badge */}
          {character.role && (
            <div
              className={`absolute top-2 left-2 px-2 py-0.5 text-[10px] font-bold rounded-full uppercase tracking-wider ${
                character.role === 'MAIN'
                  ? 'bg-kiro-accent/90 text-white'
                  : 'bg-kiro-card/80 text-kiro-muted border border-kiro-border'
              }`}
            >
              {character.role}
            </div>
          )}

          {/* Gradient overlay at bottom */}
          <div className="absolute bottom-0 left-0 right-0 h-1/3 bg-gradient-to-t from-kiro-card to-transparent" />
        </div>

        {/* Info section */}
        <div className="p-3">
          <h4 className="text-sm font-medium truncate group-hover:text-kiro-accent-light transition-colors">
            {character.name}
          </h4>
          {character.name_native && (
            <p className="text-xs text-kiro-muted truncate mt-0.5">{character.name_native}</p>
          )}
          {japaneseVA && (
            <div className="flex items-center gap-2 mt-2">
              {japaneseVA.image_url && (
                <img
                  src={japaneseVA.image_url}
                  alt=""
                  className="w-6 h-6 rounded-full object-cover border border-kiro-border"
                  loading="lazy"
                />
              )}
              <span className="text-[11px] text-kiro-muted truncate">
                CV: {japaneseVA.name}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Particle effect on hover */}
      <motion.div
        className="absolute -inset-1 rounded-xl pointer-events-none"
        animate={
          isFlipped
            ? {
                boxShadow: '0 0 25px rgba(108, 92, 231, 0.25)',
              }
            : {
                boxShadow: '0 0 0px rgba(108, 92, 231, 0)',
              }
        }
        transition={{ duration: 0.3 }}
      />
    </motion.div>
  );
}
