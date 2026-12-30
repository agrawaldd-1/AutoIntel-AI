# AutoIntel AI — Deployment Guide (Render + Vercel + MongoDB Atlas)

> **Important**: Dataset redistribution permissions for `cardekho_dataset.csv` and derived `car_catalog.csv` are unresolved. Do **not** upload restricted datasets or derived artifacts to public storage. Provision `v1.1.1` artifacts only via private authenticated storage after resolving permissions.

## 1. Blueprint Overview (`render.yaml` + `frontend/vercel.json`)
- **ML Service (`autointel-ml`)**: Render Native Python `3.12.10` (`ml-service/`), single-worker Uvicorn (`--workers 1`), conservative CPU thread limits (`OMP_NUM_THREADS=1`, `OPENBLAS_NUM_THREADS=1`, `MKL_NUM_THREADS=1`), fail-closed artifact provisioning via `python start_render.py`.
- **Backend API (`autointel-backend`)**: Render Native Node.js (`backend/`), readiness check `GET /api/health/ready` verifying both MongoDB Atlas connection and ML Service readiness.
- **Frontend (`frontend/`)**: Vercel SPA with `vercel.json` client-side route rewrites and security headers.

## 2. Exact Commands & Environment Variables

### A. `autointel-ml` (Render Python 3.12)
- **Root Directory**: `ml-service`
- **Build Command**: `pip install -r requirements.txt`
- **Start Command**: `python start_render.py` (or `bash start.sh`)
- **Health Check Path**: `/health/ready` (`200` when ready, `503` when artifacts unavailable)
- **Required Env Vars**:
  - `PYTHON_VERSION=3.12.10`
  - `ARTIFACTS_DIR=./artifacts`
  - `OMP_NUM_THREADS=1`, `OPENBLAS_NUM_THREADS=1`, `MKL_NUM_THREADS=1`
  - `ARTIFACT_ARCHIVE_URL=https://api.github.com/repos/<owner>/<private-repo>/contents/autointel_artifacts_v1.1.1.zip` (GitHub REST Contents API automatically receives `Accept: application/vnd.github.raw+json`; `ARTIFACT_AUTH_TOKEN` is never forwarded to untrusted hosts or across redirects)
  - `ARTIFACT_ARCHIVE_SHA256=8c8438e35467cfd1cbf88d7370567ae8d5ec68dbe17e9218704d78f77e516f7a`
  - `ARTIFACT_AUTH_TOKEN=<Fine-grained GitHub PAT with Contents: Read-only on the private artifact repo>`
  - `ALLOWED_ORIGINS=https://<your-backend>.onrender.com,https://<your-frontend>.vercel.app`

### B. `autointel-backend` (Render Node.js)
- **Root Directory**: `backend`
- **Build Command**: `npm install`
- **Start Command**: `npm start`
- **Health Check Path**: `/api/health/ready`
- **Required Env Vars**:
  - `NODE_ENV=production`
  - `MONGODB_URI=<MongoDB Atlas URI>`
  - `JWT_SECRET=<Strong random secret, >= 32 characters>`
  - `ML_SERVICE_URL=https://<your-ml-service>.onrender.com`
  - `ML_TIMEOUT_MS=15000`
  - `FRONTEND_URL=https://<your-frontend>.vercel.app`

### C. `frontend` (Vercel)
- **Root Directory**: `frontend`
- **Build Command**: `npm run build`
- **Output Directory**: `dist`
- **Required Env Vars**:
  - `VITE_API_BASE_URL=https://<your-backend>.onrender.com/api`

## 3. Manual Deployment Steps (When Authorized)
1. Upload `autointel_artifacts_v1.1.1.zip` to private object storage (S3 / GCS / Cloudflare R2) once dataset permissions are confirmed.
2. Create Render services from `render.yaml` (or manually) and set secret env vars (`ARTIFACT_ARCHIVE_URL`, `ARTIFACT_ARCHIVE_SHA256`, `ARTIFACT_AUTH_TOKEN`, `MONGODB_URI`, `JWT_SECRET`).
3. Deploy `autointel-ml` first and verify `GET /health/ready` returns `200` (`model_version: 1.1.1`).
4. Deploy `autointel-backend` and verify `GET /api/health/ready` returns `200` (`mongodb: connected`).
5. Deploy `frontend` on Vercel with `VITE_API_BASE_URL` pointing to `autointel-backend`, then update `FRONTEND_URL` / `ALLOWED_ORIGINS`.
