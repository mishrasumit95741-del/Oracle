import pytest

from app.core.errors import ValidationAppError
from app.data_service.csv_reader import CsvData, parse_csv_bytes, read_csv_file


def test_parses_headers_and_rows():
    data = parse_csv_bytes(b"timestamp,target\n2024-01-01T00:00:00Z,10\n2024-01-01T01:00:00Z,20\n")
    assert isinstance(data, CsvData)
    assert data.headers == ["timestamp", "target"]
    assert data.rows == [
        ["2024-01-01T00:00:00Z", "10"],
        ["2024-01-01T01:00:00Z", "20"],
    ]


def test_strips_bom_and_whitespace_in_headers():
    data = parse_csv_bytes("\ufeff timestamp , target \n1,2\n".encode("utf-8"))
    assert data.headers == ["timestamp", "target"]


def test_skips_blank_rows():
    data = parse_csv_bytes(b"a,b\n1,2\n\n   \n3,4\n")
    assert data.rows == [["1", "2"], ["3", "4"]]


def test_pads_short_rows_and_truncates_long_rows():
    data = parse_csv_bytes(b"a,b\n1\n2,3,4\n")
    assert data.rows == [["1", ""], ["2", "3"]]


def test_header_only_file_has_no_rows():
    data = parse_csv_bytes(b"a,b,c\n")
    assert data.headers == ["a", "b", "c"]
    assert data.rows == []


def test_empty_file_is_rejected():
    with pytest.raises(ValidationAppError):
        parse_csv_bytes(b"")


def test_non_utf8_file_is_rejected():
    with pytest.raises(ValidationAppError):
        parse_csv_bytes(b"\xff\xfe\x00\x01")


def test_read_csv_file_roundtrip(tmp_path):
    path = tmp_path / "data.csv"
    path.write_bytes(b"x,y\n1,2\n")
    data = read_csv_file(path)
    assert data.headers == ["x", "y"]
    assert data.rows == [["1", "2"]]