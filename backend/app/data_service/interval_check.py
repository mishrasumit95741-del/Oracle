from datetime import datetime


def _mode(values: list[float]) -> float | None:
    if not values:
        return None
    counts: dict[float, int] = {}
    for value in values:
        counts[value] = counts.get(value, 0) + 1
    return max(counts.items(), key=lambda item: item[1])[0]


def analyze_intervals(parsed: list[datetime]) -> dict:
    ordered = sorted(parsed)
    if len(ordered) < 2:
        return {
            "frequency_seconds": None,
            "irregular_intervals": 0,
            "gap_count": 0,
            "max_gap_seconds": None,
            "min": ordered[0] if ordered else None,
            "max": ordered[-1] if ordered else None,
        }

    deltas = [
        (ordered[i] - ordered[i - 1]).total_seconds() for i in range(1, len(ordered))
    ]
    mode = _mode(deltas)
    irregular = sum(1 for delta in deltas if delta != mode) if mode is not None else 0
    gaps = [delta for delta in deltas if mode is not None and delta > mode * 1.5]

    return {
        "frequency_seconds": mode,
        "irregular_intervals": irregular,
        "gap_count": len(gaps),
        "max_gap_seconds": max(deltas) if deltas else None,
        "min": ordered[0],
        "max": ordered[-1],
    }