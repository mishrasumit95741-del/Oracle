# Storage Layout

ORACLE storage paths (integration points for datasets, uploads, reports, artifacts). This module only documents conventions; it does not change behavior.

```
storage/
  uploads/          # user-uploaded datasets
  reports/          # generated forecast/scenario reports
  model_artifacts/  # trained model artifacts
  tmp/              # transient working files
```

Canonical datasets live in `data/` (`raw/`, `processed/`, `demo/`). Components copy or reference from there into `storage/` as needed. Each directory keeps a `.gitkeep` so the structure is tracked.