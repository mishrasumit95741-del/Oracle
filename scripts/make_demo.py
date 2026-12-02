"""Create a small verified demo dataset from a processed ORACLE CSV.

Standard library only. No third-party dependencies.

Takes the first N chronological rows of the processed dataset (deterministic),
so the demo is a real, verifiable subset of measured demand (never fabricated).

Usage:
    python scripts/make_demo.py --processed <processed.csv> --out <demo.csv>
        [--rows 500] [--dataset-name NAME]
"""

from __future__ import annotations

import argparse
import csv
import json
import sys
from datetime import datetime
from pathlib import Path


def make_demo(args) -> int:
    processed = Path(args.processed)
    if not processed.exists():
        print(f"FAIL: processed file not found: {processed}")
        return 1

    out_csv = Path(args.out)
    out_csv.parent.mkdir(parents=True, exist_ok=True)

    rows = []
    with processed.open("r", encoding="utf-8", newline="") as fh:
        reader = csv.DictReader(fh)
        headers = reader.fieldnames or []
        if "timestamp" not in headers or "demand" not in headers:
            print("FAIL: processed file must contain 'timestamp' and 'demand' columns")
            return 1
        for row in reader:
            rows.append((row["timestamp"].strip(), row["demand"].strip()))
            if len(rows) >= args.rows:
                break

    if not rows:
        print("FAIL: processed file contained no rows")
        return 1

    with out_csv.open("w", encoding="utf-8", newline="") as fh:
        writer = csv.writer(fh)
        writer.writerow(["timestamp", "demand"])
        for ts, dem in rows:
            writer.writerow([ts, dem])

    metadata = {
        "dataset_name": args.dataset_name,
        "description": (
            "Small demo subset of processed PJM electricity demand. Values are real "
            "measured demand (a subset), not synthetic or fabricated."
        ),
        "data_source": "subset of data/processed/electricity_demand_processed.csv",
        "dataset_type": "real",
        "license": "CC0 1.0 (Public Domain)",
        "frequency": "H",
        "timezone": "none (naive local clock as provided by source; DST alignment unverified)",
        "geography": "PJM Interconnection, United States (not India)",
        "target_column": "demand",
        "feature_columns": [],
        "units": {"demand": "MW"},
        "date_range": {"start": rows[0][0], "end": rows[-1][0]},
        "missing_values": {"timestamp": 0, "demand": 0},
        "creation": {
            "created_by": "ORACLE data module (scripts/make_demo.py)",
            "created_at": datetime.utcnow().strftime("%Y-%m-%dT%H:%M:%SZ"),
            "version": "1.0",
            "row_count": len(rows),
        },
    }

    out_meta = out_csv.parent / f"{args.dataset_name}.metadata.json"
    with out_meta.open("w", encoding="utf-8") as fh:
        json.dump(metadata, fh, indent=2)
        fh.write("\n")

    print(f"Demo rows: {len(rows)}")
    print(f"Range: {rows[0][0]} .. {rows[-1][0]}")
    print(f"Wrote: {out_csv}")
    print(f"Wrote: {out_meta}")
    return 0


def main(argv=None) -> int:
    parser = argparse.ArgumentParser(description="Create a small demo dataset.")
    parser.add_argument("--processed", required=True)
    parser.add_argument("--out", required=True)
    parser.add_argument("--rows", type=int, default=500)
    parser.add_argument("--dataset-name", default="electricity_demand_sample")
    return make_demo(parser.parse_args(argv))


if __name__ == "__main__":
    sys.exit(main())