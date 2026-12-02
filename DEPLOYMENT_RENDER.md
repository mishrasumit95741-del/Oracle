# ORACLE — Render Deployment Guide

Deploy the complete ORACLE Predictive Intelligence Platform using a single
Render Blueprint (`render.yaml`).

## Architecture

| Service | Render Type | Purpose |
|---------|-------------|---------|
| `oracle-frontend` | Static Site | React + Vite SPA (production build) |
| `oracle-backend` | Web Service | FastAPI API (Python) |
| `oracle-db` | PostgreSQL | Production database (SQLAlchemy + Alembic) |

**No separate ML worker is required.** The `worker/` directory contains only
empty stubs (`main.py`, `poller.py`, `config.py` are 0 bytes). Forecasting runs
synchronously inside FastAPI using the baseline models in
`backend/app/forecasting/baseline.py` (naive + seasonal-naive).

## Prerequisites

- GitHub account with the repository pushed
- Render account (https://render.com)
- The `render.yaml` file at the repository root

## Deployment Steps

### 1. Push code to GitHub

```bash
cd D:\Oracle
git add .
git commit -m "Prepare for Render deployment"
git push origin main
```

Do **not** commit `.env` files. The `.gitignore` already excludes `.venv` and
`__pycache__`. Ensure `.env` is not tracked:

```bash
git check-ignore .env
```

### 2. Sign in to Render

Go to https://render.com and log in (or sign up).

### 3. Create Blueprint

1. In the Render dashboard, click **New +** → **Blueprint**.
2. Click **Connect a repository** and select
   `mishrasumit95741-del/Oracle`.
3. Select the branch to deploy (typically `main`).
4. Render will detect the `render.yaml` and show the services to be created:
   - `oracle-backend` (Web Service)
   - `oracle-frontend` (Static Site)
   - `oracle-db` (PostgreSQL)

### 4. Review detected services

Verify the following before applying:

| Service | Root Dir | Build Command | Start Command |
|---------|----------|---------------|---------------|
| oracle-backend | `backend` | `pip install --no-cache-dir -r requirements.txt && alembic upgrade head` | `uvicorn app.main:app --host 0.0.0.0 --port $PORT` |
| oracle-frontend | `frontend` | `npm ci && npm run build` | (static, publish `dist`) |
| oracle-db | — | — | — |

### 5. Enter required secrets

Render will prompt for the following. **Do not skip these** — they are marked
`sync: false` in the blueprint and must be entered manually:

| Variable | Service | Notes |
|----------|---------|-------|
| `SECRET_KEY` | oracle-backend | Generate a strong random string (32+ chars). Render can auto-generate if you leave the blueprint's `generateValue: true`. |
| `CORS_ORIGINS` | oracle-backend | Must match your deployed frontend URL (e.g. `https://oracle-frontend.onrender.com`). You won't know this until after the first deploy. See Step 7. |
| `VITE_API_BASE_URL` | oracle-frontend | Set automatically from the backend service URL (via `fromService`). |
| `VITE_DEMO_MODE` | oracle-frontend | Set to `"false"` in production (real backend APIs). |

### 6. Apply Blueprint

Click **Apply** to create all services. Render will:

1. Provision the PostgreSQL database
2. Build and deploy the backend (running Alembic migrations)
3. Build and deploy the frontend static site

This can take 5–15 minutes on first deploy.

### 7. Update CORS_ORIGINS after first deploy

After the frontend service is deployed, note its public URL from the Render
dashboard (typically `https://oracle-frontend.onrender.com`).

Then go to **oracle-backend** → **Environment** and set:

```
CORS_ORIGINS=https://oracle-frontend.onrender.com
```

Save and redeploy the backend.

### 8. Verify deployment

- **Backend health:** `https://oracle-backend.onrender.com/api/health` → `{"status":"ok"}`
- **API docs:** `https://oracle-backend.onrender.com/docs`
- **Frontend:** `https://oracle-frontend.onrender.com`

### 9. End-to-end smoke test

1. Open the frontend URL.
2. Register a new account (or log in).
3. Upload a CSV dataset (must have a timestamp column and a numeric target column).
4. Save the column mapping.
5. Run a forecast (naive or seasonal-naive baseline).
6. View forecast results and export CSV report.
7. Test scenario simulation.

## Production Environment Variable Checklist

### Backend (`oracle-backend`)

| Variable | Required | Source | Example |
|----------|----------|--------|---------|
| `APP_ENV` | Yes | Blueprint | `production` |
| `LOG_LEVEL` | No | Blueprint | `INFO` |
| `DATABASE_URL` | Yes | From `oracle-db` | Auto-injected |
| `SECRET_KEY` | Yes | Manual / auto-generated | `s3cr3t-k3y...` |
| `STORAGE_ROOT` | No | Blueprint | `/var/data/storage/uploads` |
| `MAX_UPLOAD_SIZE` | No | Blueprint | `10485760` |
| `CORS_ORIGINS` | Yes | Manual | `https://oracle-frontend.onrender.com` |
| `ALLOWED_UPLOAD_EXTENSIONS` | No | Blueprint | `.csv` |

### Frontend (`oracle-frontend`)

| Variable | Required | Source | Example |
|----------|----------|--------|---------|
| `VITE_API_BASE_URL` | Yes | From `oracle-backend` | Auto-injected |
| `VITE_DEMO_MODE` | Yes | Blueprint | `false` |

## Required GitHub Changes

Before deploying, ensure the following are committed to the repository:

1. **`render.yaml`** (new) — at repository root
2. **`frontend/public/_redirects`** (new) — SPA fallback for React Router
3. **`.gitignore`** — already excludes `.venv` and `__pycache__`. Add `.env` if not present:

```
.env
.env.local
.env.*.local
```

Do **not** commit `.env`, `.env.production`, or any file containing secrets.

## Render Dashboard Setup Instructions

1. **Log in** to https://render.com
2. **Dashboard** → **New +** → **Blueprint**
3. **Connect repository:** `mishrasumit95741-del/Oracle`
4. **Select branch:** `main` (or your production branch)
5. **Review services:** Confirm all three services are detected correctly
6. **Enter secrets:** `SECRET_KEY`, `CORS_ORIGINS` (see Step 7 above)
7. **Apply Blueprint:** Wait for all services to become healthy
8. **Update CORS_ORIGINS** in backend environment after frontend URL is known
9. **Verify:** Test health endpoint and full user flow

## Expected Public URLs

| Service | Expected URL |
|---------|--------------|
| Frontend | `https://oracle-frontend.onrender.com` |
| Backend API | `https://oracle-backend.onrender.com` |
| API Docs | `https://oracle-backend.onrender.com/docs` |
| Health Check | `https://oracle-backend.onrender.com/api/health` |

*(Exact subdomain may vary if the name is already taken.)*

## Remaining Manual Requirements

1. **CORS_ORIGINS** — Must be updated in the backend environment after the
   frontend service URL is known (Render cannot predict the static site URL
   before creation).
2. **SECRET_KEY** — Generate a strong, unique value. Do not reuse the default
   `change-me-in-production`.
3. **Post-production CORS tightening** — Once the frontend URL is confirmed,
   remove any localhost entries from `CORS_ORIGINS`.

## Known Limitations

1. **Ephemeral file storage** — Uploaded CSV datasets are stored on the
   backend's local filesystem (`/var/data/storage/uploads`). On Render Web
   Services, the filesystem is ephemeral and files are lost on redeploy.
   Datasets must be re-uploaded after each backend redeployment. For
   persistent storage, integrate S3-compatible object storage (see
   `backend/app/storage/storage_interface.py` — the `LocalStorage` class can be
   replaced with an S3 implementation).

2. **No separate ML worker** — The `worker/` directory contains empty stubs.
   Forecasting is synchronous inside FastAPI. Large datasets or long-running
   forecasts may timeout. For production workloads with heavy ML, implement
   the worker and add a queue (e.g. Redis + RQ/Celery).

3. **Render free tier** — Web Services spin down after inactivity. The first
   request after a spin-down may take 30+ seconds. Consider a paid plan for
   production use.

4. **SQLite fallback removed** — Production uses PostgreSQL only. The local
   SQLite fallback (`oracle_local.db`) is not used in production.

5. **ML package (`ml/`)** — The separate ML package in `ml/` is not integrated
   into the backend. It contains XGBoost, Random Forest, etc., but the backend
   only uses naive/seasonal-naive baselines.

## Troubleshooting

| Issue | Solution |
|-------|----------|
| Backend build fails on `alembic upgrade head` | Ensure `DATABASE_URL` is set and the PostgreSQL service is healthy. Check Render logs. |
| Frontend shows blank page | Verify `VITE_API_BASE_URL` points to the correct backend URL. Check browser console for CORS errors. |
| CORS errors | Update `CORS_ORIGINS` in backend environment to include the frontend URL. |
| Login/register fails | Ensure `VITE_DEMO_MODE` is `"false"` in production. Demo mode uses localStorage only. |
| File upload fails | Verify file is CSV, under 10 MB, and UTF-8 encoded. Check `MAX_UPLOAD_SIZE`. |
| Database connection fails | Verify `DATABASE_URL` uses `postgresql+psycopg://` format (not `postgres://`). |

## Rollback

Render supports manual rollback from the dashboard:

1. Go to the service → **Deploys**
2. Select the previous successful deploy
3. Click **Redeploy this commit**

Database migrations are not automatically rolled back. If a migration caused
issues, revert the migration code and run `alembic downgrade` manually via the
Render shell.
