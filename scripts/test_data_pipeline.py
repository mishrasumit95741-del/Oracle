"""End-to-end tests for the ORACLE data pipeline.

Standard library only (unittest). No third-party dependencies.

Runs prepare_data -> validate -> make_demo against the real raw PJM file using
a temporary output directory, asserting schema, ordering and counts.

Usage:
    python scripts/test_data_pipeline.py
"""

from __future__ import annotations

import csv
import json
import sys
import tempfile
import unittest
from datetime import datetime
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

import make_demo  # noqa: E402
import prepare_data  # noqa: E402
import validate_dataset  # noqa: E402

REPO_ROOT = Path(__file__).resolve().parent.parent
RAW_FILE = REPO_ROOT / "data" / "raw" / "pjm" / "PJME_hourly.csv"


class DataPipelineTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        if not RAW_FILE.exists():
            raise unittest.SkipTest(f"raw file not present: {RAW_FILE}")
        cls.tmp = tempfile.TemporaryDirectory()
        cls.out_dir = Path(cls.tmp.name)

        rc = prepare_data.prepare(
            prepare_data_argparse(
                raw=str(RAW_FILE),
                out=str(cls.out_dir),
                dataset_name="electricity_demand_processed",
            )
        )
        cls.prepare_rc = rc
        cls.processed = cls.out_dir / "electricity_demand_processed.csv"
        cls.processed_meta = cls.out_dir / "electricity_demand_processed.metadata.json"

    @classmethod
    def tearDownClass(cls):
        cls.tmp.cleanup()

    def test_00_prepare_succeeds(self):
        self.assertEqual(self.prepare_rc, 0)
        self.assertTrue(self.processed.exists())
        self.assertTrue(self.processed_meta.exists())

    def test_01_processed_schema_and_order(self):
        with self.processed.open("r", encoding="utf-8", newline="") as fh:
            reader = csv.DictReader(fh)
            self.assertEqual(reader.fieldnames, ["timestamp", "demand"])
            prev = None
            count = 0
            for row in reader:
                count += 1
                dt = datetime.strptime(row["timestamp"], "%Y-%m-%d %H:%M:%S")
                if prev is not None:
                    self.assertGreater(dt, prev)
                prev = dt
                float(row["demand"])
            self.assertGreater(count, 0)

    def test_02_validate_passes(self):
        rc = validate_dataset.validate(
            self.processed, "timestamp", "demand", False, False
        )
        self.assertEqual(rc, 0)

    def test_03_metadata_fields(self):
        meta = json.loads(self.processed_meta.read_text(encoding="utf-8"))
        for key in (
            "dataset_name",
            "data_source",
            "dataset_type",
            "license",
            "frequency",
            "timezone",
            "geography",
            "target_column",
            "feature_columns",
            "units",
            "date_range",
            "missing_values",
            "creation",
        ):
            self.assertIn(key, meta)
        self.assertEqual(meta["dataset_type"], "real")
        self.assertEqual(meta["units"]["demand"], "MW")
        self.assertIn("not India", meta["geography"])
        self.assertEqual(meta["target_column"], "demand")
        self.assertIn("raw_sha256", meta["processing"])

    def test_04_make_demo(self):
        demo = self.out_dir / "electricity_demand_sample.csv"
        rc = make_demo.make_demo(
            make_demo_argparse(
                processed=str(self.processed), out=str(demo), rows=500
            )
        )
        self.assertEqual(rc, 0)
        with demo.open("r", encoding="utf-8", newline="") as fh:
            rows = list(csv.DictReader(fh))
        self.assertEqual(len(rows), 500)
        self.assertEqual(list(rows[0].keys()), ["timestamp", "demand"])


def prepare_data_argparse(raw, out, dataset_name):
    ns = prepare_data.argparse.Namespace
    return ns(
        raw=raw,
        out=out,
        timestamp_col="Datetime",
        demand_col="PJME_MW",
        dataset_name=dataset_name,
        geography="PJM Interconnection, United States (not India)",
        source_url="https://www.kaggle.com/datasets/robikscube/hourly-energy-consumption",
        license="CC0 1.0 (Public Domain)",
        dataset_type="real",
    )


def make_demo_argparse(processed, out, rows):
    ns = make_demo.argparse.Namespace
    return ns(
        processed=processed,
        out=out,
        rows=rows,
        dataset_name="electricity_demand_sample",
    )


if __name__ == "__main__":
    unittest.main(verbosity=2)