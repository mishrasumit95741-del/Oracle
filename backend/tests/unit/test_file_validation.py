import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[2]))

import pytest

from app.core.config import get_settings
from app.core.errors import ValidationAppError
from app.storage.file_validation import (
    FileTooLargeError,
    UnsupportedFileTypeError,
    validate_csv_upload,
)


def test_valid_csv():
    meta = validate_csv_upload("data.csv", "text/csv", b"a,b\n1,2\n3,4\n")
    assert meta["column_count"] == 2
    assert meta["row_count"] == 2


def test_empty_file_rejected():
    with pytest.raises(ValidationAppError):
        validate_csv_upload("data.csv", "text/csv", b"")


def test_non_csv_rejected():
    with pytest.raises(UnsupportedFileTypeError):
        validate_csv_upload("data.txt", "text/plain", b"a,b\n1,2\n")


def test_oversized_rejected(monkeypatch):
    monkeypatch.setattr(get_settings(), "max_upload_size", 10)
    with pytest.raises(FileTooLargeError):
        validate_csv_upload("data.csv", "text/csv", b"a,b\n1,2\n3,4\n")


def test_binary_rejected():
    with pytest.raises(ValidationAppError):
        validate_csv_upload("data.csv", "text/csv", b"a,b\n1\x002\n")