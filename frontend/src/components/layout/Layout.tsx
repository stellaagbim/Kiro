import { Outlet, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Navbar } from './Navbar';
import { AmbientBackground } from '../common/AmbientBackground';
import { KiroLogo } from '../common/KiroLogo';
export function Layout() {
  const location = useLocation();

  return (
    <div className="min-h-screen bg-kiro-bg relative">
      <AmbientBackground />

      <div className="relative z-10">
        <Navbar />

        <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </main>

        <footer className="border-t border-kiro-border/30 mt-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
              <KiroLogo size={20} showText textSize="text-sm" />
              <div className="text-center">
                <p className="text-xs text-kiro-muted">
                  Anime data provided by AniList and Jikan (MyAnimeList).
                </p>
                <p className="text-[11px] text-kiro-muted/70 mt-1">
                  &copy; {new Date().getFullYear()} Stella Agbim. All rights reserved.
                </p>
              </div>
              <div className="flex gap-4 text-xs text-kiro-muted">
                <a href="https://anilist.co" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">
                  AniList
                </a>
                <a href="https://jikan.moe" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">
                  Jikan API
                </a>
              </div>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
