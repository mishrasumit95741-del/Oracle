from dataclasses import dataclass
from typing import Protocol


@dataclass
class StoredFile:
    relative_path: str
    display_name: str
    size: int
    sha256: str


class StorageInterface(Protocol):
    def save(self, original_name: str | None, data: bytes) -> StoredFile: ...

    def delete(self, relative_path: str) -> None: ...

    def exists(self, relative_path: str) -> bool: ...

    def resolve(self, relative_path: str): ...