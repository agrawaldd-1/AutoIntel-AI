# AutoIntel AI — Deployment Guide (Native Runtimes)

## 1. ML Inference Service (Render Native Python 3.12 Runtime)
- **Root Directory**: `ml-service`
- **Python Version**: `3.12.x` (aligned with `v1.1.1` Colab training runtime)
- **Build Command**: `pip install -r requirements.txt`
- **Start Command**: `uvicorn main:app --host 0.0.0.0 --port $PORT`
- **Health Checks**:
  - Liveness: `GET /health/live` (returns `200`)
  - Readiness: `GET /health/ready` (returns `200` when manifest + `v1.1.1` artifacts pass SHA-256 & dependency checks; `503` otherwise)
- **Measured Footprint (`v1.1.1`)**: Artifact load time **0.40 s**, Peak Working Set RAM **193.3 MB** (fits within 512 MB free-tier instances).
- **Environment Variables**:
  - `ARTIFACTS_DIR=./artifacts`
  - `ALLOWED_ORIGINS=https://<your-backend>.onrender.com,https://<your-frontend>.vercel.app`

### Secure Private Artifact Provisioning (Subject to Dataset Permissions)
Because `.joblib` binaries and `car_catalog.csv` are excluded from the public repository:
1. **Private Object Storage (Recommended)**: Store `autointel_artifacts_v1.1.1.zip` in a private S3 / GCS / Cloudflare R2 bucket and fetch/verify it at container/instance startup using a short-lived signed URL or IAM credential before starting Uvicorn.
2. **Render Persistent Disk / Secret Files**: Mount a private Render Disk at `/opt/render/project/src/ml-service/artifacts` and upload verified `v1.1.1` artifacts directly over SSH/SFTP.

## 2. Backend API (Render Native Node.js Runtime)
- **Root Directory**: `backend`
- **Build Command**: `npm install`
- **Start Command**: `npm start`
- **Health Checks**: `GET /api/health/live` (`200`), `GET /api/health/ready` (`503` if ML service unavailable)
- **Environment Variables**:
  - `MONGODB_URI=<MongoDB Atlas Connection String>`
  - `JWT_SECRET=<Strong Random Secret, min 32 chars — required in production>`
  - `ML_SERVICE_URL=https://<your-ml-service>.onrender.com`
  - `ML_TIMEOUT_MS=15000`
  - `FRONTEND_URL=https://<your-frontend>.vercel.app`
  - `NODE_ENV=production`

## 3. Frontend (Vercel)
- **Root Directory**: `frontend`
- **Build Command**: `npm run build`
- **Output Directory**: `dist`
- **Environment Variables**:
  - `VITE_API_BASE_URL=https://<your-backend>.onrender.com/api`
