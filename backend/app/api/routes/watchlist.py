from typing import Optional
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, Query, status
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, delete

from app.api.dependencies import require_user
from app.db.database import get_db
from app.models.user import User
from app.models.watchlist import WatchlistEntry, Review

router = APIRouter(prefix="/watchlist", tags=["watchlist"])


class WatchlistCreateRequest(BaseModel):
    anime_id: int
    status: str = "plan_to_watch"
    episodes_watched: int = 0
    personal_rating: Optional[float] = None
    notes: Optional[str] = None


class WatchlistUpdateRequest(BaseModel):
    status: Optional[str] = None
    episodes_watched: Optional[int] = None
    personal_rating: Optional[float] = None
    notes: Optional[str] = None


class ReviewCreateRequest(BaseModel):
    anime_id: int
    title: Optional[str] = None
    content: str
    rating: Optional[float] = None


@router.get("/")
async def get_watchlist(
    status_filter: Optional[str] = Query(None, alias="status"),
    page: int = Query(1, ge=1),
    limit: int = Query(50, ge=1, le=100),
    user: User = Depends(require_user),
    db: AsyncSession = Depends(get_db),
):
    query = select(WatchlistEntry).where(WatchlistEntry.user_id == user.id)
    if status_filter:
        query = query.where(WatchlistEntry.status == status_filter)
    query = query.order_by(WatchlistEntry.updated_at.desc())
    query = query.offset((page - 1) * limit).limit(limit)

    result = await db.execute(query)
    entries = result.scalars().all()

    count_q = select(func.count(WatchlistEntry.id)).where(WatchlistEntry.user_id == user.id)
    if status_filter:
        count_q = count_q.where(WatchlistEntry.status == status_filter)
    total = (await db.execute(count_q)).scalar() or 0

    return {
        "data": [
            {
                "id": e.id,
                "anime_id": e.anime_id,
                "status": e.status,
                "episodes_watched": e.episodes_watched,
                "personal_rating": e.personal_rating,
                "notes": e.notes,
                "started_at": e.started_at,
                "completed_at": e.completed_at,
                "updated_at": e.updated_at,
            }
            for e in entries
        ],
        "total": total,
        "page": page,
    }


@router.post("/", status_code=status.HTTP_201_CREATED)
async def add_to_watchlist(
    body: WatchlistCreateRequest,
    user: User = Depends(require_user),
    db: AsyncSession = Depends(get_db),
):
    existing = await db.execute(
        select(WatchlistEntry).where(
            WatchlistEntry.user_id == user.id,
            WatchlistEntry.anime_id == body.anime_id,
        )
    )
    if existing.scalar_one_or_none():
        raise HTTPException(status_code=409, detail="Already in watchlist")

    entry = WatchlistEntry(
        user_id=user.id,
        anime_id=body.anime_id,
        status=body.status,
        episodes_watched=body.episodes_watched,
        personal_rating=body.personal_rating,
        notes=body.notes,
    )
    if body.status == "watching":
        entry.started_at = datetime.now(timezone.utc)
    if body.status == "completed":
        entry.completed_at = datetime.now(timezone.utc)

    db.add(entry)
    await db.flush()
    await db.refresh(entry)
    return {"id": entry.id, "status": entry.status, "anime_id": entry.anime_id}


@router.patch("/{entry_id}")
async def update_watchlist_entry(
    entry_id: int,
    body: WatchlistUpdateRequest,
    user: User = Depends(require_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(WatchlistEntry).where(
            WatchlistEntry.id == entry_id,
            WatchlistEntry.user_id == user.id,
        )
    )
    entry = result.scalar_one_or_none()
    if not entry:
        raise HTTPException(status_code=404, detail="Entry not found")

    if body.status is not None:
        entry.status = body.status
        if body.status == "watching" and not entry.started_at:
            entry.started_at = datetime.now(timezone.utc)
        if body.status == "completed":
            entry.completed_at = datetime.now(timezone.utc)
    if body.episodes_watched is not None:
        entry.episodes_watched = body.episodes_watched
    if body.personal_rating is not None:
        entry.personal_rating = body.personal_rating
    if body.notes is not None:
        entry.notes = body.notes

    await db.flush()
    return {"id": entry.id, "status": entry.status, "episodes_watched": entry.episodes_watched}


@router.delete("/{entry_id}", status_code=status.HTTP_204_NO_CONTENT)
async def remove_from_watchlist(
    entry_id: int,
    user: User = Depends(require_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(WatchlistEntry).where(
            WatchlistEntry.id == entry_id,
            WatchlistEntry.user_id == user.id,
        )
    )
    entry = result.scalar_one_or_none()
    if not entry:
        raise HTTPException(status_code=404, detail="Entry not found")
    await db.delete(entry)


@router.get("/stats")
async def get_user_stats(
    user: User = Depends(require_user),
    db: AsyncSession = Depends(get_db),
):
    entries = await db.execute(
        select(WatchlistEntry).where(WatchlistEntry.user_id == user.id)
    )
    all_entries = entries.scalars().all()

    status_counts = {}
    total_episodes = 0
    ratings = []

    for e in all_entries:
        status_counts[e.status] = status_counts.get(e.status, 0) + 1
        total_episodes += e.episodes_watched or 0
        if e.personal_rating:
            ratings.append(e.personal_rating)

    avg_rating = sum(ratings) / len(ratings) if ratings else 0

    return {
        "total_anime": len(all_entries),
        "total_episodes": total_episodes,
        "status_breakdown": status_counts,
        "average_rating": round(avg_rating, 2),
        "completion_rate": round(
            status_counts.get("completed", 0) / max(len(all_entries), 1) * 100, 1
        ),
    }


@router.post("/reviews", status_code=status.HTTP_201_CREATED)
async def create_review(
    body: ReviewCreateRequest,
    user: User = Depends(require_user),
    db: AsyncSession = Depends(get_db),
):
    review = Review(
        user_id=user.id,
        anime_id=body.anime_id,
        title=body.title,
        content=body.content,
        rating=body.rating,
    )
    db.add(review)
    await db.flush()
    await db.refresh(review)
    return {"id": review.id, "anime_id": review.anime_id}


@router.get("/reviews/{anime_id}")
async def get_reviews(
    anime_id: int,
    page: int = Query(1, ge=1),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(Review)
        .where(Review.anime_id == anime_id)
        .order_by(Review.created_at.desc())
        .offset((page - 1) * 20)
        .limit(20)
    )
    reviews = result.scalars().all()
    return [
        {
            "id": r.id,
            "title": r.title,
            "content": r.content,
            "rating": r.rating,
            "created_at": r.created_at,
        }
        for r in reviews
    ]
