def parse_numeric(value: str) -> float | None:
    text = (value or "").strip()
    if text == "":
        return None
    try:
        return float(text)
    except ValueError:
        return None


def validate_numeric(rows: list[list[str]], column_index: int) -> dict:
    values: list[float] = []
    invalid_rows: list[dict] = []
    missing = 0
    for row_number, row in enumerate(rows, start=1):
        raw = row[column_index] if column_index < len(row) else ""
        if raw.strip() == "":
            missing += 1
            continue
        parsed = parse_numeric(raw)
        if parsed is None:
            invalid_rows.append({"row": row_number, "value": raw})
            continue
        values.append(parsed)

    return {
        "values": values,
        "invalid_rows": invalid_rows,
        "missing": missing,
        "is_numeric": len(invalid_rows) == 0,
    }