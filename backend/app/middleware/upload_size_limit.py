from starlette.middleware.base import BaseHTTPMiddleware
from starlette.requests import Request
from starlette.responses import JSONResponse

from app.core.request_context import get_request_id
from app.storage.upload_limits import get_max_upload_size


class UploadSizeLimitMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        content_length = request.headers.get("content-length")
        limit = get_max_upload_size()
        if content_length is not None:
            try:
                declared = int(content_length)
            except ValueError:
                declared = 0
            if declared > limit:
                return JSONResponse(
                    status_code=413,
                    content={
                        "error": {
                            "code": "file_too_large",
                            "message": f"Upload exceeds maximum size of {limit} bytes",
                        },
                        "request_id": get_request_id(),
                    },
                )
        return await call_next(request)