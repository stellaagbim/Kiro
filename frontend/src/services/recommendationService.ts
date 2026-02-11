import type { TasteProfile } from '../types';
import { animeService } from './animeService';

export const recommendationService = {
  async getRecommendations(page = 1) {
    // Without enough user data, just return trending as suggestions
    const trending = await animeService.getTrending(page, 20);
    return {
      data: trending.data,
      method: 'trending',
    };
  },

  async getTasteProfile(): Promise<TasteProfile> {
    // Build from localStorage watchlist
    const raw = localStorage.getItem('kiro_watchlist');
    const entries = raw ? JSON.parse(raw) : [];

    if (entries.length === 0) {
      return {
        genres: {},
        studios: {},
        total_episodes: 0,
        total_anime: 0,
      };
    }

    const genreCounts: Record<string, number> = {};
    const studioCounts: Record<string, number> = {};
    let totalEps = 0;

    for (const e of entries) {
      totalEps += e.episodes_watched || 0;
      if (e.anime_studio) {
        studioCounts[e.anime_studio] = (studioCounts[e.anime_studio] || 0) + 1;
      }
      for (const g of e.anime_genres || []) {
        genreCounts[g] = (genreCounts[g] || 0) + 1;
      }
    }

    const maxGenre = Math.max(...Object.values(genreCounts), 1);
    const genreProfile: Record<string, number> = {};
    for (const [g, c] of Object.entries(genreCounts)) {
      genreProfile[g] = Math.round((c / maxGenre) * 100) / 100;
    }

    const topGenre = Object.entries(genreCounts).sort((a, b) => b[1] - a[1])[0]?.[0];
    const topStudio = Object.entries(studioCounts).sort((a, b) => b[1] - a[1])[0]?.[0];

    return {
      genres: genreProfile,
      studios: studioCounts,
      total_episodes: totalEps,
      total_anime: entries.length,
      top_genre: topGenre,
      top_studio: topStudio,
    };
  },

  async getSimilar(animeId: number, limit = 10) {
    const recs = await animeService.getRecommendations(animeId);
    return { data: recs.slice(0, limit) };
  },
};
