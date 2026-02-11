import { useState, useRef, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Home,
  Search,
  Calendar,
  BarChart3,
  BookOpen,
  Compass,
  LogIn,
  User,
  Palette,
  ChevronDown,
} from 'lucide-react';
import { SearchBar } from '../common/SearchBar';
import { KiroLogo } from '../common/KiroLogo';
import { useAuthStore } from '../../store/useAuthStore';
import { useThemeStore } from '../../store/useThemeStore';
import type { Theme } from '../../types';

const navLinks = [
  { path: '/', label: 'Home', icon: Home },
  { path: '/explore', label: 'Explore', icon: Compass },
  { path: '/seasonal', label: 'Seasonal', icon: Calendar },
  { path: '/search', label: 'Search', icon: Search },
];

const authLinks = [
  { path: '/watchlist', label: 'My List', icon: BookOpen },
  { path: '/dashboard', label: 'Stats', icon: BarChart3 },
];

const themeOptions: { value: Theme; label: string; dot: string }[] = [
  { value: 'dark', label: 'Midnight', dot: 'bg-violet-500' },
  { value: 'cyberpunk', label: 'Neon', dot: 'bg-green-400' },
  { value: 'pastel', label: 'Pastel', dot: 'bg-purple-300' },
];

function useClickOutside(ref: React.RefObject<HTMLElement | null>, handler: () => void) {
  useEffect(() => {
    const listener = (e: MouseEvent) => {
      if (!ref.current || ref.current.contains(e.target as Node)) return;
      handler();
    };
    document.addEventListener('mousedown', listener);
    return () => document.removeEventListener('mousedown', listener);
  }, [ref, handler]);
}

