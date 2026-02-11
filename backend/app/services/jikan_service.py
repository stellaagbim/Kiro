import httpx
from typing import Optional, List, Dict, Any

from app.core.config import settings
from app.core.rate_limiter import jikan_limiter
from app.core.cache import get_cached, set_cached, build_cache_key


class JikanService:
    """Handles all communication with the Jikan (MyAnimeList) API."""

    def __init__(self):
        self.base_url = settings.jikan_base_url
        self.client = httpx.AsyncClient(timeout=15.0)

    async def _get(self, endpoint: str, params: Optional[dict] = None) -> Dict[str, Any]:
        cache_key = build_cache_key("jikan", endpoint, str(params or {}))
        cached = await get_cached(cache_key)
        if cached:
            return cached

        await jikan_limiter.acquire()
        url = f"{self.base_url}{endpoint}"
        response = await self.client.get(url, params=params)
        response.raise_for_status()
        data = response.json()
        await set_cached(cache_key, data, ttl=1800)
        return data

    async def get_anime_by_id(self, mal_id: int) -> Dict[str, Any]:
        result = await self._get(f"/anime/{mal_id}/full")
        return self._normalize_anime(result.get("data", {}))

    async def search_anime(
        self,
        query: str,
        page: int = 1,
        limit: int = 25,
        genres: Optional[str] = None,
        status: Optional[str] = None,
        rating: Optional[str] = None,
        order_by: Optional[str] = None,
        sort: Optional[str] = None,
        min_score: Optional[float] = None,
        max_score: Optional[float] = None,
    ) -> Dict[str, Any]:
        params = {"q": query, "page": page, "limit": limit}
        if genres:
            params["genres"] = genres
        if status:
            params["status"] = status
        if rating:
            params["rating"] = rating
        if order_by:
            params["order_by"] = order_by
        if sort:
            params["sort"] = sort
        if min_score is not None:
            params["min_score"] = min_score
        if max_score is not None:
            params["max_score"] = max_score

        result = await self._get("/anime", params=params)
        anime_list = [self._normalize_anime(a) for a in result.get("data", [])]
        pagination = result.get("pagination", {})
        return {"data": anime_list, "pagination": pagination}

    async def get_top_anime(self, page: int = 1, limit: int = 25, filter_type: str = "") -> Dict[str, Any]:
        params = {"page": page, "limit": limit}
        if filter_type:
            params["filter"] = filter_type
        result = await self._get("/top/anime", params=params)
        anime_list = [self._normalize_anime(a) for a in result.get("data", [])]
        return {"data": anime_list, "pagination": result.get("pagination", {})}

    async def get_seasonal_anime(
        self, year: int, season: str, page: int = 1
    ) -> Dict[str, Any]:
        result = await self._get(f"/seasons/{year}/{season}", params={"page": page})
        anime_list = [self._normalize_anime(a) for a in result.get("data", [])]
        return {"data": anime_list, "pagination": result.get("pagination", {})}

    async def get_anime_characters(self, mal_id: int) -> List[Dict[str, Any]]:
        """
        This is the character import pipeline entry point.
        Fetches character data from Jikan and normalizes it into our schema.
        """
        result = await self._get(f"/anime/{mal_id}/characters")
        characters_raw = result.get("data", [])
        return [self._normalize_character(c, mal_id) for c in characters_raw]

    async def get_anime_recommendations(self, mal_id: int) -> List[Dict[str, Any]]:
        result = await self._get(f"/anime/{mal_id}/recommendations")
        recs = result.get("data", [])
        return [
            {
                "mal_id": r.get("entry", {}).get("mal_id"),
                "title": r.get("entry", {}).get("title"),
                "image": r.get("entry", {}).get("images", {}).get("jpg", {}).get("large_image_url"),
                "votes": r.get("votes", 0),
            }
            for r in recs[:20]
        ]

    async def get_genres(self) -> List[Dict[str, Any]]:
        result = await self._get("/genres/anime")
        return result.get("data", [])

    async def get_schedules(self, day: Optional[str] = None) -> Dict[str, Any]:
        params = {}
        if day:
            params["filter"] = day
        result = await self._get("/schedules", params=params)
        anime_list = [self._normalize_anime(a) for a in result.get("data", [])]
        return {"data": anime_list, "pagination": result.get("pagination", {})}

    def _normalize_anime(self, raw: Dict[str, Any]) -> Dict[str, Any]:
        images = raw.get("images", {})
        jpg = images.get("jpg", {})
        trailer = raw.get("trailer", {})
        studios = raw.get("studios", [])
        genres = raw.get("genres", [])
        themes = raw.get("themes", [])
        demographics = raw.get("demographics", [])
        relations = raw.get("relations", [])

        aired = raw.get("aired", {})

        return {
            "mal_id": raw.get("mal_id"),
            "title": raw.get("title", "Unknown"),
            "title_english": raw.get("title_english"),
            "title_japanese": raw.get("title_japanese"),
            "synopsis": raw.get("synopsis"),
            "cover_image": jpg.get("large_image_url") or jpg.get("image_url"),
            "banner_image": None,
            "trailer_url": trailer.get("embed_url"),
            "media_type": raw.get("type"),
            "source": raw.get("source"),
            "episodes": raw.get("episodes"),
            "status": raw.get("status"),
            "airing_start": aired.get("from"),
            "airing_end": aired.get("to"),
            "season": raw.get("season"),
            "season_year": raw.get("year"),
            "score": raw.get("score"),
            "scored_by": raw.get("scored_by"),
            "popularity": raw.get("popularity"),
            "members": raw.get("members"),
            "studio": studios[0].get("name") if studios else None,
            "genres": [g.get("name") for g in genres],
            "themes": [t.get("name") for t in themes],
            "demographics": [d.get("name") for d in demographics],
            "relations": [
                {
                    "relation": rel.get("relation"),
                    "entries": [
                        {
                            "mal_id": e.get("mal_id"),
                            "type": e.get("type"),
                            "name": e.get("name"),
                        }
                        for e in rel.get("entry", [])
                    ],
                }
                for rel in relations
            ],
        }

    def _normalize_character(self, raw: Dict[str, Any], anime_mal_id: int) -> Dict[str, Any]:
        char = raw.get("character", {})
        images = char.get("images", {})
        jpg = images.get("jpg", {})
        voice_actors = raw.get("voice_actors", [])

        return {
            "mal_id": char.get("mal_id"),
            "anime_mal_id": anime_mal_id,
            "name": char.get("name", "Unknown"),
            "role": raw.get("role"),
            "image_url": jpg.get("image_url"),
            "favorites": raw.get("favorites", 0),
            "voice_actors": [
                {
                    "name": va.get("person", {}).get("name"),
                    "language": va.get("language"),
                    "image_url": va.get("person", {}).get("images", {}).get("jpg", {}).get("image_url"),
                }
                for va in voice_actors
            ],
        }

    async def close(self):
        await self.client.aclose()


jikan_service = JikanService()
