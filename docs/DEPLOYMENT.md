# AutoIntel AI — Deployment Guide (Native Runtimes)

## 1. ML Inference Service (Render Native Python Runtime)
- **Root Directory**: `ml-service`
- **Build Command**: `pip install -r requirements.txt`
- **Start Command**: `uvicorn main:app --host 0.0.0.0 --port $PORT`
- **Environment Variables**:
  - `ARTIFACTS_DIR=./artifacts`
  - `ALLOWED_ORIGINS=https://<your-backend>.onrender.com,https://<your-frontend>.vercel.app`

## 2. Backend API (Render Native Node.js Runtime)
- **Root Directory**: `backend`
- **Build Command**: `npm install`
- **Start Command**: `npm start`
- **Environment Variables**:
  - `MONGODB_URI=<MongoDB Atlas Connection String>`
  - `JWT_SECRET=<Strong Random Secret>`
  - `ML_SERVICE_URL=https://<your-ml-service>.onrender.com`
  - `FRONTEND_URL=https://<your-frontend>.vercel.app`
  - `NODE_ENV=production`

## 3. Frontend (Vercel)
- **Root Directory**: `frontend`
- **Build Command**: `npm run build`
- **Output Directory**: `dist`
- **Environment Variables**:
  - `VITE_API_BASE_URL=https://<your-backend>.onrender.com/api`
