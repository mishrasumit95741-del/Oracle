from app.data_service.missing_values import missing_values_summary


def test_counts_and_percentages_per_column():
    headers = ["a", "b", "c"]
    rows = [
        ["1", "", "x"],
        ["2", "y", ""],
        ["", "z", "w"],
        ["4", "", "q"],
    ]
    summary = {item.column: item for item in missing_values_summary(headers, rows)}

    assert summary["a"].count == 1
    assert summary["a"].percentage == 25.0
    assert summary["b"].count == 2
    assert summary["b"].percentage == 50.0
    assert summary["c"].count == 1
    assert summary["c"].percentage == 25.0


def test_columns_without_missing_values_are_omitted():
    headers = ["a", "b"]
    rows = [["1", "2"], ["3", "4"]]
    summary = missing_values_summary(headers, rows)
    assert summary == []


def test_empty_dataset_yields_no_summary():
    assert missing_values_summary(["a", "b"], []) == []


def test_whitespace_only_cells_count_as_missing():
    headers = ["a"]
    rows = [["   "], ["1"]]
    summary = missing_values_summary(headers, rows)
    assert len(summary) == 1
    assert summary[0].count == 1
    assert summary[0].percentage == 50.0