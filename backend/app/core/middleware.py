import time
import logging

from starlette.middleware.base import BaseHTTPMiddleware
from starlette.requests import Request
from starlette.responses import Response

logger = logging.getLogger("kiro")


class RequestLoggingMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next) -> Response:
        start = time.perf_counter()
        response = await call_next(request)
        elapsed = (time.perf_counter() - start) * 1000

        logger.info(
            "%s %s -> %d (%.1fms)",
            request.method,
            request.url.path,
            response.status_code,
            elapsed,
        )

        response.headers["X-Response-Time"] = f"{elapsed:.1f}ms"
        response.headers["X-Powered-By"] = "Kiro"
        return response


class CacheControlMiddleware(BaseHTTPMiddleware):
    """Adds cache-control headers for static-ish API responses."""

    CACHEABLE_PREFIXES = ["/api/anime/trending", "/api/anime/top", "/api/anime/genres"]

    async def dispatch(self, request: Request, call_next) -> Response:
        response = await call_next(request)

        if request.method == "GET":
            for prefix in self.CACHEABLE_PREFIXES:
                if request.url.path.startswith(prefix):
                    response.headers["Cache-Control"] = "public, max-age=300, stale-while-revalidate=600"
                    break

        return response
