import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[2]))

import pytest

from app.core.errors import BadRequestError
from app.storage.path_safety import (
    generate_safe_filename,
    is_within_root,
    resolve_under,
    sanitize_display_name,
)


def test_generate_safe_filename_ignores_raw_name():
    safe = generate_safe_filename("../../evil.csv")
    assert safe.endswith(".csv")
    assert "/" not in safe and "\\" not in safe
    assert ".." not in safe


def test_sanitize_display_name_strips_path():
    assert sanitize_display_name("../../evil.csv") == "evil.csv"
    assert sanitize_display_name("C:\\temp\\data.csv") == "data.csv"
    assert sanitize_display_name(None) == "upload.csv"


def test_resolve_under_rejects_traversal(tmp_path):
    with pytest.raises(BadRequestError):
        resolve_under(tmp_path, "../outside.csv")


def test_resolve_under_allows_safe_path(tmp_path):
    resolved = resolve_under(tmp_path, "abc.csv")
    assert is_within_root(tmp_path, resolved)