export function Navbar() {
  const location = useLocation();
  const { isAuthenticated, user, logout } = useAuthStore();
  const { theme, setTheme } = useThemeStore();

  const [themeOpen, setThemeOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);
  const themeRef = useRef<HTMLDivElement>(null);
  const userRef = useRef<HTMLDivElement>(null);

  useClickOutside(themeRef, () => setThemeOpen(false));
  useClickOutside(userRef, () => setUserOpen(false));

  // Close dropdowns on route change
  useEffect(() => {
    setThemeOpen(false);
    setUserOpen(false);
  }, [location.pathname]);

  return (
    <nav className="sticky top-0 z-50 glass-panel">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center flex-shrink-0">
            <KiroLogo size={26} showText textSize="text-lg" />
          </Link>

          {/* Nav links */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => {
              const isActive = location.pathname === link.path;
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`relative flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive ? 'text-kiro-accent-light' : 'text-kiro-muted hover:text-white'
                  }`}
                >
                  <link.icon size={16} />
                  {link.label}
                  {isActive && (
                    <motion.div
                      layoutId="nav-indicator"
                      className="absolute bottom-0 left-2 right-2 h-0.5 bg-kiro-accent rounded-full"
                      transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                    />
                  )}
                </Link>
              );
            })}
            {isAuthenticated &&
              authLinks.map((link) => {
                const isActive = location.pathname === link.path;
                return (
                  <Link
                    key={link.path}
                    to={link.path}
                    className={`relative flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                      isActive ? 'text-kiro-accent-light' : 'text-kiro-muted hover:text-white'
                    }`}
                  >
                    <link.icon size={16} />
                    {link.label}
                    {isActive && (
                      <motion.div
                        layoutId="nav-indicator"
                        className="absolute bottom-0 left-2 right-2 h-0.5 bg-kiro-accent rounded-full"
                        transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                      />
                    )}
                  </Link>
                );
              })}
          </div>

          {/* Right side: search + theme + user */}
          <div className="flex items-center gap-3">
            <div className="hidden sm:block">
              <SearchBar />
            </div>

            {/* Theme selector */}
            <div ref={themeRef} className="relative">
              <button
                onClick={() => { setThemeOpen(!themeOpen); setUserOpen(false); }}
                className={`p-2 rounded-lg transition-colors ${
                  themeOpen ? 'text-white bg-kiro-card' : 'text-kiro-muted hover:text-white hover:bg-kiro-card'
                }`}
              >
                <Palette size={18} />
              </button>
              {themeOpen && (
                <div className="absolute right-0 top-full mt-2 bg-kiro-surface border border-kiro-border rounded-lg p-1.5 shadow-2xl min-w-[140px] z-50">
                  {themeOptions.map((t) => (
                    <button
                      key={t.value}
                      onClick={() => { setTheme(t.value); setThemeOpen(false); }}
                      className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-xs transition-colors ${
                        theme === t.value
                          ? 'bg-kiro-accent/20 text-kiro-accent-light'
                          : 'text-kiro-muted hover:text-white hover:bg-kiro-card'
                      }`}
                    >
                      <span className={`w-2.5 h-2.5 rounded-full ${t.dot} flex-shrink-0`} />
                      {t.label}
                      {theme === t.value && (
                        <span className="ml-auto text-[10px] text-kiro-accent-light">&#10003;</span>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {isAuthenticated ? (
              <div ref={userRef} className="relative">
                <button
                  onClick={() => { setUserOpen(!userOpen); setThemeOpen(false); }}
                  className="flex items-center gap-1.5 p-1.5 rounded-lg hover:bg-kiro-card transition-colors"
                >
                  <div className="w-8 h-8 rounded-full bg-kiro-accent/30 border border-kiro-accent/50 flex items-center justify-center">
                    {user?.avatar_url ? (
                      <img src={user.avatar_url} alt="" className="w-full h-full rounded-full object-cover" />
                    ) : (
                      <User size={16} className="text-kiro-accent-light" />
                    )}
                  </div>
                  <ChevronDown size={14} className={`text-kiro-muted transition-transform ${userOpen ? 'rotate-180' : ''}`} />
                </button>
                {userOpen && (
                  <div className="absolute right-0 top-full mt-2 bg-kiro-surface border border-kiro-border rounded-lg p-1.5 shadow-2xl min-w-[170px] z-50">
                    <div className="px-3 py-2 border-b border-kiro-border mb-1">
                      <p className="text-sm font-medium">{user?.display_name || user?.username}</p>
                      <p className="text-xs text-kiro-muted truncate">{user?.email}</p>
                    </div>
                    <Link
                      to="/watchlist"
                      className="block px-3 py-1.5 rounded-md text-xs text-kiro-muted hover:text-white hover:bg-kiro-card transition-colors"
                    >
                      My Watchlist
                    </Link>
                    <Link
                      to="/dashboard"
                      className="block px-3 py-1.5 rounded-md text-xs text-kiro-muted hover:text-white hover:bg-kiro-card transition-colors"
                    >
                      Dashboard
                    </Link>
                    <button
                      onClick={() => { logout(); setUserOpen(false); }}
                      className="w-full text-left px-3 py-1.5 rounded-md text-xs text-kiro-pink hover:bg-kiro-card transition-colors"
                    >
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                to="/login"
                className="flex items-center gap-1.5 px-3.5 py-2 bg-kiro-accent hover:bg-kiro-accent/80 rounded-lg text-sm font-medium transition-colors"
              >
                <LogIn size={15} />
                <span className="hidden sm:inline">Sign In</span>
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Mobile nav */}
      <div className="md:hidden flex items-center justify-around border-t border-kiro-border/50 py-2 px-2">
        {navLinks.map((link) => {
          const isActive = location.pathname === link.path;
          return (
            <Link
              key={link.path}
              to={link.path}
              className={`flex flex-col items-center gap-0.5 p-1.5 rounded-lg text-[10px] transition-colors ${
                isActive ? 'text-kiro-accent-light' : 'text-kiro-muted'
              }`}
            >
              <link.icon size={18} />
              {link.label}
            </Link>
          );
        })}
        {isAuthenticated && (
          <Link
            to="/watchlist"
            className={`flex flex-col items-center gap-0.5 p-1.5 rounded-lg text-[10px] transition-colors ${
              location.pathname === '/watchlist' ? 'text-kiro-accent-light' : 'text-kiro-muted'
            }`}
          >
            <BookOpen size={18} />
            List
          </Link>
        )}
      </div>
    </nav>
  );
}
