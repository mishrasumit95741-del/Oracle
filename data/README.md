# ORACLE Data Layer

Canonical datasets and documentation for the ORACLE Electricity Demand Forecasting module.

> **Scope note:** The initial dataset is **PJM (United States) electricity demand**. It does **not** represent Indian electricity demand. Geography is recorded explicitly in every metadata file.

## Folder layout

```
data/
  raw/        Original, unmodified downloads (write-once; never edited)
    pjm/      PJME_hourly.csv + metadata (US / PJM East)
  processed/  Cleaned, schema-conformant, regenerable from raw/
  demo/       Small verified subset for demos and tests (real values, not synthetic)
  dataset_sources.md
  data_dictionary.md
  preprocessing_notes.md
```

## Canonical dataset

- **Processed:** `processed/electricity_demand_processed.csv` (columns: `timestamp,demand`, unit MW, hourly).
- **Raw:** `raw/pjm/PJME_hourly.csv` (original, unchanged; SHA-256 in its metadata).
- **Demo:** `demo/electricity_demand_sample.csv` (first 500 rows of processed).

## Regenerate

```powershell
python scripts/prepare_data.py --raw data/raw/pjm/PJME_hourly.csv --out data/processed
python scripts/make_demo.py   --processed data/processed/electricity_demand_processed.csv --out data/demo/electricity_demand_sample.csv --rows 500
python scripts/validate_dataset.py data/processed/electricity_demand_processed.csv
python scripts/test_data_pipeline.py
```

See `dataset_sources.md` for provenance/licensing, `data_dictionary.md` for the column contract, and `preprocessing_notes.md` for every transformation applied.