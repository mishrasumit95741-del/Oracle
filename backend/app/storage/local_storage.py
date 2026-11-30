import hashlib
from pathlib import Path

from app.storage.path_safety import (
    ensure_directory,
    generate_safe_filename,
    resolve_under,
    sanitize_display_name,
)
from app.storage.storage_interface import StoredFile


class LocalStorage:
    def __init__(self, root: str | Path):
        self.root = Path(root)
        ensure_directory(self.root)

    def save(self, original_name: str | None, data: bytes) -> StoredFile:
        safe_name = generate_safe_filename(original_name)
        destination = resolve_under(self.root, safe_name)
        destination.write_bytes(data)
        return StoredFile(
            relative_path=safe_name,
            display_name=sanitize_display_name(original_name),
            size=len(data),
            sha256=hashlib.sha256(data).hexdigest(),
        )

    def delete(self, relative_path: str) -> None:
        target = resolve_under(self.root, relative_path)
        try:
            target.unlink()
        except FileNotFoundError:
            return

    def exists(self, relative_path: str) -> bool:
        return resolve_under(self.root, relative_path).exists()

    def resolve(self, relative_path: str) -> Path:
        return resolve_under(self.root, relative_path)