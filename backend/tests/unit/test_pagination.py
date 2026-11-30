import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[2]))

import pytest
from pydantic import ValidationError

from app.schemas.pagination import Page, PaginationParams


def test_defaults():
    params = PaginationParams()
    assert params.page == 1
    assert params.page_size == 20
    assert params.offset == 0
    assert params.limit == 20


def test_offset_calculation():
    params = PaginationParams(page=3, page_size=10)
    assert params.offset == 20


def test_page_size_upper_bound():
    with pytest.raises(ValidationError):
        PaginationParams(page_size=101)


def test_page_lower_bound():
    with pytest.raises(ValidationError):
        PaginationParams(page=0)


def test_page_response_shape():
    page: Page[int] = Page(items=[1, 2], total=5, page=1, page_size=2, pages=3)
    assert page.items == [1, 2]
    assert page.pages == 3