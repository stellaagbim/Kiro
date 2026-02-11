from fastapi import HTTPException, status


class AppError(HTTPException):
    def __init__(self, message: str, status_code: int = 400):
        super().__init__(status_code=status_code, detail=message)


class NotFoundError(AppError):
    def __init__(self, resource: str = "Resource"):
        super().__init__(f"{resource} not found", status_code=status.HTTP_404_NOT_FOUND)


class ConflictError(AppError):
    def __init__(self, message: str = "Resource already exists"):
        super().__init__(message, status_code=status.HTTP_409_CONFLICT)


class UpstreamError(AppError):
    def __init__(self, service: str = "External API"):
        super().__init__(
            f"{service} is temporarily unavailable. Try again shortly.",
            status_code=status.HTTP_502_BAD_GATEWAY,
        )


class RateLimitedError(AppError):
    def __init__(self):
        super().__init__(
            "Too many requests. Please wait a moment.",
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
        )
