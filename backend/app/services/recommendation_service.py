import math
from typing import List, Dict, Any, Optional
from collections import Counter


class RecommendationEngine:
    """
    Multi-phase recommendation engine.
    Phase 1: Rule-based genre/studio matching
    Phase 2: Content-based cosine similarity over genre+theme vectors
    Phase 3: Collaborative filtering (stub for user-behavior data)
    """

    ALL_GENRES = [
        "Action", "Adventure", "Comedy", "Drama", "Fantasy", "Horror",
        "Mystery", "Romance", "Sci-Fi", "Slice of Life", "Sports",
        "Supernatural", "Thriller", "Mecha", "Music", "Psychological",
        "Ecchi", "Shounen", "Shoujo", "Seinen", "Josei", "Isekai",
    ]

    def __init__(self):
        self._genre_index = {g: i for i, g in enumerate(self.ALL_GENRES)}

    def rule_based(
        self, user_genres: List[str], user_studios: List[str], candidate_pool: List[Dict[str, Any]]
    ) -> List[Dict[str, Any]]:
        """Phase 1: Simple overlap scoring."""
        scored = []
        genre_set = set(user_genres)
        studio_set = set(user_studios)

        for anime in candidate_pool:
            anime_genres = set(anime.get("genres", []))
            anime_studio = anime.get("studio", "")
            genre_overlap = len(genre_set & anime_genres)
            studio_bonus = 2 if anime_studio in studio_set else 0
            score = genre_overlap + studio_bonus
            if score > 0:
                scored.append({**anime, "_rec_score": score})

        scored.sort(key=lambda x: x["_rec_score"], reverse=True)
        return scored[:50]

    def _vectorize(self, genres: List[str], themes: List[str]) -> List[float]:
        vec = [0.0] * len(self.ALL_GENRES)
        for g in genres:
            idx = self._genre_index.get(g)
            if idx is not None:
                vec[idx] = 1.0
        for t in themes:
            idx = self._genre_index.get(t)
            if idx is not None:
                vec[idx] = 0.7
        return vec

    def _cosine_sim(self, a: List[float], b: List[float]) -> float:
        dot = sum(x * y for x, y in zip(a, b))
        mag_a = math.sqrt(sum(x * x for x in a))
        mag_b = math.sqrt(sum(x * x for x in b))
        if mag_a == 0 or mag_b == 0:
            return 0.0
        return dot / (mag_a * mag_b)

    def content_based(
        self,
        watched_anime: List[Dict[str, Any]],
        candidate_pool: List[Dict[str, Any]],
    ) -> List[Dict[str, Any]]:
        """Phase 2: Cosine similarity over genre/theme vectors."""
        if not watched_anime:
            return []

        all_genres = []
        all_themes = []
        for a in watched_anime:
            all_genres.extend(a.get("genres", []))
            all_themes.extend(a.get("themes", []))

        genre_counts = Counter(all_genres)
        theme_counts = Counter(all_themes)

        profile_genres = [g for g, _ in genre_counts.most_common(8)]
        profile_themes = [t for t, _ in theme_counts.most_common(5)]
        user_vec = self._vectorize(profile_genres, profile_themes)

        watched_ids = {a.get("mal_id") or a.get("anilist_id") for a in watched_anime}
        scored = []

        for anime in candidate_pool:
            anime_id = anime.get("mal_id") or anime.get("anilist_id")
            if anime_id in watched_ids:
                continue
            anime_vec = self._vectorize(
                anime.get("genres", []),
                anime.get("themes", []),
            )
            sim = self._cosine_sim(user_vec, anime_vec)
            if sim > 0.1:
                scored.append({**anime, "_rec_score": round(sim, 4)})

        scored.sort(key=lambda x: x["_rec_score"], reverse=True)
        return scored[:50]

    def build_taste_profile(self, watched_anime: List[Dict[str, Any]]) -> Dict[str, Any]:
        """Builds the user taste profile for the radar chart."""
        if not watched_anime:
            return {"genres": {}, "studios": {}, "total_episodes": 0}

        all_genres = []
        all_studios = []
        total_eps = 0

        for a in watched_anime:
            all_genres.extend(a.get("genres", []))
            studio = a.get("studio")
            if studio:
                all_studios.append(studio)
            total_eps += a.get("episodes", 0) or 0

        genre_counts = Counter(all_genres)
        studio_counts = Counter(all_studios)

        max_genre = max(genre_counts.values()) if genre_counts else 1
        genre_profile = {
            g: round(count / max_genre, 2)
            for g, count in genre_counts.most_common(12)
        }

        return {
            "genres": genre_profile,
            "studios": dict(studio_counts.most_common(10)),
            "total_episodes": total_eps,
            "total_anime": len(watched_anime),
            "top_genre": genre_counts.most_common(1)[0][0] if genre_counts else None,
            "top_studio": studio_counts.most_common(1)[0][0] if studio_counts else None,
        }


recommendation_engine = RecommendationEngine()
