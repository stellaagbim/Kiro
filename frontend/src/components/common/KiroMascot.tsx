import { motion } from 'framer-motion';

type Mood = 'idle' | 'happy' | 'thinking' | 'celebrate';

interface KiroMascotProps {
  mood?: Mood;
  size?: number;
  message?: string;
}

/**
 * Kiro's original mascot character.
 * A small floating orb with expressive eyes and particle trail.
 * Reacts to user actions (celebrates completions, thinks during loading, etc.)
 */
export function KiroMascot({ mood = 'idle', size = 80, message }: KiroMascotProps) {
  const eyeVariants: Record<Mood, any> = {
    idle: {
      scaleY: [1, 1, 0.1, 1],
      transition: { duration: 3, repeat: Infinity, repeatDelay: 2 },
    },
    happy: {
      scaleY: [1, 0.6, 1],
      transition: { duration: 0.4, repeat: Infinity, repeatDelay: 1 },
    },
    thinking: {
      x: [0, 3, -3, 0],
      transition: { duration: 1.5, repeat: Infinity },
    },
    celebrate: {
      scaleY: [1, 0.3, 1],
      rotate: [0, 10, -10, 0],
      transition: { duration: 0.5, repeat: Infinity },
    },
  };

  const bodyVariants: Record<Mood, any> = {
    idle: {
      y: [0, -6, 0],
      transition: { duration: 3, repeat: Infinity, ease: 'easeInOut' },
    },
    happy: {
      y: [0, -10, 0],
      rotate: [0, 3, -3, 0],
      transition: { duration: 1.2, repeat: Infinity },
    },
    thinking: {
      y: [0, -3, 0],
      rotate: [0, -5, 0],
      transition: { duration: 2, repeat: Infinity },
    },
    celebrate: {
      y: [0, -15, 0],
      scale: [1, 1.1, 1],
      transition: { duration: 0.6, repeat: Infinity },
    },
  };

  return (
    <div className="flex flex-col items-center gap-3">
      <motion.div
        animate={bodyVariants[mood]}
        style={{ width: size, height: size }}
        className="relative"
      >
        {/* Glow ring */}
        <motion.div
          className="absolute inset-0 rounded-full"
          animate={{
            boxShadow: [
              '0 0 20px rgba(108, 92, 231, 0.3)',
              '0 0 40px rgba(108, 92, 231, 0.5)',
              '0 0 20px rgba(108, 92, 231, 0.3)',
            ],
          }}
          transition={{ duration: 2, repeat: Infinity }}
        />

        {/* Body */}
        <div
          className="w-full h-full rounded-full relative overflow-hidden"
          style={{
            background: 'linear-gradient(135deg, #6c5ce7, #a29bfe, #fd79a8)',
          }}
        >
          {/* Inner shine */}
          <div
            className="absolute top-1 left-2 w-1/3 h-1/4 rounded-full opacity-40"
            style={{ background: 'rgba(255,255,255,0.6)' }}
          />

          {/* Eyes */}
          <div className="absolute top-1/3 left-0 right-0 flex justify-center gap-3">
            <motion.div
              animate={eyeVariants[mood]}
              className="w-2.5 h-3 bg-white rounded-full"
              style={{ originY: 0.5 }}
            />
            <motion.div
              animate={eyeVariants[mood]}
              className="w-2.5 h-3 bg-white rounded-full"
              style={{ originY: 0.5 }}
            />
          </div>

          {/* Mouth */}
          {mood === 'happy' || mood === 'celebrate' ? (
            <div className="absolute bottom-1/4 left-1/2 -translate-x-1/2 w-4 h-2 border-b-2 border-white rounded-b-full" />
          ) : mood === 'thinking' ? (
            <div className="absolute bottom-1/4 left-1/2 -translate-x-1/2 w-2 h-2 border-2 border-white rounded-full" />
          ) : null}
        </div>

        {/* Particle trail */}
        {[...Array(3)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1.5 h-1.5 rounded-full bg-kiro-accent-light"
            style={{
              bottom: -4 - i * 6,
              left: `${40 + i * 10}%`,
            }}
            animate={{
              opacity: [0.6, 0, 0.6],
              y: [0, 10, 0],
              scale: [1, 0.5, 1],
            }}
            transition={{
              duration: 1.5,
              repeat: Infinity,
              delay: i * 0.3,
            }}
          />
        ))}
      </motion.div>

      {message && (
        <motion.div
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          className="px-4 py-2 bg-kiro-card/80 border border-kiro-border rounded-xl text-xs text-center max-w-[200px]"
        >
          {message}
        </motion.div>
      )}
    </div>
  );
}
