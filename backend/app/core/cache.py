import json
import hashlib
import logging
from typing import Optional, Any

import redis.asyncio as redis

from app.core.config import settings

logger = logging.getLogger("kiro.cache")

_redis_pool: Optional[redis.Redis] = None
_redis_available: bool = True


async def get_redis() -> Optional[redis.Redis]:
    global _redis_pool, _redis_available
    if not _redis_available:
        return None
    if _redis_pool is None:
        try:
            _redis_pool = redis.from_url(
                settings.redis_url,
                decode_responses=True,
                max_connections=20,
            )
            await _redis_pool.ping()
        except Exception:
            logger.warning("Redis not available, caching disabled")
            _redis_available = False
            _redis_pool = None
            return None
    return _redis_pool


def build_cache_key(prefix: str, *args: Any) -> str:
    raw = f"{prefix}:{':'.join(str(a) for a in args)}"
    return hashlib.md5(raw.encode()).hexdigest()


async def get_cached(key: str) -> Optional[dict]:
    r = await get_redis()
    if r is None:
        return None
    try:
        data = await r.get(key)
        if data:
            return json.loads(data)
    except Exception:
        pass
    return None


async def set_cached(key: str, value: Any, ttl: Optional[int] = None) -> None:
    r = await get_redis()
    if r is None:
        return
    try:
        ttl = ttl or settings.cache_ttl_seconds
        await r.set(key, json.dumps(value, default=str), ex=ttl)
    except Exception:
        pass


async def invalidate_cache(pattern: str) -> None:
    r = await get_redis()
    if r is None:
        return
    try:
        async for key in r.scan_iter(match=pattern):
            await r.delete(key)
    except Exception:
        pass
