import { useQuery } from '@tanstack/react-query';
import { animeService } from '../services/animeService';

export function useTrending(page = 1) {
  return useQuery({
    queryKey: ['anime', 'trending', page],
    queryFn: () => animeService.getTrending(page),
    staleTime: 5 * 60 * 1000,
  });
}

export function useTopAnime(page = 1, filterType = '') {
  return useQuery({
    queryKey: ['anime', 'top', page, filterType],
    queryFn: () => animeService.getTop(page, 25, filterType),
    staleTime: 5 * 60 * 1000,
  });
}

export function useSeasonalAnime(year: number, season: string, page = 1) {
  return useQuery({
    queryKey: ['anime', 'seasonal', year, season, page],
    queryFn: () => animeService.getSeasonal(year, season, page),
    staleTime: 10 * 60 * 1000,
  });
}

export function useAnimeDetail(id: number, source = 'anilist') {
  return useQuery({
    queryKey: ['anime', 'detail', id, source],
    queryFn: () => animeService.getById(id, source),
    staleTime: 15 * 60 * 1000,
    enabled: !!id,
  });
}

export function useAnimeCharacters(id: number, source = 'anilist') {
  return useQuery({
    queryKey: ['anime', 'characters', id, source],
    queryFn: () => animeService.getCharacters(id, source),
    staleTime: 30 * 60 * 1000,
    enabled: !!id,
  });
}

export function useAnimeSearch(params: {
  q?: string;
  page?: number;
  genres?: string;
  status?: string;
  season?: string;
  year?: number;
  sort?: string;
}) {
  return useQuery({
    queryKey: ['anime', 'search', params],
    queryFn: () => animeService.search(params),
    staleTime: 3 * 60 * 1000,
    enabled: !!(params.q || params.genres || params.season),
  });
}

export function useSchedules(day?: string) {
  return useQuery({
    queryKey: ['anime', 'schedules', day],
    queryFn: () => animeService.getSchedules(day),
    staleTime: 30 * 60 * 1000,
  });
}

export function useGenres() {
  return useQuery({
    queryKey: ['anime', 'genres'],
    queryFn: () => animeService.getGenres(),
    staleTime: 60 * 60 * 1000,
  });
}
