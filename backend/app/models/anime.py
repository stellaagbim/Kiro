from datetime import datetime, timezone
from typing import Optional, List

from sqlalchemy import String, Integer, Float, Text, DateTime, JSON, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.database import Base


class Anime(Base):
    __tablename__ = "anime"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    mal_id: Mapped[Optional[int]] = mapped_column(Integer, unique=True, index=True, nullable=True)
    anilist_id: Mapped[Optional[int]] = mapped_column(Integer, unique=True, index=True, nullable=True)
    title: Mapped[str] = mapped_column(String(500), nullable=False, index=True)
    title_english: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)
    title_japanese: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)
    synopsis: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    cover_image: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    banner_image: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    trailer_url: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    media_type: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
    source: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
    episodes: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    status: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
    airing_start: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
    airing_end: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
    season: Mapped[Optional[str]] = mapped_column(String(20), nullable=True)
    season_year: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    score: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    scored_by: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    popularity: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    members: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    studio: Mapped[Optional[str]] = mapped_column(String(200), nullable=True)
    genres: Mapped[Optional[dict]] = mapped_column(JSON, nullable=True)
    themes: Mapped[Optional[dict]] = mapped_column(JSON, nullable=True)
    demographics: Mapped[Optional[dict]] = mapped_column(JSON, nullable=True)
    relations: Mapped[Optional[dict]] = mapped_column(JSON, nullable=True)
    fetched_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(timezone.utc)
    )

    characters = relationship("Character", back_populates="anime", lazy="selectin")
    watchlist_entries = relationship("WatchlistEntry", back_populates="anime", lazy="selectin")
    reviews = relationship("Review", back_populates="anime", lazy="selectin")


class Character(Base):
    __tablename__ = "characters"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    mal_id: Mapped[Optional[int]] = mapped_column(Integer, index=True, nullable=True)
    anilist_id: Mapped[Optional[int]] = mapped_column(Integer, index=True, nullable=True)
    anime_id: Mapped[int] = mapped_column(ForeignKey("anime.id"), nullable=False)
    name: Mapped[str] = mapped_column(String(300), nullable=False)
    name_native: Mapped[Optional[str]] = mapped_column(String(300), nullable=True)
    role: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
    image_url: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    voice_actors: Mapped[Optional[dict]] = mapped_column(JSON, nullable=True)
    favorites: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)

    anime = relationship("Anime", back_populates="characters")


class AnimeRelation(Base):
    __tablename__ = "anime_relations"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    source_anime_id: Mapped[int] = mapped_column(ForeignKey("anime.id"), nullable=False)
    target_mal_id: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    target_title: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)
    relation_type: Mapped[str] = mapped_column(String(50), nullable=False)
