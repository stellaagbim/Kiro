import asyncio
import time
from collections import deque
from typing import Deque, Tuple

from app.core.config import settings


class RateLimiter:
    """
    Token-bucket style rate limiter for external API calls.
    Prevents hammering Jikan/AniList with too many requests.
    """

    def __init__(
        self,
        max_calls: int = settings.rate_limit_calls,
        period: float = settings.rate_limit_period,
    ):
        self.max_calls = max_calls
        self.period = period
        self._timestamps: Deque[float] = deque()
        self._lock = asyncio.Lock()

    async def acquire(self) -> None:
        async with self._lock:
            now = time.monotonic()

            while self._timestamps and (now - self._timestamps[0]) > self.period:
                self._timestamps.popleft()

            if len(self._timestamps) >= self.max_calls:
                sleep_time = self.period - (now - self._timestamps[0])
                if sleep_time > 0:
                    await asyncio.sleep(sleep_time)

            self._timestamps.append(time.monotonic())


jikan_limiter = RateLimiter(max_calls=3, period=1.0)
anilist_limiter = RateLimiter(max_calls=30, period=60.0)
