# Preprocessing Notes

Every transformation from `raw/` to `processed/` is implemented in `scripts/prepare_data.py` (Python standard library only) and is reproducible.

## Input

- File: `data/raw/pjm/PJME_hourly.csv` (unchanged; SHA-256 `4EB2B16D...FDE84`)
- Columns: `Datetime`, `PJME_MW`

## Steps applied

1. **Timestamp parsing** — `Datetime` parsed with accepted formats to a `datetime`; canonical output `YYYY-MM-DD HH:MM:SS`.
2. **Chronological sort** — rows sorted ascending by timestamp.
3. **Duplicate removal** — duplicate timestamps dropped, keeping the first occurrence (4 dropped in current run).
4. **Demand cleaning** — rows with missing or non-numeric/non-finite demand dropped (0 in current run). Extreme real peaks are preserved.
5. **Unit handling** — demand kept in MW as provided; no rescaling.
6. **Timezone** — source has no offset; preserved as naive local clock. DST alignment is **unverified** and documented as such.
7. **No temperature join** — temperature is intentionally excluded in this initial implementation; the schema keeps it optional for future integration.

## Output

- `data/processed/electricity_demand_processed.csv` — columns `timestamp,demand`.
- `data/processed/electricity_demand_processed.metadata.json` — includes raw SHA-256, row counts, dropped counts, inferred frequency, date range, units, geography ("not India").

## Current run summary

- Raw rows: 145,366
- Dropped duplicates: 4
- Output rows: 145,362
- Frequency: hourly
- Missing/invalid demand: 0

## Demo

`scripts/make_demo.py` takes the first 500 chronological rows of the processed file. Values are real (a subset), not fabricated. Demo metadata records the row count and range.

## Reproduce

```powershell
python scripts/prepare_data.py --raw data/raw/pjm/PJME_hourly.csv --out data/processed
python scripts/make_demo.py   --processed data/processed/electricity_demand_processed.csv --out data/demo/electricity_demand_sample.csv --rows 500
```