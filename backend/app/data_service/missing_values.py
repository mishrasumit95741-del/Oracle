from app.schemas.quality_report import MissingValuesSummary


def missing_values_summary(headers: list[str], rows: list[list[str]]) -> list[MissingValuesSummary]:
    total = len(rows)
    summary: list[MissingValuesSummary] = []
    for index, column in enumerate(headers):
        count = 0
        for row in rows:
            value = row[index] if index < len(row) else ""
            if value.strip() == "":
                count += 1
        percentage = (count / total * 100.0) if total else 0.0
        if count > 0:
            summary.append(
                MissingValuesSummary(column=column, count=count, percentage=round(percentage, 2))
            )
    return summary