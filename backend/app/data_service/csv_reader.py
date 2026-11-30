import csv
import io
from dataclasses import dataclass
from pathlib import Path

from app.core.errors import ValidationAppError


@dataclass
class CsvData:
    headers: list[str]
    rows: list[list[str]]


def parse_csv_bytes(data: bytes) -> CsvData:
    if not data:
        raise ValidationAppError("CSV file is empty")
    try:
        text = data.decode("utf-8-sig")
    except UnicodeDecodeError as exc:
        raise ValidationAppError("CSV file is not valid UTF-8 text") from exc

    reader = csv.reader(io.StringIO(text))
    try:
        headers = next(reader)
    except StopIteration as exc:
        raise ValidationAppError("CSV file has no header row") from exc

    headers = [header.strip() for header in headers]
    rows: list[list[str]] = []
    for raw_row in reader:
        if not raw_row or all(cell.strip() == "" for cell in raw_row):
            continue
        row = raw_row + [""] * (len(headers) - len(raw_row))
        rows.append(row[: len(headers)])
    return CsvData(headers=headers, rows=rows)


def read_csv_file(path: str | Path) -> CsvData:
    data = Path(path).read_bytes()
    return parse_csv_bytes(data)