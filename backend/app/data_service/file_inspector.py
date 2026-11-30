from app.data_service.csv_reader import CsvData
from app.data_service.numeric_validation import parse_numeric
from app.data_service.timestamp_validation import parse_timestamp


def infer_column_type(values: list[str]) -> str:
    non_empty = [value for value in values if value.strip() != ""]
    if not non_empty:
        return "empty"
    if all(parse_timestamp(value) is not None for value in non_empty):
        return "timestamp"
    if all(parse_numeric(value) is not None for value in non_empty):
        return "numeric"
    lowered = {value.strip().lower() for value in non_empty}
    if lowered <= {"true", "false", "0", "1", "yes", "no"}:
        return "boolean"
    return "string"


def inspect(data: CsvData, sample_size: int = 20) -> dict:
    columns: list[dict] = []
    for index, header in enumerate(data.headers):
        column_values = [row[index] if index < len(row) else "" for row in data.rows]
        non_empty = [value for value in column_values if value.strip() != ""]
        columns.append(
            {
                "name": header,
                "index": index,
                "inferred_type": infer_column_type(column_values),
                "sample": non_empty[:sample_size],
                "missing": len(column_values) - len(non_empty),
            }
        )
    return {
        "column_count": len(data.headers),
        "row_count": len(data.rows),
        "columns": columns,
    }