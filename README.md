# Kiro

A full-stack anime intelligence and tracking platform built by **Stella Agbim**. Kiro is a personal anime operating system: discovery, character profiles, watchlists, recommendations, and analytics all in one place.

Kiro does not stream anime. It pulls metadata from public APIs (AniList, Jikan/MyAnimeList) and gives you tools to discover, track, and analyze your viewing habits.

## Features

- **Discover** anime through trending, seasonal, and genre-based browsing with a cinematic hero banner
- **Deep-dive** into any title with banner art, embedded YouTube trailers, character profiles, and relation graphs
- **Track** your watchlist with episode-level progress, personal ratings, and notes
- **Get recommendations** powered by content-based filtering and genre similarity
- **Visualize** your stats with radar charts, pie breakdowns, and personalized taste profiles
- **Three themes** built in: Midnight (default), Neon (cyberpunk), and Pastel
- **Offline-ready** with service worker caching and optimized lazy loading
- **Cinematic splash intro** with anime character art on first load

## Tech Stack

### Frontend
- React 18 + TypeScript
- Tailwind CSS with CSS variable-driven theming
- Framer Motion for animations and page transitions
- TanStack Query for server state management
- Zustand for client state (auth, theme)
- Recharts for data visualization (radar charts, pie charts)
- Vite for development and builds

### Backend
- FastAPI (Python)
- PostgreSQL with SQLAlchemy (async)
- Redis for response caching (graceful fallback when unavailable)
- JWT authentication with bcrypt password hashing
- Rate-limited API proxy to AniList GraphQL + Jikan REST

## Project Structure

```
kiro/
  backend/
    app/
      api/routes/      # Auth, anime, watchlist, recommendations endpoints
      core/            # Config, security, caching, rate limiting, middleware
      models/          # SQLAlchemy models (User, Anime, Character, Watchlist)
      services/        # Jikan, AniList, and recommendation engine services
      db/              # Database setup and async session management
    requirements.txt
  frontend/
    src/
      components/      # Reusable UI (cards, charts, layout, common utilities)
      pages/           # Route-level views (Home, Detail, Search, Watchlist, etc.)
      hooks/           # Custom React hooks for anime data fetching
      services/        # API client layer with backend/localStorage fallback
      store/           # Zustand stores (auth, theme)
      styles/          # Tailwind config and CSS variable theme definitions
      types/           # TypeScript interfaces
    public/            # Static assets, favicon, service worker
```

## Getting Started

### Prerequisites
- Python 3.11+
- Node.js 18+
- PostgreSQL
- Redis (optional, caching degrades gracefully)

### Backend

```bash
cd backend
python -m venv venv
venv\Scripts\activate       # macOS/Linux: source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env        # Edit with your database URL
uvicorn app.main:app --reload
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

The frontend dev server proxies `/api` requests to the backend on `localhost:8000`. If the backend is not running, the app still works with direct API calls and localStorage-based auth/watchlist.

### Docker

```bash
docker-compose up --build
```

## API Sources

- **AniList** (GraphQL) - Primary source for anime metadata, characters, trending data, and trailer information
- **Jikan** (REST) - MyAnimeList proxy used for top lists, schedules, and supplementary data

Both sources are rate-limited and cached through the backend proxy. The frontend can also call these APIs directly as a fallback.

## Design

- CSS variable-driven theming allows every color to shift across all three themes
- Every API response is cached to keep the UI feeling instant
- Character data is normalized into a consistent schema regardless of source
- Animations are purposeful: spring transitions, breathing glows, ambient gradient backgrounds
- The splash screen uses real anime character art from AniList CDN

## License

Copyright (c) 2025 Stella Agbim. All rights reserved.
