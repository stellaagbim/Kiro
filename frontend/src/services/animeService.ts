import axios from 'axios';
import type { Anime, Character, PaginatedResponse } from '../types';

const ANILIST_URL = 'https://graphql.anilist.co';
const JIKAN_URL = 'https://api.jikan.moe/v4';

// In-memory cache so we don't hammer the APIs
const cache = new Map<string, { data: any; timestamp: number }>();
const CACHE_TTL = 5 * 60 * 1000;

function getCached<T>(key: string): T | null {
  const entry = cache.get(key);
  if (entry && Date.now() - entry.timestamp < CACHE_TTL) {
    return entry.data as T;
  }
  cache.delete(key);
  return null;
}

function setCache(key: string, data: any) {
  cache.set(key, { data, timestamp: Date.now() });
}

// Jikan allows ~3 requests per second
let lastJikanCall = 0;
async function jikanThrottle() {
  const now = Date.now();
  const diff = now - lastJikanCall;
  if (diff < 350) {
    await new Promise((r) => setTimeout(r, 350 - diff));
  }
  lastJikanCall = Date.now();
}

// ---- AniList GraphQL Queries ----

const TRENDING_QUERY = `
query ($page: Int, $perPage: Int) {
  Page(page: $page, perPage: $perPage) {
    pageInfo { total currentPage lastPage hasNextPage }
    media(sort: TRENDING_DESC, type: ANIME) {
      id idMal
      title { romaji english native }
      description(asHtml: false)
      coverImage { extraLarge large }
      bannerImage
      trailer { id site }
      format source episodes status
      season seasonYear averageScore popularity trending
      studios(isMain: true) { nodes { name } }
      genres
      tags { name rank }
      relations { edges { relationType node { id idMal title { romaji } type } } }
    }
  }
}`;

const SEARCH_QUERY = `
query ($page: Int, $perPage: Int, $search: String, $genre: String, $season: MediaSeason, $seasonYear: Int, $status: MediaStatus, $sort: [MediaSort]) {
  Page(page: $page, perPage: $perPage) {
    pageInfo { total currentPage lastPage hasNextPage }
    media(search: $search, genre: $genre, season: $season, seasonYear: $seasonYear, status: $status, sort: $sort, type: ANIME) {
      id idMal
      title { romaji english native }
      description(asHtml: false)
      coverImage { extraLarge large }
      bannerImage
      trailer { id site }
      format source episodes status
      season seasonYear averageScore popularity
      studios(isMain: true) { nodes { name } }
      genres
      tags { name rank }
      relations { edges { relationType node { id idMal title { romaji } type } } }
    }
  }
}`;

const DETAIL_QUERY = `
query ($id: Int) {
  Media(id: $id, type: ANIME) {
    id idMal
    title { romaji english native }
    description(asHtml: false)
    coverImage { extraLarge large }
    bannerImage
    trailer { id site }
    format source episodes status duration
    season seasonYear averageScore meanScore popularity favourites
    startDate { year month day }
    endDate { year month day }
    studios(isMain: true) { nodes { name } }
    genres
    tags { name rank }
    relations { edges { relationType node { id idMal title { romaji } type coverImage { large } } } }
  }
}`;

const CHARACTERS_QUERY = `
query ($id: Int, $page: Int) {
  Media(id: $id, type: ANIME) {
    characters(page: $page, perPage: 25, sort: [ROLE, FAVOURITES_DESC]) {
      pageInfo { total hasNextPage }
      edges {
        role
        node {
          id
          name { full native }
          image { large }
          description(asHtml: false)
          favourites
        }
        voiceActors(language: JAPANESE) {
          id
          name { full }
          image { large }
          language
        }
      }
    }
  }
}`;

// ---- Normalizers ----

