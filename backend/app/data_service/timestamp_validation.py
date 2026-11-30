from datetime import datetime, timezone


def parse_timestamp(value: str) -> datetime | None:
    if value is None:
        return None
    text = value.strip()
    if not text:
        return None
    try:
        parsed = datetime.fromisoformat(text.replace("Z", "+00:00"))
    except ValueError:
        return None
    if parsed.tzinfo is None:
        parsed = parsed.replace(tzinfo=timezone.utc)
    return parsed


def validate_timestamps(
    rows: list[list[str]], column_index: int
) -> dict:
    parsed: list[datetime] = []
    invalid_rows: list[dict] = []
    for row_number, row in enumerate(rows, start=1):
        raw = row[column_index] if column_index < len(row) else ""
        value = parse_timestamp(raw)
        if value is None:
            if raw.strip() == "":
                continue
            invalid_rows.append({"row": row_number, "value": raw})
            continue
        parsed.append(value)

    return {
        "parsed": parsed,
        "invalid_rows": invalid_rows,
        "is_parseable": len(invalid_rows) == 0,
        "min": min(parsed) if parsed else None,
        "max": max(parsed) if parsed else None,
    }