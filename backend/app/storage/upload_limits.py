from app.core.config import get_settings

DEFAULT_MAX_UPLOAD_SIZE = 10 * 1024 * 1024
ALLOWED_EXTENSIONS = (".csv",)
ALLOWED_CONTENT_TYPES = {
    "text/csv",
    "application/csv",
    "text/plain",
    "application/octet-stream",
    "multipart/form-data",
}


def get_max_upload_size() -> int:
    return get_settings().max_upload_size


def is_allowed_extension(filename: str) -> bool:
    return filename.lower().endswith(ALLOWED_EXTENSIONS)


def is_allowed_content_type(content_type: str | None) -> bool:
    if not content_type:
        return True
    base = content_type.split(";")[0].strip().lower()
    return base in ALLOWED_CONTENT_TYPES