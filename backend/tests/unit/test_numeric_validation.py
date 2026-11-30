from app.data_service.numeric_validation import parse_numeric, validate_numeric


def test_parse_numeric_values():
    assert parse_numeric("10") == 10.0
    assert parse_numeric(" 3.5 ") == 3.5
    assert parse_numeric("-2") == -2.0
    assert parse_numeric("") is None
    assert parse_numeric("abc") is None


def test_valid_numeric_column():
    rows = [["1"], ["2.5"], ["-3"]]
    report = validate_numeric(rows, 0)
    assert report["is_numeric"] is True
    assert report["invalid_rows"] == []
    assert report["values"] == [1.0, 2.5, -3.0]
    assert report["missing"] == 0


def test_invalid_numeric_values_are_reported():
    rows = [["1"], ["abc"], ["3"]]
    report = validate_numeric(rows, 0)
    assert report["is_numeric"] is False
    assert report["invalid_rows"] == [{"row": 2, "value": "abc"}]
    assert report["values"] == [1.0, 3.0]


def test_missing_values_are_counted_separately():
    rows = [["1"], [""], ["   "], ["4"]]
    report = validate_numeric(rows, 0)
    assert report["is_numeric"] is True
    assert report["missing"] == 2
    assert report["values"] == [1.0, 4.0]


def test_out_of_range_index_treated_as_missing():
    rows = [["1", "2"], ["3"]]
    report = validate_numeric(rows, 1)
    assert report["missing"] == 1
    assert report["values"] == [2.0]
    assert report["is_numeric"] is True