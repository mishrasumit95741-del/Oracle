from datetime import datetime


def find_duplicate_timestamps(parsed: list[datetime]) -> list[str]:
    seen: set[datetime] = set()
    duplicates: list[str] = []
    reported: set[datetime] = set()
    for value in parsed:
        if value in seen and value not in reported:
            duplicates.append(value.isoformat())
            reported.add(value)
        seen.add(value)
    return duplicates