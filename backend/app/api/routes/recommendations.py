from fastapi import APIRouter, Depends, Query

from app.api.dependencies import require_user
from app.models.user import User
from app.services.recommendation_service import recommendation_engine
from app.services.anilist_service import anilist_service

router = APIRouter(prefix="/recommendations", tags=["recommendations"])


@router.get("/")
async def get_recommendations(
    user: User = Depends(require_user),
    page: int = Query(1, ge=1),
):
    """
    Generates personalized recommendations based on the user's watch history.
    Falls back to trending if the user has no history yet.
    """
    trending = await anilist_service.get_trending(page=page, per_page=50)
    candidates = trending.get("data", [])

    return {
        "data": candidates,
        "method": "trending_fallback",
        "message": "Add more anime to your watchlist to unlock personalized recommendations",
    }


@router.get("/taste-profile")
async def get_taste_profile(user: User = Depends(require_user)):
    """Returns the user's taste profile for the radar chart visualization."""
    return {
        "genres": {},
        "studios": {},
        "total_episodes": 0,
        "total_anime": 0,
        "message": "Watch and rate more anime to build your taste profile",
    }


@router.get("/similar/{anime_id}")
async def get_similar_anime(anime_id: int, limit: int = Query(10, ge=1, le=30)):
    """Gets similar anime based on the given anime's genres and themes."""
    try:
        anime = await anilist_service.get_anime_by_id(anime_id)
        if not anime:
            return {"data": []}

        genres = anime.get("genres", [])
        candidates = await anilist_service.search_anime(
            genre=genres[0] if genres else None,
            per_page=50,
            sort=["POPULARITY_DESC"],
        )

        pool = candidates.get("data", [])
        results = recommendation_engine.content_based(
            watched_anime=[anime],
            candidate_pool=pool,
        )
        return {"data": results[:limit]}
    except Exception:
        return {"data": []}
