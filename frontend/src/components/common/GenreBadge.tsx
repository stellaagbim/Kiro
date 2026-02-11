import { Link } from 'react-router-dom';

const GENRE_COLORS: Record<string, string> = {
  Action: 'bg-red-500/15 text-red-400 border-red-500/30',
  Adventure: 'bg-orange-500/15 text-orange-400 border-orange-500/30',
  Comedy: 'bg-yellow-500/15 text-yellow-400 border-yellow-500/30',
  Drama: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
  Fantasy: 'bg-purple-500/15 text-purple-400 border-purple-500/30',
  Horror: 'bg-gray-500/15 text-gray-400 border-gray-500/30',
  Mecha: 'bg-blue-500/15 text-blue-400 border-blue-500/30',
  Music: 'bg-pink-500/15 text-pink-400 border-pink-500/30',
  Mystery: 'bg-violet-500/15 text-violet-400 border-violet-500/30',
  Psychological: 'bg-indigo-500/15 text-indigo-400 border-indigo-500/30',
  Romance: 'bg-rose-500/15 text-rose-400 border-rose-500/30',
  'Sci-Fi': 'bg-cyan-500/15 text-cyan-400 border-cyan-500/30',
  'Slice of Life': 'bg-teal-500/15 text-teal-400 border-teal-500/30',
  Sports: 'bg-green-500/15 text-green-400 border-green-500/30',
  Supernatural: 'bg-indigo-500/15 text-indigo-400 border-indigo-500/30',
  Thriller: 'bg-stone-500/15 text-stone-400 border-stone-500/30',
};

interface GenreBadgeProps {
  genre: string;
  clickable?: boolean;
  size?: 'sm' | 'md';
}

export function GenreBadge({ genre, clickable = true, size = 'sm' }: GenreBadgeProps) {
  const colors = GENRE_COLORS[genre] || 'bg-kiro-accent/15 text-kiro-accent-light border-kiro-accent/30';
  const sizeClasses = size === 'sm' ? 'px-2.5 py-0.5 text-[11px]' : 'px-3 py-1 text-xs';
  const baseClasses = `${sizeClasses} rounded-full border font-medium transition-all ${colors}`;

  if (clickable) {
    return (
      <Link
        to={`/search?genres=${encodeURIComponent(genre)}`}
        className={`${baseClasses} hover:scale-105`}
      >
        {genre}
      </Link>
    );
  }

  return <span className={baseClasses}>{genre}</span>;
}
