from app.data_service.csv_reader import CsvData
from app.data_service.series_summary import build_series_summary
from app.schemas.column_mapping import ColumnMapping
from app.schemas.quality_report import QualityReport


def build_quality_report(
    data: CsvData,
    mapping: ColumnMapping | None = None,
) -> QualityReport:
    summary = build_series_summary(data, mapping)
    return QualityReport(
        row_count=summary["row_count"],
        column_count=summary["column_count"],
        duplicate_timestamps=summary["duplicate_timestamps"],
        irregular_intervals=summary["irregular_intervals"],
        non_numeric_features=summary["non_numeric_features"],
        missing_values=summary["missing_values"],
        date_start=summary["date_start"],
        date_end=summary["date_end"],
        is_valid=summary["is_valid"],
        warnings=summary["warnings"],
    )