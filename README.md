# Influencer Affiliate Sales & Payment Tracking Platform

Full-stack platform to track influencer-driven sales, payments, and AI-powered insights.

## 🧱 Tech Stack

- **Frontend**: React 18 + Vite + Recharts + TailwindCSS + Axios
- **Backend**: Node.js + Express + JWT + Mongoose
- **Database**: MongoDB
- **AI Service**: Python (FastAPI) — sales prediction (Linear Regression) + OpenAI insights
- **Auth**: JWT, role-based (admin / influencer / finance)

## 📁 Project Structure

```
influencer-platform/
├── backend/         # Express REST API
├── frontend/        # React dashboard
├── ai-service/      # Python FastAPI ML service
└── README.md
```

## 🚀 Setup (Local — VS Code)

### 1. Prerequisites
- Node.js 18+
- Python 3.10+
- MongoDB running locally on `mongodb://localhost:27017` (or Atlas URI)

### 2. Backend
```bash
cd backend
npm install
cp .env.example .env   # Edit with your MONGO_URI, JWT_SECRET, OPENAI_API_KEY
npm run seed           # (optional) seed demo data
npm run dev            # http://localhost:5000
```

### 3. AI Service
```bash
cd ai-service
python -m venv venv
source venv/bin/activate    # Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

### 4. Frontend
```bash
cd frontend
npm install
npm run dev            # http://localhost:5173
```

## 🔐 Demo Accounts (after seeding)
- Admin: `admin@brand.com` / `admin123`
- Influencer: `alice@influencer.com` / `pass123`
- Finance: `finance@brand.com` / `finance123`

## 🎯 Features

| Feature | Status |
|---|---|
| JWT Auth + 3 Roles | ✅ |
| Affiliate link/code generator | ✅ |
| Click + conversion tracking (`/track/:code`) | ✅ |
| Sales recording with commission | ✅ |
| Payment lifecycle (Pending → Approved → Paid) | ✅ |
| Dashboard charts (Line / Bar / Pie) | ✅ |
| CSV + PDF export | ✅ |
| AI: Sales prediction (next 7/30 days) | ✅ |
| AI: Performance insights (OpenAI) | ✅ |
| AI: Fraud detection (z-score click anomalies) | ✅ |
| Mobile responsive | ✅ |

## 🔗 Affiliate Link Format
```
http://yourstore.com/product?ref=INFLUENCER123
```
The frontend redirector hits `GET /api/track/:code` which logs the click then 302s to the destination.

## 📡 Key API Endpoints

| Method | Endpoint | Role |
|---|---|---|
| POST | `/api/auth/register` | public |
| POST | `/api/auth/login` | public |
| GET  | `/api/influencers` | admin |
| POST | `/api/influencers` | admin |
| GET  | `/api/track/:code` | public (redirect) |
| POST | `/api/sales` | admin/system |
| GET  | `/api/sales` | all (filtered by role) |
| GET  | `/api/payments` | admin/finance/influencer |
| PATCH| `/api/payments/:id` | admin/finance |
| GET  | `/api/analytics/overview` | admin/finance |
| GET  | `/api/ai/predict/:influencerId` | admin |
| GET  | `/api/ai/insights/:influencerId` | admin |
| GET  | `/api/ai/fraud` | admin |
| GET  | `/api/export/sales.csv` | admin/finance |
| GET  | `/api/export/payments.pdf` | admin/finance |

## 🧠 AI Service Endpoints (Python)
- `POST /predict` — body: `{ "history": [{date, amount}, ...], "days": 7 }`
- `POST /insights` — body: `{ "influencer": {...}, "sales": [...] }`
- `POST /fraud` — body: `{ "clicks_per_day": [...] }`

The Express backend proxies to these endpoints.

## 📦 Deployment Suggestions
- Frontend → Vercel / Netlify
- Backend → Render / Railway
- AI Service → Render / Fly.io
- DB → MongoDB Atlas

---
Built as an AI Full-Stack Assignment deliverable.
"# Influencer-Platform" 
