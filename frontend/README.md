# ORACLE

**AI-Powered Predictive Intelligence & Scenario Simulation Platform**

ORACLE is a web-based platform that uses historical data and machine learning to forecast future values and lets users explore "what-if" scenarios. Instead of returning a single number, it gives you a forecast, uncertainty information, explanations of influential variables, and a scenario workspace for comparing alternative assumptions against a baseline.

The first release focuses on **electricity demand forecasting**. The backend is designed to be modular so other domains (traffic, water, agriculture) can be added later.

> **Status:** Proposed / in development. B.Tech CSE academic project, PRD v1.0 (28 November 2026).
>
> **Disclaimer:** ORACLE is an academic decision-support prototype. Forecasts are model-based estimates, not guarantees, and must not be used as the sole basis for operational power-grid decisions.

---

## Table of Contents

- [Features](#features)
- [Workflow](#workflow)
- [Architecture](#architecture)
- [Tech Stack](#tech-stack)
- [Machine Learning Approach](#machine-learning-approach)
- [Scenario Simulation](#scenario-simulation)
- [Data](#data)
- [API Overview](#api-overview)
- [Database Design](#database-design)
- [Getting Started](#getting-started)
- [Testing](#testing)
- [Project Plan](#project-plan)
- [Scope and Limitations](#scope-and-limitations)
- [Security and Responsible AI](#security-and-responsible-ai)
- [Roadmap](#roadmap)
- [References](#references)

---

## Features

### MVP

- User registration, login, and role-based access (User / Admin)
- CSV dataset upload with column mapping and validation
- Data preview: sample rows, date range, missing-value summary, quality report
- Forecasting with a baseline model and at least one ML model, over a selectable horizon
- Chronological train/validation/test split with MAE and RMSE evaluation
- Dashboard with actual-vs-predicted charts
- What-if scenario simulator for supported exogenous variables
- Scenario comparison against the baseline
- Forecast history and CSV/PDF report export
- Admin panel for user management and background job monitoring

### Stretch goals

- XGBoost and an optional LSTM / sequence model
- Prediction intervals (quantile or conformal methods)
- Explainability via permutation importance or SHAP
- Anomaly detection and data-drift monitoring
- A second domain module (e.g. water consumption or traffic)

## Workflow

```
Import data → Validate & prepare → Train / select model → Generate forecast
            → Explore scenarios → Compare results → Export report
```

1. Sign in and choose **Electricity Forecasting**.
2. Upload a CSV, map the timestamp and target columns, and review the data-quality report.
3. Pick a forecast horizon and model, then start the forecast job and watch its status.
4. Open the scenario simulator, change supported assumptions, and compare against the baseline.
5. Save the run and download a CSV/PDF report.

## Architecture

```
React UI  →  FastAPI  →  Dataset / Forecast / Scenario Services
                         ↓
          PostgreSQL + File / Model Storage
                         ↓
           Background ML Worker
                         ↓
       Forecasts, Metrics, Explanations
                         ↓
                React Dashboard
```

| Component | Responsibility |
| --- | --- |
| React frontend | Auth, dataset workspace, forecast setup, scenario simulator, charts, reports |
| FastAPI backend | Authentication, validation, dataset and experiment APIs, orchestration |
| Data service | File validation, parsing, preprocessing, metadata |
| ML service | Feature engineering, training, evaluation, inference, model registry |
| Scenario service | Validates alternative inputs; runs baseline vs. scenario comparisons |
| PostgreSQL | Users, datasets, runs, scenarios, metadata |
| File storage | Uploaded datasets, generated reports, versioned model artifacts |
| Background worker | Runs training and forecast jobs asynchronously |

## Tech Stack

| Layer | Technology |
| --- | --- |
| Frontend | React.js + TypeScript |
| Charts | Plotly.js or Recharts |
| Backend | Python + FastAPI |
| ML | Pandas, NumPy, Scikit-learn, XGBoost |
| Deep learning (optional) | PyTorch |
| Explainability | SHAP / permutation importance |
| Database | PostgreSQL |
| File storage | Local (dev); object storage if deployed |
| Background jobs | RQ/Celery + Redis, or a simpler worker for the MVP |
| Deployment | Docker (optional Docker Compose) |
| Version control | Git + GitHub |

Keep the MVP stack small. Add deep learning, Redis, or additional services only once the core forecast and scenario workflow is reliable.

## Machine Learning Approach

**Candidate models**

| Model | Purpose |
| --- | --- |
| Naive / seasonal-naive | Baseline benchmark (e.g. same hour last week) |
| Linear / Ridge regression | Simple, interpretable model on lag and calendar features |
| Random Forest | Non-linear baseline |
| XGBoost | Primary advanced tabular forecasting model |
| LSTM | Optional sequence model, only if data volume and time allow |

**Data preparation rules**

- Parse and sort timestamps; check frequency, duplicates, gaps, and outliers
- Document missing-value handling; never silently fill large gaps
- Build lag, rolling, calendar, and holiday features
- Fit preprocessing on training data only to avoid leakage
- Use chronological splits or rolling-origin evaluation, never random shuffling

**Metrics**

| Metric | Notes |
| --- | --- |
| MAE | Primary, easy-to-explain metric |
| RMSE | Penalizes large errors more |
| MAPE | Used only when target values are not zero or near zero |
| sMAPE / WAPE | Alternatives when appropriate |
| Interval coverage | Checked when prediction intervals are implemented |

All models are compared against the same baseline on the same test window. No accuracy target is promised until baseline performance has been measured on the chosen dataset.

**Explainability and uncertainty:** Feature importance reflects associations within the model, not causation. Prediction intervals, where available, are labelled with their level and underlying assumptions.

## Scenario Simulation

A **scenario** is a named set of alternative future input assumptions. ORACLE re-runs the trained pipeline with those inputs and compares the result to the baseline forecast.

Example scenario inputs (only where the model was trained with a compatible feature):

- **Temperature:** a custom future series or a degree/percentage adjustment
- **Calendar:** weekday, weekend, and holiday indicators
- **Industrial activity:** a user-provided index or adjustment
- **Population:** a planning assumption

Rules:

- Only features the model supports can be changed
- Baseline and scenario assumptions are shown side by side, with absolute and relative differences
- A warning is shown when inputs fall outside the training-data range
- Scenario inputs and the model version used are stored with each scenario
- Results are never presented as certain predictions or proof of causation

## Data

**Example schema** (adjust to match the chosen public dataset):

| Column | Type | Required | Description |
| --- | --- | --- | --- |
| `timestamp` | Datetime | Yes | Consistent timezone and interval |
| `demand` | Numeric | Yes | Electricity consumption in a declared unit (e.g. MW) |
| `temperature` | Numeric | Optional | °C |
| `is_holiday` | Boolean / category | Optional | Holiday indicator |
| `industrial_activity` | Numeric | Optional | Documented activity index |
| `population` | Numeric | Optional | Aligned to geography and period |

Sample CSV (illustrative values only, not real measurements):

```csv
timestamp,demand_mw,temperature_c,is_holiday
2025-01-01 00:00,120.5,18.2,1
2025-01-01 01:00,115.3,17.9,1
2025-01-01 02:00,109.8,17.5,1
```

**Data governance:** Use public or synthetic data only, and avoid personal or confidential utility data. For every dataset, record the source URL, download date, license, geography, time zone, sampling frequency, units, and preprocessing decisions. Do not redistribute data unless its license allows it.

## API Overview

All endpoints validate payloads, enforce ownership, return consistent errors, and are documented through OpenAPI.

| Method | Endpoint | Purpose | Access |
| --- | --- | --- | --- |
| POST | `/api/auth/register` | Create account | Public |
| POST | `/api/auth/login` | Authenticate | Public |
| GET | `/api/me` | Current user | Authenticated |
| POST | `/api/datasets` | Upload dataset | Authenticated |
| GET | `/api/datasets` | List datasets | Authenticated |
| GET | `/api/datasets/{id}/preview` | Preview and quality summary | Owner/Admin |
| POST | `/api/forecasts` | Create forecast job | Authenticated |
| GET | `/api/forecasts/{id}` | Job status and summary | Owner/Admin |
| GET | `/api/forecasts/{id}/points` | Forecast series | Owner/Admin |
| POST | `/api/forecasts/{id}/scenarios` | Create and run scenario | Owner/Admin |
| GET | `/api/forecasts/{id}/scenarios` | List scenarios | Owner/Admin |
| GET | `/api/forecasts/{id}/report` | Export report | Owner/Admin |
| GET | `/api/admin/jobs` | Monitor background jobs | Admin |

## Database Design

| Table | Purpose |
| --- | --- |
| `users` | Accounts and roles |
| `datasets` | Dataset metadata, file path, hash, schema |
| `dataset_versions` | Row count, date range, quality report per version |
| `models` | Model registry: algorithm, version, config, artifact path |
| `forecast_runs` | Experiment records: dataset version, model, horizon, status, metrics |
| `forecast_points` | Actual, predicted, and bound values per timestamp |
| `scenarios` | Scenario assumptions and result summaries |
| `audit_logs` | Key user actions |

Large series and uploaded files may live in file or object storage, with database references.

## Getting Started

> Setup steps below are a **template**. Update them once the repository structure and dependencies are finalized.

### Prerequisites

- Python 3.x and Node.js (versions to be pinned)
- PostgreSQL
- Redis (only if using RQ/Celery)
- Docker and Docker Compose (optional)

### Suggested layout

```
oracle/
├── backend/        # FastAPI app, services, ML pipelines
├── frontend/       # React + TypeScript app
├── data/           # Sample / demo datasets (license permitting)
├── notebooks/      # Training and evaluation notebooks
├── docs/           # PRD, diagrams, reports
└── docker-compose.yml
```

### Configuration

Secrets and paths are supplied through environment variables (never committed):

```
DATABASE_URL=
SECRET_KEY=
STORAGE_PATH=
MAX_UPLOAD_MB=
```

### Run locally (to be completed)

```bash
# Backend
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
alembic upgrade head          # run migrations and seed demo data
uvicorn app.main:app --reload

# Frontend
cd frontend
npm install
npm run dev
```

Or, with Docker:

```bash
docker compose up --build
```

## Testing

| Area | Acceptance criteria |
| --- | --- |
| Authentication | Valid users sign in; invalid credentials rejected; protected routes require auth |
| Upload validation | Valid CSV accepted; malformed, oversized, or unsupported files rejected with useful messages |
| Data quality | Duplicates, missing values, and irregular intervals reported accurately |
| Time-series split | Training data precedes validation and test data; no future leakage |
| Forecasting | Runs store model, dataset version, horizon, predictions, and metrics |
| Scenario simulation | Only supported inputs accepted; outputs comparable to baseline |
| Explainability | Names the method and avoids causal claims |
| Authorization | Users cannot access others' datasets or runs |
| Export | Reports include provenance, model, horizon, metrics, and limitations |
| Usability | A test user can complete the sample workflow |

**Demo acceptance scenario:** sign in with a demo account → load the sample dataset → review data quality → generate a baseline forecast → view metrics and charts → create and compare one what-if scenario → export a report and verify assumptions and caveats are included.

## Project Plan

Approximately 12 weeks, adjustable to team size and academic calendar.

| Week | Work package |
| --- | --- |
| 1 | Requirements, literature review, dataset selection |
| 2 | Architecture, schema, wireframes |
| 3 | Data ingestion and validation |
| 4 | Preprocessing and baseline model |
| 5 | XGBoost / selected ML model |
| 6 | Forecast API and result storage |
| 7 | Scenario engine |
| 8 | Explainability and uncertainty |
| 9 | React dashboard |
| 10 | Integration and report export |
| 11 | Testing, security checks, benchmarking |
| 12 | Deployment and academic submission |

**Final deliverables:** source repository with setup instructions, runnable application, dataset notes, training scripts and results, PRD/SRS, architecture/UML/ER diagrams, test cases and results, final report and slides, demo script and viva preparation.

## Scope and Limitations

**Out of scope for the initial release**

- Real-time control of electrical infrastructure or automatic dispatch
- Guaranteeing future demand or claiming certainty about simulated outcomes
- Integration with utility operational systems
- Validated forecasts for every city or region
- Autonomous high-stakes decisions without human review

**Key assumptions:** at least one suitable, legally usable historical dataset is available; scenarios are meaningful only for variables represented in the model; accuracy depends on data quality, geography, horizon, and changing real-world conditions.

## Security and Responsible AI

- Passwords hashed with a modern algorithm; secrets kept in environment variables
- HTTPS, secure token/session handling in deployment
- File type, size, and content validation; protection against malicious uploads and path traversal
- Authorization and ownership checks on every relevant API
- Limits on upload size, job duration, and resource use
- No private data in logs or error messages
- Dataset and account deletion supported
- Forecasts clearly labelled as estimates, with uncertainty and limitations shown
- Explanations avoid causal language unless supported by a causal study

## Roadmap

- Additional domain modules (traffic, water, agriculture, inventory)
- Scheduled ingestion from approved public APIs
- Probabilistic forecasting with multiple quantiles
- Drift detection and retraining recommendations
- Model registry and experiment tracking across versions
- Natural-language querying of forecasts and reports
- Geospatial views for regional forecasts
- Collaborative workspaces and shared scenarios

## References

- [Scikit-learn](https://scikit-learn.org/stable/)
- [XGBoost](https://xgboost.readthedocs.io/)
- [PyTorch](https://pytorch.org/docs/stable/index.html)
- [FastAPI](https://fastapi.tiangolo.com/)
- [PostgreSQL](https://www.postgresql.org/docs/)
- [SHAP](https://shap.readthedocs.io/)
- [Forecasting: Principles and Practice (Hyndman & Athanasopoulos)](https://otexts.com/fpp3/)
- [NIST AI Risk Management Framework](https://www.nist.gov/itl/ai-risk-management-framework)

## License

To be decided by the project team. Check the license of any dataset before redistributing it.