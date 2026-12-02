from app.data_service.csv_reader import CsvData
from app.data_service.series_summary import build_series_summary
from app.schemas.dataset_preview import DatasetPreview
from app.schemas.column_mapping import ColumnMapping


def build_preview(
    data: CsvData,
    limit: int = 20,
    mapping: ColumnMapping | None = None,
) -> DatasetPreview:
    limit = max(1, min(limit, 500))
    columns = data.headers
    rows = []
    for raw in data.rows[:limit]:
        rows.append({column: (raw[i] if i < len(raw) else "") for i, column in enumerate(columns)})

    summary = build_series_summary(data, mapping)
    return DatasetPreview(
        columns=columns,
        rows=rows,
        row_count=len(data.rows),
        date_start=summary["date_start"],
        date_end=summary["date_end"],
    )