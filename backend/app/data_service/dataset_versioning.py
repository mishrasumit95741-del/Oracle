from app.models.dataset_version import DatasetVersion


def next_version(versions: list[DatasetVersion]) -> int:
    if not versions:
        return 1
    return max(version.version for version in versions) + 1


def quality_metadata(report: dict) -> dict:
    return {
        "row_count": report.get("row_count"),
        "column_count": report.get("column_count"),
        "duplicate_timestamps": report.get("duplicate_timestamps"),
        "irregular_intervals": report.get("irregular_intervals"),
        "is_valid": report.get("is_valid"),
        "warnings": report.get("warnings", []),
    }