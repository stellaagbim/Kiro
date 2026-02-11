from typing import Optional

from fastapi import APIRouter, Query, HTTPException

from app.services.jikan_service import jikan_service
from app.services.anilist_service import anilist_service

router = APIRouter(prefix="/anime", tags=["anime"])


@router.get("/search")
async def search_anime(
    q: str = Query("", description="Search query"),
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=50),
    genres: Optional[str] = Query(None),
    status: Optional[str] = Query(None),
    season: Optional[str] = Query(None),
    year: Optional[int] = Query(None),
    sort: Optional[str] = Query(None),
    source: str = Query("anilist", description="API source: anilist or jikan"),
):
    try:
        if source == "jikan":
            result = await jikan_service.search_anime(
                query=q,
                page=page,
                limit=limit,
                genres=genres,
                status=status,
                order_by=sort,
            )
        else:
            result = await anilist_service.search_anime(
                search=q if q else None,
                page=page,
                per_page=limit,
                genre=genres,
                season=season,
                season_year=year,
                sort=["TRENDING_DESC"] if not sort else [sort],
            )
        return result
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"Upstream API error: {str(e)}")


@router.get("/trending")
async def get_trending(
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=50),
):
    try:
        return await anilist_service.get_trending(page=page, per_page=limit)
    except Exception:
        return await jikan_service.get_top_anime(page=page, limit=limit, filter_type="airing")


@router.get("/top")
async def get_top_anime(
    page: int = Query(1, ge=1),
    limit: int = Query(25, ge=1, le=50),
    filter_type: str = Query("", description="bypopularity, airing, upcoming, favorite"),
):
    try:
        return await jikan_service.get_top_anime(page=page, limit=limit, filter_type=filter_type)
    except Exception as e:
        raise HTTPException(status_code=502, detail=str(e))


@router.get("/seasonal/{year}/{season}")
async def get_seasonal(
    year: int,
    season: str,
    page: int = Query(1, ge=1),
):
    try:
        return await anilist_service.search_anime(
            season=season, season_year=year, page=page, sort=["POPULARITY_DESC"]
        )
    except Exception:
        return await jikan_service.get_seasonal_anime(year=year, season=season, page=page)


@router.get("/schedules")
async def get_schedules(day: Optional[str] = Query(None)):
    return await jikan_service.get_schedules(day=day)


@router.get("/genres")
async def get_genres():
    return await jikan_service.get_genres()


@router.get("/{anime_id}")
async def get_anime_detail(
    anime_id: int,
    source: str = Query("anilist"),
):
    try:
        if source == "jikan":
            return await jikan_service.get_anime_by_id(anime_id)
        else:
            return await anilist_service.get_anime_by_id(anime_id)
    except Exception as e:
        raise HTTPException(status_code=404, detail=f"Anime not found: {str(e)}")


@router.get("/{anime_id}/characters")
async def get_anime_characters(
    anime_id: int,
    source: str = Query("anilist"),
    page: int = Query(1, ge=1),
):
    """
    Character import endpoint.
    Fetches and normalizes character data from the upstream API.
    """
    try:
        if source == "jikan":
            return await jikan_service.get_anime_characters(anime_id)
        else:
            return await anilist_service.get_anime_characters(anime_id, page=page)
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"Could not fetch characters: {str(e)}")


@router.get("/{anime_id}/recommendations")
async def get_anime_recommendations(anime_id: int):
    try:
        return await jikan_service.get_anime_recommendations(anime_id)
    except Exception as e:
        raise HTTPException(status_code=502, detail=str(e))
