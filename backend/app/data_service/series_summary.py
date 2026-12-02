from app.data_service.csv_reader import CsvData
from app.data_service.duplicate_detection import find_duplicate_timestamps
from app.data_service.interval_check import analyze_intervals
from app.data_service.missing_values import missing_values_summary
from app.data_service.numeric_validation import validate_numeric
from app.data_service.schema_mapping import _column_index
from app.data_service.timestamp_validation import validate_timestamps
from app.schemas.column_mapping import ColumnMapping


def build_series_summary(data: CsvData, mapping: ColumnMapping | None = None) -> dict:
    headers = data.headers
    timestamp_index = 0
    target_index = 1 if len(headers) > 1 else 0
    if mapping is not None:
        timestamp_index = _column_index(headers, mapping.timestamp) or 0
        target_index = _column_index(headers, mapping.target) or 0

    ts_report = validate_timestamps(data.rows, timestamp_index)
    num_report = validate_numeric(data.rows, target_index)
    intervals = analyze_intervals(ts_report["parsed"])
    duplicates = find_duplicate_timestamps(ts_report["parsed"])
    missing = missing_values_summary(headers, data.rows)

    warnings: list[str] = []
    if duplicates:
        warnings.append(f"{len(duplicates)} duplicate timestamp(s) detected")
    if intervals["irregular_intervals"]:
        warnings.append(f"{intervals['irregular_intervals']} irregular interval(s) detected")
    if intervals["gap_count"]:
        warnings.append(f"{intervals['gap_count']} gap(s) larger than expected")
    if ts_report["invalid_rows"]:
        warnings.append(f"{len(ts_report['invalid_rows'])} invalid timestamp(s)")
    if num_report["invalid_rows"]:
        warnings.append(f"{len(num_report['invalid_rows'])} non-numeric target value(s)")
    if missing:
        warnings.append(f"Missing values present in {len(missing)} column(s)")

    is_valid = (
        len(data.rows) > 0
        and ts_report["is_parseable"]
        and num_report["is_numeric"]
        and not duplicates
    )

    return {
        "row_count": len(data.rows),
        "column_count": len(headers),
        "duplicate_timestamps": len(duplicates),
        "irregular_intervals": intervals["irregular_intervals"],
        "non_numeric_features": (
            [mapping.target] if mapping and num_report["invalid_rows"] else []
        ),
        "missing_values": missing,
        "date_start": intervals["min"],
        "date_end": intervals["max"],
        "frequency_seconds": intervals["frequency_seconds"],
        "is_valid": is_valid,
        "warnings": warnings,
        "invalid_timestamp_rows": ts_report["invalid_rows"],
        "invalid_target_rows": num_report["invalid_rows"],
    }