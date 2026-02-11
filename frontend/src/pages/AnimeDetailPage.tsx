import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Play, Plus, Star, Clock, Tv, Calendar, Building2, Check } from 'lucide-react';
import { useAnimeDetail, useAnimeCharacters } from '../hooks/useAnime';
import { CharacterGrid } from '../components/characters/CharacterGrid';
import { RelationsGraph } from '../components/anime/RelationsGraph';
import { ScoreRing } from '../components/common/ScoreRing';
import { GenreBadge } from '../components/common/GenreBadge';
import { useAuthStore } from '../store/useAuthStore';
import { watchlistService } from '../services/watchlistService';
import { useState, useRef } from 'react';
import toast from 'react-hot-toast';

export function AnimeDetailPage() {
  const { id } = useParams<{ id: string }>();
  const animeId = parseInt(id || '0');
  const { data: anime, isLoading } = useAnimeDetail(animeId);
  const { data: characters, isLoading: charsLoading } = useAnimeCharacters(animeId);
  const { isAuthenticated } = useAuthStore();
  const existingEntry = watchlistService.isInWatchlist(animeId);
  const [addedToList, setAddedToList] = useState(!!existingEntry);
  const [trailerPlaying, setTrailerPlaying] = useState(false);

  const handleAddToList = async (status: string) => {
    if (!isAuthenticated) {
      toast.error('Sign in first');
      return;
    }
    try {
      await watchlistService.add(animeId, status, anime || undefined);
      setAddedToList(true);
      toast.success('Added to your list');
    } catch (err: any) {
      const msg = err?.response?.data?.detail || 'Failed to add';
      toast.error(msg);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="skeleton h-[350px] rounded-2xl" />
        <div className="skeleton h-8 w-1/3 rounded" />
        <div className="skeleton h-4 w-2/3 rounded" />
      </div>
    );
  }

  if (!anime) {
    return (
      <div className="text-center py-20">
        <p className="text-xl text-kiro-muted">Anime not found</p>
        <Link to="/" className="text-kiro-accent text-sm mt-2 inline-block">
          Back to home
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Banner */}
      <div className="relative h-[300px] md:h-[400px] rounded-2xl overflow-hidden -mx-4 sm:-mx-6">
        {anime.banner_image || anime.cover_image ? (
          <img
            src={anime.banner_image || anime.cover_image}
            alt=""
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-kiro-accent/30 to-kiro-pink/30" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-kiro-bg via-kiro-bg/50 to-transparent" />
      </div>

      {/* Main info */}
      <div className="flex flex-col md:flex-row gap-8 -mt-32 relative z-10">
        {/* Cover */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex-shrink-0"
        >
          <div className="w-[200px] rounded-xl overflow-hidden shadow-2xl border-2 border-kiro-border/50 mx-auto md:mx-0">
            {anime.cover_image ? (
              <img src={anime.cover_image} alt={anime.title} className="w-full aspect-[3/4] object-cover" />
            ) : (
              <div className="w-full aspect-[3/4] bg-kiro-card flex items-center justify-center text-kiro-muted">
                No Cover
              </div>
            )}
          </div>
        </motion.div>

        {/* Details */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="flex-1 min-w-0"
        >
          <h1 className="text-2xl md:text-4xl font-display font-bold leading-tight">
            {anime.title_english || anime.title}
          </h1>
          {anime.title_japanese && (
            <p className="text-sm text-kiro-muted mt-1">{anime.title_japanese}</p>
          )}

          {/* Meta row */}
          <div className="flex flex-wrap items-center gap-3 mt-4">
            {anime.score && <ScoreRing score={anime.score} size={48} strokeWidth={3} />}
            <div className="flex flex-wrap gap-2 text-sm text-kiro-muted">
              {anime.media_type && (
                <span className="flex items-center gap-1">
                  <Tv size={14} />
                  {anime.media_type}
                </span>
              )}
              {anime.episodes && (
                <span className="flex items-center gap-1">
                  <Clock size={14} />
                  {anime.episodes} episodes
                </span>
              )}
              {anime.studio && (
                <span className="flex items-center gap-1">
                  <Building2 size={14} />
                  {anime.studio}
                </span>
              )}
              {anime.season_year && (
                <span className="flex items-center gap-1">
                  <Calendar size={14} />
                  {anime.season} {anime.season_year}
                </span>
              )}
            </div>
          </div>

          {/* Genres */}
          <div className="flex flex-wrap gap-2 mt-4">
            {anime.genres?.map((genre) => (
              <GenreBadge key={genre} genre={genre} size="md" />
            ))}
            {anime.themes?.map((theme) => (
              <span
                key={theme}
                className="px-3 py-1 bg-kiro-card text-kiro-muted text-xs rounded-full border border-kiro-border/50"
              >
                {theme}
              </span>
            ))}
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-3 mt-6">
            {anime.trailer_id && (
              <button
                onClick={() => document.getElementById('trailer-section')?.scrollIntoView({ behavior: 'smooth' })}
                className="flex items-center gap-2 px-5 py-2.5 bg-kiro-accent hover:bg-kiro-accent/80 rounded-lg text-sm font-medium transition-colors"
              >
                <Play size={16} fill="white" />
                Trailer
              </button>
            )}
            {!addedToList ? (
              <div className="relative group">
                <button className="flex items-center gap-2 px-5 py-2.5 bg-kiro-card border border-kiro-border hover:border-kiro-accent/50 rounded-lg text-sm font-medium transition-colors">
                  <Plus size={16} />
                  Add to List
                </button>
                <div className="absolute left-0 top-full mt-1 bg-kiro-surface border border-kiro-border rounded-lg p-1 hidden group-hover:block shadow-xl min-w-[160px] z-10">
                  {['plan_to_watch', 'watching', 'completed'].map((status) => (
                    <button
                      key={status}
                      onClick={() => handleAddToList(status)}
                      className="w-full text-left px-3 py-1.5 text-xs rounded-md hover:bg-kiro-card transition-colors capitalize"
                    >
                      {status.replace(/_/g, ' ')}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <span className="flex items-center gap-2 px-5 py-2.5 bg-kiro-cyan/20 text-kiro-cyan rounded-lg text-sm font-medium">
                <Check size={16} />
                In Your List
              </span>
            )}
          </div>

          {/* Synopsis */}
          {anime.synopsis && (
            <div className="mt-6">
              <h3 className="text-sm font-semibold text-kiro-muted uppercase tracking-wider mb-2">
                Synopsis
              </h3>
              <p className="text-sm leading-relaxed text-kiro-text/85 max-w-3xl">
                {anime.synopsis.replace(/<[^>]*>/g, '')}
              </p>
            </div>
          )}
        </motion.div>
      </div>

      {/* Trailer */}
      {anime.trailer_id && (
        <section id="trailer-section" className="scroll-mt-24">
          <h2 className="text-xl font-display font-semibold mb-4">Trailer</h2>
          <div className="relative aspect-video max-w-3xl rounded-xl overflow-hidden border border-kiro-border bg-black">
            {trailerPlaying ? (
              <iframe
                src={`https://www.youtube.com/embed/${anime.trailer_id}?autoplay=1&rel=0&modestbranding=1`}
                title={`${anime.title} Trailer`}
                className="absolute inset-0 w-full h-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                loading="eager"
              />
            ) : (
              <button
                onClick={() => setTrailerPlaying(true)}
                className="absolute inset-0 w-full h-full group cursor-pointer"
              >
                <img
                  src={`https://img.youtube.com/vi/${anime.trailer_id}/maxresdefault.jpg`}
                  alt={`${anime.title} Trailer`}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = `https://img.youtube.com/vi/${anime.trailer_id}/hqdefault.jpg`;
                  }}
                />
                <div className="absolute inset-0 bg-black/40 group-hover:bg-black/30 transition-colors flex items-center justify-center">
                  <div className="w-16 h-16 md:w-20 md:h-20 rounded-full bg-red-600 group-hover:bg-red-500 transition-colors flex items-center justify-center shadow-2xl">
                    <Play size={28} fill="white" className="ml-1" />
                  </div>
                </div>
              </button>
            )}
          </div>
        </section>
      )}

      {/* Characters */}
      <section>
        <h2 className="text-xl font-display font-semibold mb-4">Characters</h2>
        <CharacterGrid characters={characters || []} isLoading={charsLoading} />
      </section>

      {/* Relations */}
      {anime.relations && anime.relations.length > 0 && (
        <section>
          <RelationsGraph
            relations={anime.relations}
            currentTitle={anime.title_english || anime.title}
          />
        </section>
      )}
    </div>
  );
}
