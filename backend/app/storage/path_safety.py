import os
import uuid
from pathlib import Path

from app.core.errors import BadRequestError

_ALLOWED_EXTENSIONS = (".csv",)


def has_allowed_extension(filename: str) -> bool:
    return filename.lower().endswith(_ALLOWED_EXTENSIONS)


def sanitize_display_name(raw_name: str | None) -> str:
    name = (raw_name or "").replace("\\", "/")
    base = name.split("/")[-1].strip()
    if not base:
        return "upload.csv"
    if len(base) > 200:
        base = base[-200:]
    return base


def generate_safe_filename(original_name: str | None) -> str:
    suffix = Path(original_name or "").suffix.lower()
    if suffix not in _ALLOWED_EXTENSIONS:
        suffix = ".csv"
    return f"{uuid.uuid4().hex}{suffix}"


def resolve_under(root: str | Path, relative_path: str) -> Path:
    root_path = Path(root).resolve()
    candidate = (root_path / relative_path).resolve()
    if candidate != root_path and root_path not in candidate.parents:
        raise BadRequestError("Invalid storage path")
    return candidate


def is_within_root(root: str | Path, candidate: str | Path) -> bool:
    root_path = Path(root).resolve()
    candidate_path = Path(candidate).resolve()
    return candidate_path == root_path or root_path in candidate_path.parents


def ensure_directory(path: str | Path) -> Path:
    directory = Path(path)
    os.makedirs(directory, exist_ok=True)
    return directory