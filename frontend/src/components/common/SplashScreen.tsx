import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { KiroLogo } from './KiroLogo';

// Curated set of iconic anime character images from AniList CDN
// These are high-quality character portraits that look good at any size
const CHARACTER_IMAGES = [
  'https://s4.anilist.co/file/anilistcdn/character/large/b40882-dsj7IP943WMa.jpg',   // Gojo
  'https://s4.anilist.co/file/anilistcdn/character/large/b127691-mVCDykRBCjPh.png',  // Marin
  'https://s4.anilist.co/file/anilistcdn/character/large/b36765-MjBHCRhICEOi.jpg',   // Levi
  'https://s4.anilist.co/file/anilistcdn/character/large/b71721-6O1bTfsOq2Re.png',   // Killua
  'https://s4.anilist.co/file/anilistcdn/character/large/b85129-IiHEjJHVxgJo.png',   // Yor
  'https://s4.anilist.co/file/anilistcdn/character/large/b40881-jbI4JiYf4yEw.png',   // Megumi
  'https://s4.anilist.co/file/anilistcdn/character/large/b127518-MOIjOr4BH6ZR.png',  // Power
  'https://s4.anilist.co/file/anilistcdn/character/large/b17-IazKGogQwJ1p.png',       // Spike
  'https://s4.anilist.co/file/anilistcdn/character/large/b65263-PoWBNuOb4lTB.png',   // Kaneki
  'https://s4.anilist.co/file/anilistcdn/character/large/b105636-BnlG5FhSyjNj.png',  // Tanjiro
];

interface SplashScreenProps {
  onFinished: () => void;
}

export function SplashScreen({ onFinished }: SplashScreenProps) {
  const [phase, setPhase] = useState<'characters' | 'logo' | 'done'>('characters');

  useEffect(() => {
    // Phase 1: Show characters (1.8s)
    const t1 = setTimeout(() => setPhase('logo'), 300);
    // Phase 2: Show logo (1.5s), then fade out
    const t2 = setTimeout(() => setPhase('done'), 2800);
    // Phase 3: Signal parent to unmount splash
    const t3 = setTimeout(() => onFinished(), 3500);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [onFinished]);

  return (
    <AnimatePresence>
      {phase !== 'done' && (
        <motion.div
          className="fixed inset-0 z-[100] bg-[#06060c] flex items-center justify-center overflow-hidden"
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6, ease: 'easeInOut' }}
        >
          {/* Character mosaic background */}
          <div className="absolute inset-0 grid grid-cols-5 grid-rows-2 gap-0 opacity-0"
               style={{ animation: 'splashGridIn 1.2s ease-out 0.1s forwards' }}>
            {CHARACTER_IMAGES.map((src, i) => (
              <div
                key={i}
                className="relative overflow-hidden"
                style={{
                  animationDelay: `${i * 0.06}s`,
                }}
              >
                <img
                  src={src}
                  alt=""
                  className="w-full h-full object-cover object-top"
                  style={{
                    filter: 'brightness(0.35) saturate(0.6)',
                    transform: 'scale(1.1)',
                  }}
                  loading="eager"
                />
              </div>
            ))}
          </div>

          {/* Dark vignette overlay */}
          <div
            className="absolute inset-0"
            style={{
              background: 'radial-gradient(ellipse at center, rgba(6,6,12,0.3) 0%, rgba(6,6,12,0.85) 70%, rgba(6,6,12,0.97) 100%)',
            }}
          />

          {/* Scan line effect */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(255,255,255,0.01) 2px, rgba(255,255,255,0.01) 4px)',
            }}
          />

          {/* Center logo + text */}
          <motion.div
            className="relative z-10 flex flex-col items-center gap-6"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.5, ease: [0.16, 1, 0.3, 1] }}
          >
            {/* Logo glow ring */}
            <div className="relative">
              <motion.div
                className="absolute -inset-6 rounded-full"
                style={{
                  background: 'radial-gradient(circle, rgba(139,92,246,0.25) 0%, transparent 70%)',
                }}
                animate={{
                  scale: [1, 1.2, 1],
                  opacity: [0.5, 0.8, 0.5],
                }}
                transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
              />
              <KiroLogo size={64} />
            </div>

            <motion.h1
              className="font-display text-5xl md:text-7xl font-bold tracking-tight"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.9 }}
            >
              <span className="bg-gradient-to-r from-violet-400 via-purple-300 to-pink-400 bg-clip-text text-transparent">
                Kiro
              </span>
            </motion.h1>

            <motion.p
              className="text-sm text-white/40 tracking-[0.3em] uppercase font-light"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 1.3 }}
            >
              Your Anime Universe
            </motion.p>

            {/* Loading bar */}
            <motion.div
              className="w-48 h-[2px] bg-white/10 rounded-full overflow-hidden mt-4"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.5 }}
            >
              <motion.div
                className="h-full bg-gradient-to-r from-violet-500 to-pink-500 rounded-full"
                initial={{ width: '0%' }}
                animate={{ width: '100%' }}
                transition={{ duration: 1.2, delay: 1.5, ease: 'easeInOut' }}
              />
            </motion.div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
