import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[2]))

from app.core.config import get_settings
from app.storage.upload_limits import (
    get_max_upload_size,
    is_allowed_content_type,
    is_allowed_extension,
)


def test_allowed_extension():
    assert is_allowed_extension("data.csv")
    assert is_allowed_extension("DATA.CSV")
    assert not is_allowed_extension("data.txt")


def test_allowed_content_type():
    assert is_allowed_content_type("text/csv")
    assert is_allowed_content_type("application/csv")
    assert is_allowed_content_type(None)
    assert not is_allowed_content_type("application/x-msdownload")


def test_max_upload_size_default():
    assert get_max_upload_size() > 0
    assert get_settings().max_upload_size > 0