import csv
import io

from app.core.errors import AppError, ValidationAppError
from app.storage.path_safety import has_allowed_extension
from app.storage.upload_limits import get_max_upload_size, is_allowed_content_type


class UnsupportedFileTypeError(AppError):
    status_code = 400
    code = "unsupported_file_type"


class FileTooLargeError(AppError):
    status_code = 413
    code = "file_too_large"


def validate_csv_upload(
    filename: str | None, content_type: str | None, data: bytes
) -> dict:
    if not data:
        raise ValidationAppError("Uploaded file is empty")

    if not has_allowed_extension(filename or ""):
        raise UnsupportedFileTypeError("Only CSV files are accepted")

    if not is_allowed_content_type(content_type):
        raise UnsupportedFileTypeError("Unsupported content type for CSV upload")

    if len(data) > get_max_upload_size():
        raise FileTooLargeError(
            f"File exceeds maximum size of {get_max_upload_size()} bytes"
        )

    if b"\x00" in data:
        raise ValidationAppError("File contains binary data and is not a valid CSV")

    try:
        text = data.decode("utf-8")
    except UnicodeDecodeError as exc:
        raise ValidationAppError("File is not valid UTF-8 text") from exc

    reader = csv.reader(io.StringIO(text))
    try:
        header = next(reader)
    except StopIteration as exc:
        raise ValidationAppError("CSV file has no rows") from exc

    if not header or all(column.strip() == "" for column in header):
        raise ValidationAppError("CSV header is empty")

    data_rows = sum(1 for _ in reader)
    return {
        "column_count": len(header),
        "row_count": data_rows,
        "columns": [column.strip() for column in header],
    }