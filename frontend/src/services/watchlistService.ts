import type { UserStats, Anime } from '../types';

const STORAGE_KEY = 'kiro_watchlist';

export interface StoredEntry {
  id: number;
  anime_id: number;
  anime_title: string;
  anime_cover: string;
  anime_episodes: number | null;
  anime_genres: string[];
  anime_studio: string;
  status: string;
  episodes_watched: number;
  personal_rating: number | null;
  notes: string;
  started_at: string | null;
  completed_at: string | null;
  updated_at: string;
}

function loadEntries(): StoredEntry[] {
  const raw = localStorage.getItem(STORAGE_KEY);
  return raw ? JSON.parse(raw) : [];
}

function saveEntries(entries: StoredEntry[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
}

export const watchlistService = {
  async getAll(status?: string, page = 1, limit = 50) {
    let entries = loadEntries();
    if (status) {
      entries = entries.filter((e) => e.status === status);
    }
    entries.sort(
      (a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
    );
    const start = (page - 1) * limit;
    return {
      data: entries.slice(start, start + limit),
      total: entries.length,
      page,
    };
  },

  async add(animeId: number, status = 'plan_to_watch', anime?: Anime) {
    const entries = loadEntries();
    const exists = entries.find((e) => e.anime_id === animeId);
    if (exists) {
      throw { response: { data: { detail: 'Already in your list' } } };
    }

    const now = new Date().toISOString();
    const entry: StoredEntry = {
      id: Date.now(),
      anime_id: animeId,
      anime_title: anime?.title_english || anime?.title || '',
      anime_cover: anime?.cover_image || '',
      anime_episodes: anime?.episodes || null,
      anime_genres: anime?.genres || [],
      anime_studio: anime?.studio || '',
      status,
      episodes_watched: 0,
      personal_rating: null,
      notes: '',
      started_at: status === 'watching' ? now : null,
      completed_at: status === 'completed' ? now : null,
      updated_at: now,
    };

    entries.push(entry);
    saveEntries(entries);
    return entry;
  },

  async update(entryId: number, updates: Partial<StoredEntry>) {
    const entries = loadEntries();
    const idx = entries.findIndex((e) => e.id === entryId);
    if (idx === -1) throw new Error('Not found');

    const now = new Date().toISOString();
    entries[idx] = { ...entries[idx], ...updates, updated_at: now };

    if (updates.status === 'watching' && !entries[idx].started_at) {
      entries[idx].started_at = now;
    }
    if (updates.status === 'completed') {
      entries[idx].completed_at = now;
    }

    saveEntries(entries);
    return entries[idx];
  },

  async remove(entryId: number) {
    const entries = loadEntries().filter((e) => e.id !== entryId);
    saveEntries(entries);
  },

  async getStats(): Promise<UserStats> {
    const entries = loadEntries();
    const statusBreakdown: Record<string, number> = {};
    let totalEpisodes = 0;
    const ratings: number[] = [];

    for (const e of entries) {
      statusBreakdown[e.status] = (statusBreakdown[e.status] || 0) + 1;
      totalEpisodes += e.episodes_watched || 0;
      if (e.personal_rating) ratings.push(e.personal_rating);
    }

    const avg = ratings.length > 0
      ? ratings.reduce((a, b) => a + b, 0) / ratings.length
      : 0;

    return {
      total_anime: entries.length,
      total_episodes: totalEpisodes,
      status_breakdown: statusBreakdown,
      average_rating: Math.round(avg * 100) / 100,
      completion_rate: entries.length > 0
        ? Math.round(((statusBreakdown['completed'] || 0) / entries.length) * 1000) / 10
        : 0,
    };
  },

  isInWatchlist(animeId: number): StoredEntry | undefined {
    return loadEntries().find((e) => e.anime_id === animeId);
  },

  async createReview() {
    return { id: Date.now() };
  },

  async getReviews() {
    return [];
  },
};
