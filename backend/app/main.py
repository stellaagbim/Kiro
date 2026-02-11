import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.core.config import settings
from app.core.middleware import RequestLoggingMiddleware, CacheControlMiddleware
from app.db.database import init_db
from app.api.routes import auth, anime, watchlist, recommendations

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(name)s] %(levelname)s: %(message)s",
    datefmt="%H:%M:%S",
)
logger = logging.getLogger("kiro")


@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("Starting Kiro v%s", settings.version)
    await init_db()
    logger.info("Database initialized")
    yield
    from app.services.jikan_service import jikan_service
    from app.services.anilist_service import anilist_service
    await jikan_service.close()
    await anilist_service.close()
    logger.info("Shutdown complete")


app = FastAPI(
    title="Kiro",
    description="Anime Intelligence and Tracking Platform",
    version=settings.version,
    lifespan=lifespan,
    docs_url="/api/docs",
    redoc_url="/api/redoc",
    openapi_url="/api/openapi.json",
)

app.add_middleware(CacheControlMiddleware)
app.add_middleware(RequestLoggingMiddleware)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix="/api")
app.include_router(anime.router, prefix="/api")
app.include_router(watchlist.router, prefix="/api")
app.include_router(recommendations.router, prefix="/api")


@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    logger.error("Unhandled error on %s %s: %s", request.method, request.url.path, str(exc))
    return JSONResponse(
        status_code=500,
        content={"detail": "Internal server error. The team has been notified."},
    )


@app.get("/api/health")
async def health_check():
    return {
        "status": "ok",
        "app": "Kiro",
        "version": settings.version,
        "docs": "/api/docs",
    }
