export interface Anime {
  mal_id?: number;
  anilist_id?: number;
  title: string;
  title_english?: string;
  title_japanese?: string;
  synopsis?: string;
  cover_image?: string;
  banner_image?: string;
  trailer_url?: string;
  trailer_id?: string;
  media_type?: string;
  source?: string;
  episodes?: number;
  status?: string;
  airing_start?: string;
  airing_end?: string;
  season?: string;
  season_year?: number;
  score?: number;
  scored_by?: number;
  popularity?: number;
  members?: number;
  trending?: number;
  studio?: string;
  genres?: string[];
  themes?: string[];
  demographics?: string[];
  relations?: AnimeRelation[];
}

export interface AnimeRelation {
  relation: string;
  entries: {
    mal_id?: number;
    anilist_id?: number;
    type?: string;
    name?: string;
  }[];
}

export interface Character {
  mal_id?: number;
  anilist_id?: number;
  name: string;
  name_native?: string;
  role?: string;
  image_url?: string;
  description?: string;
  favorites?: number;
  voice_actors?: VoiceActor[];
}

export interface VoiceActor {
  name?: string;
  language?: string;
  image_url?: string;
}

export interface WatchlistEntry {
  id: number;
  anime_id: number;
  anime?: Anime;
  status: WatchStatus;
  episodes_watched: number;
  personal_rating?: number;
  notes?: string;
  started_at?: string;
  completed_at?: string;
  updated_at?: string;
}

export type WatchStatus = 'plan_to_watch' | 'watching' | 'completed' | 'dropped' | 'on_hold';

export interface User {
  id: number;
  email: string;
  username: string;
  display_name?: string;
  avatar_url?: string;
  bio?: string;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  user: User;
}

export interface Review {
  id: number;
  title?: string;
  content: string;
  rating?: number;
  created_at: string;
}

export interface UserStats {
  total_anime: number;
  total_episodes: number;
  status_breakdown: Record<string, number>;
  average_rating: number;
  completion_rate: number;
}

export interface TasteProfile {
  genres: Record<string, number>;
  studios: Record<string, number>;
  total_episodes: number;
  total_anime: number;
  top_genre?: string;
  top_studio?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    total?: number;
    currentPage?: number;
    lastPage?: number;
    hasNextPage?: boolean;
  };
}

export type Theme = 'dark' | 'cyberpunk' | 'pastel';
