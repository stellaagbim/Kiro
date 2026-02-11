import httpx
from typing import Optional, Dict, Any, List

from app.core.config import settings
from app.core.rate_limiter import anilist_limiter
from app.core.cache import get_cached, set_cached, build_cache_key


ANIME_QUERY = """
query ($id: Int, $search: String, $page: Int, $perPage: Int, $sort: [MediaSort], $genre: String, $season: MediaSeason, $seasonYear: Int, $status: MediaStatus) {
  Page(page: $page, perPage: $perPage) {
    pageInfo {
      total
      currentPage
      lastPage
      hasNextPage
    }
    media(id: $id, search: $search, sort: $sort, genre: $genre, season: $season, seasonYear: $seasonYear, status: $status, type: ANIME) {
      id
      idMal
      title {
        romaji
        english
        native
      }
      description(asHtml: false)
      coverImage {
        extraLarge
        large
      }
      bannerImage
      trailer {
        id
        site
      }
      format
      source
      episodes
      status
      startDate {
        year
        month
        day
      }
      endDate {
        year
        month
        day
      }
      season
      seasonYear
      averageScore
      popularity
      trending
      studios(isMain: true) {
        nodes {
          name
        }
      }
      genres
      tags {
        name
        rank
      }
      relations {
        edges {
          relationType
          node {
            id
            idMal
            title {
              romaji
            }
            type
          }
        }
      }
    }
  }
}
"""

CHARACTERS_QUERY = """
query ($id: Int, $page: Int) {
  Media(id: $id, type: ANIME) {
    characters(page: $page, perPage: 25, sort: [ROLE, FAVOURITES_DESC]) {
      pageInfo {
        total
        hasNextPage
      }
      edges {
        role
        node {
          id
          name {
            full
            native
          }
          image {
            large
          }
          description(asHtml: false)
          favourites
        }
        voiceActors(language: JAPANESE) {
          id
          name {
            full
          }
          image {
            large
          }
          language
        }
      }
    }
  }
}
"""

TRENDING_QUERY = """
query ($page: Int, $perPage: Int) {
  Page(page: $page, perPage: $perPage) {
    pageInfo {
      total
      hasNextPage
    }
    media(sort: TRENDING_DESC, type: ANIME) {
      id
      idMal
      title {
        romaji
        english
      }
      coverImage {
        extraLarge
        large
      }
      bannerImage
      episodes
      status
      averageScore
      genres
      season
      seasonYear
      studios(isMain: true) {
        nodes {
          name
        }
      }
    }
  }
}
"""


