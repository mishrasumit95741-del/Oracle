# Data Dictionary

Contract for ORACLE electricity-demand datasets. Other components (ml, worker, backend) validate against this.

## Processed / demo schema (`timestamp,demand`)

| Column | Type | Unit | Required | Description |
|---|---|---|---|---|
| `timestamp` | string, ISO-like `YYYY-MM-DD HH:MM:SS` | — | yes | Chronological, unique, naive local clock (no offset). |
| `demand` | float | MW | yes | Electricity demand (target). Numeric, finite. |

Optional columns reserved for future integration (not present in current files):

| Column | Type | Unit | Required | Description |
|---|---|---|---|---|
| `temperature` | float | °C | no | Air temperature (external measured source; future). |
| `is_holiday` | boolean (`true`/`false`) | — | no | Holiday indicator (future). |
| `industrial_activity` | float | index (0–100) | no | Industrial activity index (future). |
| `population` | integer | persons | no | Population (future). |

## Raw schema (`raw/pjm/PJME_hourly.csv`)

| Column | Type | Unit | Description |
|---|---|---|---|
| `Datetime` | string `YYYY-MM-DD HH:MM:SS` | — | Original timestamp (unchanged). |
| `PJME_MW` | float | MW | Original PJM East demand (unchanged). |

## Rules

1. `timestamp` parses with the accepted formats and is strictly increasing after processing.
2. `demand` is numeric, finite, and non-negative in practice (extremes preserved).
3. Missing cells are empty; counts are recorded in each metadata file's `missing_values`.
4. `dataset_type` is `real` or `synthetic`; synthetic data is never described as measured.
5. Metadata `feature_columns` and `units` match the columns actually present.