function normalizeAnilistAnime(raw: any): Anime {
  const title = raw.title || {};
  const cover = raw.coverImage || {};
  const studios = raw.studios?.nodes || [];
  const trailer = raw.trailer;
  const relations = raw.relations?.edges || [];

  let trailerUrl: string | undefined;
  let trailerId: string | undefined;
  if (trailer?.site === 'youtube' && trailer.id) {
    trailerId = trailer.id;
    trailerUrl = `https://www.youtube.com/watch?v=${trailer.id}`;
  }

  return {
    anilist_id: raw.id,
    mal_id: raw.idMal,
    title: title.romaji || title.english || 'Unknown',
    title_english: title.english,
    title_japanese: title.native,
    synopsis: raw.description,
    cover_image: cover.extraLarge || cover.large,
    banner_image: raw.bannerImage,
    trailer_url: trailerUrl,
    trailer_id: trailerId,
    media_type: raw.format,
    source: raw.source,
    episodes: raw.episodes,
    status: raw.status,
    season: raw.season,
    season_year: raw.seasonYear,
    score: raw.averageScore ? raw.averageScore / 10 : undefined,
    popularity: raw.popularity,
    trending: raw.trending,
    studio: studios[0]?.name,
    genres: raw.genres || [],
    themes: (raw.tags || []).slice(0, 8).map((t: any) => t.name),
    relations: relations.map((r: any) => ({
      relation: r.relationType,
      entries: [
        {
          anilist_id: r.node?.id,
          mal_id: r.node?.idMal,
          type: r.node?.type,
          name: r.node?.title?.romaji,
        },
      ],
    })),
  };
}

function normalizeAnilistCharacter(raw: any): Character {
  const node = raw.node || {};
  const name = node.name || {};
  const image = node.image || {};
  const voiceActors = raw.voiceActors || [];

  return {
    anilist_id: node.id,
    name: name.full || 'Unknown',
    name_native: name.native,
    role: raw.role,
    image_url: image.large,
    description: node.description,
    favorites: node.favourites,
    voice_actors: voiceActors.map((va: any) => ({
      name: va.name?.full,
      language: va.language,
      image_url: va.image?.large,
    })),
  };
}

function normalizeJikanAnime(raw: any): Anime {
  const images = raw.images?.jpg || {};
  const trailer = raw.trailer || {};
  const studios = raw.studios || [];
  const genres = raw.genres || [];
  const themes = raw.themes || [];
  const aired = raw.aired || {};

  const jikanTrailerId = trailer.youtube_id || (trailer.url ? trailer.url.match(/[?&]v=([^&]+)/)?.[1] : undefined);

  return {
    mal_id: raw.mal_id,
    title: raw.title || 'Unknown',
    title_english: raw.title_english,
    title_japanese: raw.title_japanese,
    synopsis: raw.synopsis,
    cover_image: images.large_image_url || images.image_url,
    banner_image: undefined,
    trailer_url: jikanTrailerId ? `https://www.youtube.com/watch?v=${jikanTrailerId}` : trailer.url,
    trailer_id: jikanTrailerId,
    media_type: raw.type,
    source: raw.source,
    episodes: raw.episodes,
    status: raw.status,
    airing_start: aired.from,
    airing_end: aired.to,
    season: raw.season,
    season_year: raw.year,
    score: raw.score,
    scored_by: raw.scored_by,
    popularity: raw.popularity,
    members: raw.members,
    studio: studios[0]?.name,
    genres: genres.map((g: any) => g.name),
    themes: themes.map((t: any) => t.name),
  };
}

// ---- AniList helper ----

async function anilistQuery(query: string, variables: any): Promise<any> {
  const cacheKey = `al:${JSON.stringify(variables)}`;
  const cached = getCached(cacheKey);
  if (cached) return cached;

  const { data } = await axios.post(
    ANILIST_URL,
    { query, variables },
    { headers: { 'Content-Type': 'application/json', Accept: 'application/json' } }
  );

  setCache(cacheKey, data.data);
  return data.data;
}

// ---- Exported service (calls APIs directly, no backend needed) ----