class AniListService:
    """Handles all communication with the AniList GraphQL API."""

    def __init__(self):
        self.base_url = settings.anilist_base_url
        self.client = httpx.AsyncClient(timeout=15.0)

    async def _query(self, query: str, variables: dict) -> Dict[str, Any]:
        cache_key = build_cache_key("anilist", query[:50], str(variables))
        cached = await get_cached(cache_key)
        if cached:
            return cached

        await anilist_limiter.acquire()
        response = await self.client.post(
            self.base_url,
            json={"query": query, "variables": variables},
        )
        response.raise_for_status()
        data = response.json()
        await set_cached(cache_key, data, ttl=1800)
        return data

    async def get_trending(self, page: int = 1, per_page: int = 20) -> Dict[str, Any]:
        result = await self._query(TRENDING_QUERY, {"page": page, "perPage": per_page})
        page_data = result.get("data", {}).get("Page", {})
        media_list = page_data.get("media", [])
        return {
            "data": [self._normalize_anime(m) for m in media_list],
            "pagination": page_data.get("pageInfo", {}),
        }

    async def search_anime(
        self,
        search: Optional[str] = None,
        page: int = 1,
        per_page: int = 20,
        genre: Optional[str] = None,
        season: Optional[str] = None,
        season_year: Optional[int] = None,
        status: Optional[str] = None,
        sort: Optional[List[str]] = None,
    ) -> Dict[str, Any]:
        variables = {"page": page, "perPage": per_page}
        if search:
            variables["search"] = search
        if genre:
            variables["genre"] = genre
        if season:
            variables["season"] = season.upper()
        if season_year:
            variables["seasonYear"] = season_year
        if status:
            variables["status"] = status.upper()
        if sort:
            variables["sort"] = sort

        result = await self._query(ANIME_QUERY, variables)
        page_data = result.get("data", {}).get("Page", {})
        media_list = page_data.get("media", [])
        return {
            "data": [self._normalize_anime(m) for m in media_list],
            "pagination": page_data.get("pageInfo", {}),
        }

    async def get_anime_by_id(self, anilist_id: int) -> Dict[str, Any]:
        result = await self._query(ANIME_QUERY, {"id": anilist_id, "page": 1, "perPage": 1})
        media_list = result.get("data", {}).get("Page", {}).get("media", [])
        if not media_list:
            return {}
        return self._normalize_anime(media_list[0])

    async def get_anime_characters(self, anilist_id: int, page: int = 1) -> List[Dict[str, Any]]:
        result = await self._query(CHARACTERS_QUERY, {"id": anilist_id, "page": page})
        media = result.get("data", {}).get("Media", {})
        chars = media.get("characters", {}).get("edges", [])
        return [self._normalize_character(c) for c in chars]

    def _normalize_anime(self, raw: Dict[str, Any]) -> Dict[str, Any]:
        title = raw.get("title", {})
        cover = raw.get("coverImage", {})
        studios = raw.get("studios", {}).get("nodes", [])
        start = raw.get("startDate", {})
        end = raw.get("endDate", {})
        trailer = raw.get("trailer", {})
        relations = raw.get("relations", {}).get("edges", [])

        trailer_url = None
        if trailer and trailer.get("site") == "youtube":
            trailer_url = f"https://www.youtube.com/embed/{trailer.get('id')}"

        return {
            "anilist_id": raw.get("id"),
            "mal_id": raw.get("idMal"),
            "title": title.get("romaji", "Unknown"),
            "title_english": title.get("english"),
            "title_japanese": title.get("native"),
            "synopsis": raw.get("description"),
            "cover_image": cover.get("extraLarge") or cover.get("large"),
            "banner_image": raw.get("bannerImage"),
            "trailer_url": trailer_url,
            "media_type": raw.get("format"),
            "source": raw.get("source"),
            "episodes": raw.get("episodes"),
            "status": raw.get("status"),
            "airing_start": f"{start.get('year')}-{start.get('month')}-{start.get('day')}" if start.get("year") else None,
            "airing_end": f"{end.get('year')}-{end.get('month')}-{end.get('day')}" if end.get("year") else None,
            "season": raw.get("season"),
            "season_year": raw.get("seasonYear"),
            "score": (raw.get("averageScore") or 0) / 10.0 if raw.get("averageScore") else None,
            "popularity": raw.get("popularity"),
            "trending": raw.get("trending"),
            "studio": studios[0].get("name") if studios else None,
            "genres": raw.get("genres", []),
            "themes": [t.get("name") for t in raw.get("tags", [])[:10]],
            "relations": [
                {
                    "relation": r.get("relationType"),
                    "entries": [
                        {
                            "anilist_id": r.get("node", {}).get("id"),
                            "mal_id": r.get("node", {}).get("idMal"),
                            "type": r.get("node", {}).get("type"),
                            "name": r.get("node", {}).get("title", {}).get("romaji"),
                        }
                    ],
                }
                for r in relations
            ],
        }

    def _normalize_character(self, raw: Dict[str, Any]) -> Dict[str, Any]:
        node = raw.get("node", {})
        name = node.get("name", {})
        image = node.get("image", {})
        voice_actors = raw.get("voiceActors", [])

        return {
            "anilist_id": node.get("id"),
            "name": name.get("full", "Unknown"),
            "name_native": name.get("native"),
            "role": raw.get("role"),
            "image_url": image.get("large"),
            "description": node.get("description"),
            "favorites": node.get("favourites", 0),
            "voice_actors": [
                {
                    "name": va.get("name", {}).get("full"),
                    "language": va.get("language"),
                    "image_url": va.get("image", {}).get("large"),
                }
                for va in voice_actors
            ],
        }

    async def close(self):
        await self.client.aclose()


anilist_service = AniListService()
