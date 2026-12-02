"""Prepare (clean) an ORACLE raw electricity-demand CSV into processed form.

Standard library only. No third-party dependencies.

Steps:
  * parse timestamps into canonical "YYYY-MM-DD HH:MM:SS" (UTC-less, as provided)
  * sort chronologically
  * drop duplicate timestamps (keep first) and count them
  * drop rows with missing / non-numeric demand and count them
  * write processed CSV with columns: timestamp,demand
  * write a metadata JSON describing source, units, coverage and processing

The raw input file is only read, never modified.

Usage:
    python scripts/prepare_data.py --raw <raw.csv> --out <out_dir>
        [--timestamp-col Datetime] [--demand-col PJME_MW]
        [--dataset-name NAME] [--geography GEO] [--source-url URL]
        [--license LICENSE] [--dataset-type real|synthetic]
"""

from __future__ import annotations

import argparse
import csv
import hashlib
import json
import math
import statistics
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


def sha256_of(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as fh:
        for chunk in iter(lambda: fh.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()


def infer_frequency(sorted_dts):
    diffs = [
        (b - a).total_seconds()
        for a, b in zip(sorted_dts, sorted_dts[1:])
        if (b - a).total_seconds() > 0
    ]
    if not diffs:
        return "unknown"
    median = statistics.median(diffs)
    if median % 3600 == 0:
        return "H"
    if median % 1800 == 0:
        return "30min"
    if median % 900 == 0:
        return "15min"
    if median % 86400 == 0:
        return "D"
    return f"{int(median)}s"


def prepare(args) -> int:
    raw_path = Path(args.raw)
    out_dir = Path(args.out)
    if not raw_path.exists():
        print(f"FAIL: raw file not found: {raw_path}")
        return 1

    rows = []
    total = 0
    missing_ts = 0
    bad_ts = 0
    missing_demand = 0
    bad_demand = 0

    with raw_path.open("r", encoding="utf-8", newline="") as fh:
        reader = csv.DictReader(fh)
        headers = reader.fieldnames or []
        if args.timestamp_col not in headers:
            print(f"FAIL: missing timestamp column '{args.timestamp_col}' in raw file")
            return 1
        if args.demand_col not in headers:
            print(f"FAIL: missing demand column '{args.demand_col}' in raw file")
            return 1

        for row in reader:
            total += 1
            ts_raw = (row.get(args.timestamp_col) or "").strip()
            dem_raw = (row.get(args.demand_col) or "").strip()

            dt = parse_timestamp(ts_raw)
            if dt is None:
                if not ts_raw:
                    missing_ts += 1
                else:
                    bad_ts += 1
                continue

            if dem_raw == "":
                missing_demand += 1
                continue
            try:
                val = float(dem_raw)
            except ValueError:
                bad_demand += 1
                continue
            if not math.isfinite(val):
                bad_demand += 1
                continue

            rows.append((dt, val))

    if not rows:
        print("FAIL: no valid rows produced")
        return 1

    rows.sort(key=lambda r: r[0])

    deduped = []
    duplicates = 0
    seen = set()
    for dt, val in rows:
        if dt in seen:
            duplicates += 1
            continue
        seen.add(dt)
        deduped.append((dt, val))

    out_dir.mkdir(parents=True, exist_ok=True)
    out_csv = out_dir / f"{args.dataset_name}.csv"
    with out_csv.open("w", encoding="utf-8", newline="") as fh:
        writer = csv.writer(fh)
        writer.writerow(["timestamp", "demand"])
        for dt, val in deduped:
            writer.writerow([dt.strftime("%Y-%m-%d %H:%M:%S"), val])

    sorted_dts = [dt for dt, _ in deduped]
    metadata = {
        "dataset_name": args.dataset_name,
        "description": (
            "Processed hourly electricity demand time series derived from the raw "
            "PJM dataset. Values are real measured demand, not synthetic."
        ),
        "data_source": args.source_url,
        "dataset_type": args.dataset_type,
        "license": args.license,
        "frequency": infer_frequency(sorted_dts),
        "timezone": "none (naive local clock as provided by source; DST alignment unverified)",
        "geography": args.geography,
        "target_column": "demand",
        "feature_columns": [],
        "units": {"demand": "MW"},
        "date_range": {
            "start": sorted_dts[0].strftime("%Y-%m-%d %H:%M:%S"),
            "end": sorted_dts[-1].strftime("%Y-%m-%d %H:%M:%S"),
        },
        "missing_values": {
            "timestamp": missing_ts,
            "demand": missing_demand,
        },
        "processing": {
            "raw_file": raw_path.name,
            "raw_sha256": sha256_of(raw_path),
            "raw_rows": total,
            "bad_timestamps_dropped": bad_ts,
            "duplicates_dropped": duplicates,
            "missing_demand_dropped": missing_demand,
            "bad_demand_dropped": bad_demand,
            "output_rows": len(deduped),
        },
        "creation": {
            "created_by": "ORACLE data module (scripts/prepare_data.py)",
            "created_at": datetime.utcnow().strftime("%Y-%m-%dT%H:%M:%SZ"),
            "version": "1.0",
        },
    }

    out_meta = out_dir / f"{args.dataset_name}.metadata.json"
    with out_meta.open("w", encoding="utf-8") as fh:
        json.dump(metadata, fh, indent=2)
        fh.write("\n")

    print(f"Raw rows: {total}")
    print(f"Dropped bad timestamps: {bad_ts}")
    print(f"Dropped missing timestamps: {missing_ts}")
    print(f"Dropped duplicates: {duplicates}")
    print(f"Dropped missing demand: {missing_demand}")
    print(f"Dropped bad demand: {bad_demand}")
    print(f"Output rows: {len(deduped)}")
    print(f"Wrote: {out_csv}")
    print(f"Wrote: {out_meta}")
    return 0


def main(argv=None) -> int:
    parser = argparse.ArgumentParser(description="Prepare raw ORACLE data into processed form.")
    parser.add_argument("--raw", required=True)
    parser.add_argument("--out", required=True)
    parser.add_argument("--timestamp-col", default="Datetime")
    parser.add_argument("--demand-col", default="PJME_MW")
    parser.add_argument("--dataset-name", default="electricity_demand_processed")
    parser.add_argument("--geography", default="PJM Interconnection, United States (not India)")
    parser.add_argument(
        "--source-url",
        default="https://www.kaggle.com/datasets/robikscube/hourly-energy-consumption",
    )
    parser.add_argument("--license", default="CC0 1.0 (Public Domain)")
    parser.add_argument("--dataset-type", default="real", choices=["real", "synthetic"])
    return prepare(parser.parse_args(argv))


if __name__ == "__main__":
    sys.exit(main())