export const animeService = {
  async getTrending(page = 1, limit = 20): Promise<PaginatedResponse<Anime>> {
    const result = await anilistQuery(TRENDING_QUERY, { page, perPage: limit });
    const pageData = result.Page;
    return {
      data: (pageData.media || []).map(normalizeAnilistAnime),
      pagination: pageData.pageInfo,
    };
  },

  async getTop(page = 1, limit = 25, filterType = ''): Promise<PaginatedResponse<Anime>> {
    await jikanThrottle();
    const cacheKey = `jk:top:${page}:${filterType}`;
    const cached = getCached<PaginatedResponse<Anime>>(cacheKey);
    if (cached) return cached;

    const params: any = { page, limit };
    if (filterType) params.filter = filterType;
    const { data } = await axios.get(`${JIKAN_URL}/top/anime`, { params });
    const result: PaginatedResponse<Anime> = {
      data: (data.data || []).map(normalizeJikanAnime),
      pagination: data.pagination || {},
    };
    setCache(cacheKey, result);
    return result;
  },

  async getSeasonal(year: number, season: string, page = 1): Promise<PaginatedResponse<Anime>> {
    const result = await anilistQuery(SEARCH_QUERY, {
      page,
      perPage: 20,
      season: season.toUpperCase(),
      seasonYear: year,
      sort: ['POPULARITY_DESC'],
    });
    const pageData = result.Page;
    return {
      data: (pageData.media || []).map(normalizeAnilistAnime),
      pagination: pageData.pageInfo,
    };
  },

  async search(params: {
    q?: string;
    page?: number;
    limit?: number;
    genres?: string;
    status?: string;
    season?: string;
    year?: number;
    sort?: string;
    source?: string;
  }): Promise<PaginatedResponse<Anime>> {
    const variables: any = {
      page: params.page || 1,
      perPage: params.limit || 20,
    };
    if (params.q) variables.search = params.q;
    if (params.genres) variables.genre = params.genres;
    if (params.season) variables.season = params.season.toUpperCase();
    if (params.year) variables.seasonYear = params.year;
    if (params.status) variables.status = params.status;
    if (params.sort) variables.sort = [params.sort];
    else variables.sort = ['TRENDING_DESC'];

    const result = await anilistQuery(SEARCH_QUERY, variables);
    const pageData = result.Page;
    return {
      data: (pageData.media || []).map(normalizeAnilistAnime),
      pagination: pageData.pageInfo,
    };
  },

  async getById(id: number, _source = 'anilist'): Promise<Anime> {
    const result = await anilistQuery(DETAIL_QUERY, { id });
    return normalizeAnilistAnime(result.Media);
  },

  async getCharacters(id: number, _source = 'anilist', page = 1): Promise<Character[]> {
    const result = await anilistQuery(CHARACTERS_QUERY, { id, page });
    const edges = result.Media?.characters?.edges || [];
    return edges.map(normalizeAnilistCharacter);
  },

  async getRecommendations(id: number) {
    await jikanThrottle();
    const cacheKey = `jk:recs:${id}`;
    const cached = getCached(cacheKey);
    if (cached) return cached;

    try {
      const { data } = await axios.get(`${JIKAN_URL}/anime/${id}/recommendations`);
      const recs = (data.data || []).slice(0, 15).map((r: any) => ({
        mal_id: r.entry?.mal_id,
        title: r.entry?.title,
        image: r.entry?.images?.jpg?.large_image_url,
        votes: r.votes,
      }));
      setCache(cacheKey, recs);
      return recs;
    } catch {
      return [];
    }
  },

  async getSchedules(day?: string) {
    await jikanThrottle();
    const params: any = {};
    if (day) params.filter = day;
    const { data } = await axios.get(`${JIKAN_URL}/schedules`, { params });
    return {
      data: (data.data || []).map(normalizeJikanAnime),
      pagination: data.pagination || {},
    };
  },

  async getGenres() {
    await jikanThrottle();
    const cacheKey = 'jk:genres';
    const cached = getCached(cacheKey);
    if (cached) return cached;

    const { data } = await axios.get(`${JIKAN_URL}/genres/anime`);
    setCache(cacheKey, data.data);
    return data.data;
  },
};
