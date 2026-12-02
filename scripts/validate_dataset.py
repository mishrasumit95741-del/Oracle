"""Validate an ORACLE electricity-demand CSV dataset.

Standard library only. No third-party dependencies.

Usage:
    python scripts/validate_dataset.py <csv_path>
        [--timestamp-col NAME] [--demand-col NAME]
        [--allow-missing-timestamp] [--allow-duplicates]

Exit code 0 = all checks passed, 1 = one or more checks failed.
"""

from __future__ import annotations

import argparse
import csv
import math
import sys
from datetime import datetime
from pathlib import Path

TIMESTAMP_FORMATS = (
    "%Y-%m-%d %H:%M:%S",
    "%Y-%m-%dT%H:%M:%S",
    "%Y-%m-%d %H:%M",
    "%Y-%m-%dT%H:%M",
    "%Y-%m-%d",
)


def parse_timestamp(value: str):
    value = value.strip()
    if not value:
        return None
    for fmt in TIMESTAMP_FORMATS:
        try:
            return datetime.strptime(value, fmt)
        except ValueError:
            continue
    return None


def validate(
    csv_path: Path,
    timestamp_col: str,
    demand_col: str,
    allow_missing_timestamp: bool,
    allow_duplicates: bool,
) -> int:
    if not csv_path.exists():
        print(f"FAIL: file not found: {csv_path}")
        return 1

    errors = []
    warnings = []

    with csv_path.open("r", encoding="utf-8", newline="") as fh:
        reader = csv.DictReader(fh)
        headers = reader.fieldnames or []
        if timestamp_col not in headers:
            errors.append(f"missing required column: {timestamp_col}")
        if demand_col not in headers:
            errors.append(f"missing required column: {demand_col}")
        if errors:
            for e in errors:
                print(f"FAIL: {e}")
            return 1

        total = 0
        missing_ts = 0
        missing_demand = 0
        bad_ts = 0
        bad_demand = 0
        duplicates = 0
        out_of_order = 0
        prev_dt = None
        seen = set()

        for line_no, row in enumerate(reader, start=2):
            total += 1
            ts_raw = (row.get(timestamp_col) or "").strip()
            dem_raw = (row.get(demand_col) or "").strip()

            dt = parse_timestamp(ts_raw)
            if dt is None:
                if not ts_raw:
                    missing_ts += 1
                else:
                    bad_ts += 1
            else:
                if dt in seen:
                    duplicates += 1
                seen.add(dt)
                if prev_dt is not None and dt < prev_dt:
                    out_of_order += 1
                prev_dt = dt

            if dem_raw == "":
                missing_demand += 1
            else:
                try:
                    val = float(dem_raw)
                    if not math.isfinite(val):
                        bad_demand += 1
                except ValueError:
                    bad_demand += 1

    if missing_ts and not allow_missing_timestamp:
        errors.append(f"{missing_ts} missing timestamp value(s)")
    if bad_ts:
        errors.append(f"{bad_ts} unparseable timestamp value(s)")
    if duplicates and not allow_duplicates:
        errors.append(f"{duplicates} duplicate timestamp(s)")
    if out_of_order:
        errors.append(f"{out_of_order} out-of-order timestamp(s)")
    if missing_demand:
        errors.append(f"{missing_demand} missing demand value(s)")
    if bad_demand:
        errors.append(f"{bad_demand} non-numeric/invalid demand value(s)")

    if missing_ts and allow_missing_timestamp:
        warnings.append(f"{missing_ts} missing timestamp(s) allowed by flag")
    if duplicates and allow_duplicates:
        warnings.append(f"{duplicates} duplicate timestamp(s) allowed by flag")

    print(f"Rows scanned: {total}")
    print(f"Missing timestamps: {missing_ts}")
    print(f"Unparseable timestamps: {bad_ts}")
    print(f"Duplicate timestamps: {duplicates}")
    print(f"Out-of-order timestamps: {out_of_order}")
    print(f"Missing demand: {missing_demand}")
    print(f"Invalid demand: {bad_demand}")

    for w in warnings:
        print(f"WARN: {w}")
    if errors:
        for e in errors:
            print(f"FAIL: {e}")
        return 1

    print("PASS: dataset is valid")
    return 0


def main(argv=None) -> int:
    parser = argparse.ArgumentParser(description="Validate an ORACLE dataset CSV.")
    parser.add_argument("csv_path")
    parser.add_argument("--timestamp-col", default="timestamp")
    parser.add_argument("--demand-col", default="demand")
    parser.add_argument("--allow-missing-timestamp", action="store_true")
    parser.add_argument("--allow-duplicates", action="store_true")
    args = parser.parse_args(argv)
    return validate(
        Path(args.csv_path),
        args.timestamp_col,
        args.demand_col,
        args.allow_missing_timestamp,
        args.allow_duplicates,
    )


if __name__ == "__main__":
    sys.exit(main())