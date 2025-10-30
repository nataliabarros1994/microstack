import redis.asyncio as redis
from fastapi import HTTPException, Request, status
import os
from datetime import datetime

class RateLimiter:
    def __init__(self):
        redis_url = os.getenv("REDIS_URL", "redis://localhost:6380")
        self.redis = redis.from_url(redis_url, encoding="utf-8", decode_responses=True)
        self.limit = int(os.getenv("RATE_LIMIT_PER_IP", 100))
        self.window = int(os.getenv("RATE_LIMIT_WINDOW_SECONDS", 3600))

    async def check_rate_limit(self, ip_address: str) -> bool:
        """Check if IP address is within rate limit"""
        key = f"rate_limit:{ip_address}"

        try:
            # Get current count
            count = await self.redis.get(key)

            if count is None:
                # First request from this IP
                await self.redis.setex(key, self.window, 1)
                return True

            count = int(count)

            if count >= self.limit:
                return False

            # Increment counter
            await self.redis.incr(key)
            return True

        except Exception as e:
            # If Redis fails, allow the request
            print(f"Rate limit check failed: {e}")
            return True

    async def get_remaining(self, ip_address: str) -> int:
        """Get remaining requests for IP address"""
        key = f"rate_limit:{ip_address}"

        try:
            count = await self.redis.get(key)
            if count is None:
                return self.limit

            return max(0, self.limit - int(count))

        except Exception:
            return self.limit

    async def reset(self, ip_address: str):
        """Reset rate limit for IP address"""
        key = f"rate_limit:{ip_address}"
        await self.redis.delete(key)

rate_limiter = RateLimiter()

async def check_rate_limit_middleware(request: Request):
    """Middleware to check rate limits"""
    ip_address = request.client.host

    is_allowed = await rate_limiter.check_rate_limit(ip_address)

    if not is_allowed:
        remaining = await rate_limiter.get_remaining(ip_address)
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail=f"Rate limit exceeded. Try again later.",
            headers={
                "X-RateLimit-Limit": str(rate_limiter.limit),
                "X-RateLimit-Remaining": str(remaining),
                "X-RateLimit-Reset": str(rate_limiter.window)
            }
        )

    return ip_address
