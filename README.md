# 🛡️ InsureIQ — AI Insurance Bundle Advisor

> Intelligent Insurance Bundle Recommendation System powered by Machine Learning

[![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![React](https://img.shields.io/badge/React-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![LightGBM](https://img.shields.io/badge/LightGBM-02569B?style=for-the-badge&logo=microsoft&logoColor=white)](https://lightgbm.readthedocs.io/)
[![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white)](https://docker.com/)
[![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)

---

## 📋 Table of Contents

- [Overview](#overview)
- [Architecture](#architecture)
- [Tech Stack](#tech-stack)
- [Features](#features)
- [API Endpoints](#api-endpoints)
- [Getting Started](#getting-started)
- [Docker Deployment](#docker-deployment)
- [Project Structure](#project-structure)
- [Model Details](#model-details)
- [Team](#team)

---

## Overview

**InsureIQ** is a full-stack AI-powered platform that recommends the optimal insurance coverage bundle for customers based on their demographic profile, risk history, and policy preferences.

Built for the **DataQuest Hackathon — Intelligent Insurance Bundle Recommendation**, the system combines a high-performance LightGBM classifier with an interactive React dashboard, exposed through a production-ready FastAPI backend.

### Key Highlights

- 🎯 **10-class multi-class classification** across insurance bundles
- 📊 **37 engineered features** from raw customer data
- 🔍 **SHAP-style explainability** via LightGBM feature contributions
- ⚡ **Real-time inference** with sub-10ms prediction latency
- 🎨 **Interactive What-If Simulator** with live parameter tuning
- 📈 **Model Analytics Dashboard** with per-class metrics

---

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                         Frontend                             │
│         React 18 + Vite + TailwindCSS + Recharts            │
│  ┌──────────┬──────────┬──────────────┬──────────────┐      │
│  │   Home   │ Predict  │  Simulator   │  Analytics   │      │
│  │  (Hero)  │ (Wizard) │ (What-If)    │ (Dashboard)  │      │
│  └──────────┴──────────┴──────────────┴──────────────┘      │
└──────────────────────────┬──────────────────────────────────┘
                           │ HTTP / JSON
┌──────────────────────────▼──────────────────────────────────┐
│                      FastAPI Backend                         │
│  ┌──────────┬──────────┬──────────┬──────────┬──────────┐   │
│  │ /health  │ /predict │ /explain │/simulate │/analytics│   │
│  └──────────┴──────────┴──────────┴──────────┴──────────┘   │
│                           │                                  │
│              ┌────────────▼────────────────┐                 │
│              │     Model Service           │                 │
│              │  Feature Engineering (37)   │                 │
│              │  Label + Freq Encoding      │                 │
│              │  LGBMClassifier (300 trees) │                 │
│              │  SHAP Contributions         │                 │
│              └─────────────────────────────┘                 │
└──────────────────────────────────────────────────────────────┘
                           │
┌──────────────────────────▼──────────────────────────────────┐
│                    Docker Compose                            │
│         Backend (Python 3.12) + Frontend (Nginx)            │
└──────────────────────────────────────────────────────────────┘
```

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| **ML Model** | LightGBM (LGBMClassifier), scikit-learn |
| **Backend** | Python 3.12, FastAPI, Uvicorn, Pydantic |
| **Frontend** | React 18, Vite 5, TailwindCSS 3, Framer Motion, Recharts |
| **Infrastructure** | Docker, Docker Compose, Nginx, GitHub Actions CI/CD |
| **Explainability** | LightGBM `pred_contrib` (SHAP-based tree contributions) |

---

## Features

### 🧠 Smart Prediction (Multi-Step Wizard)
A guided 3-step form that collects customer demographics, insurance history, and coverage preferences, then displays the AI recommendation with confidence scores and explainability waterfall.

### 🎛️ What-If Simulator
Interactive sliders for all customer parameters with **real-time** prediction updates. Includes a radar chart showing the customer's risk profile and a probability breakdown for all 10 bundles.

### 📊 Model Analytics Dashboard
- Per-class F1 scores (horizontal bar chart)
- Top 15 feature importance (gain-based)
- Training data class distribution (donut chart)
- Model KPIs: type, trees, features, macro F1

### 🔍 Explainability
Every prediction comes with a **feature contribution waterfall** showing the top 15 features that pushed the prediction toward or away from each bundle, powered by LightGBM's native SHAP-based `pred_contrib`.

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/health` | Health check with model info |
| `GET` | `/bundles` | All 10 insurance bundle metadata |
| `POST` | `/predict` | Predict best bundle for a customer |
| `POST` | `/explain` | Feature contribution explanation |
| `POST` | `/simulate` | What-if prediction (same as predict) |
| `GET` | `/analytics` | Model metrics and feature importance |

### Example Request

```bash
curl -X POST http://localhost:8000/predict \
  -H "Content-Type: application/json" \
  -d '{
    "Adult_Dependents": 2,
    "Child_Dependents": 1,
    "Estimated_Annual_Income": 55000,
    "Employment_Status": "Employed_FullTime",
    "Region_Code": "REG_042",
    "Existing_Policyholder": 1,
    "Deductible_Tier": "Tier_2_Mid_Ded",
    "Payment_Schedule": "Monthly_EFT"
  }'
```

### Example Response

```json
{
  "predicted_bundle": 3,
  "predicted_name": "Family_Comprehensive",
  "confidence": 0.4731,
  "top_predictions": [...],
  "all_probabilities": [...],
  "customer_profile": {
    "family_size": 0.5,
    "income_level": 0.55,
    "risk_history": 0.0,
    "policy_maturity": 0.0,
    "coverage_complexity": 0.0
  }
}
```

---

## Getting Started

### Prerequisites

- Python 3.10+
- Node.js 18+
- (Optional) Docker & Docker Compose

### Backend Setup

```bash
cd backend
pip install -r requirements.txt

# Place your trained model.pkl in the backend/ directory
# (or set MODEL_PATH environment variable)

uvicorn main:app --host 0.0.0.0 --port 8000
```

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

The frontend runs on `http://localhost:3000` and proxies API calls to the backend on port 8000.

### Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `MODEL_PATH` | `./model.pkl` | Path to trained model artifact |
| `VITE_API_URL` | `http://localhost:8000` | Backend API URL (frontend) |

---

## Docker Deployment

### Using Docker Compose (Recommended)

```bash
# Place model.pkl in the project root or backend/ directory
docker-compose up --build
```

This starts:
- **Backend** on port `8000`
- **Frontend** (Nginx) on port `3000`

### Individual Containers

```bash
# Backend
docker build -f Dockerfile.backend -t insureiq-backend .
docker run -p 8000:8000 insureiq-backend

# Frontend
docker build -f Dockerfile.frontend -t insureiq-frontend .
docker run -p 3000:80 insureiq-frontend
```

---

## Project Structure

```
.
├── backend/
│   ├── main.py              # FastAPI application & endpoints
│   ├── model_service.py     # Model loading, feature engineering, inference
│   ├── schemas.py           # Pydantic request/response models
│   ├── bundles.py           # Insurance bundle metadata (10 classes)
│   ├── requirements.txt     # Python dependencies
│   └── model.pkl            # Trained LGBMClassifier (not in repo)
├── frontend/
│   ├── src/
│   │   ├── api.js           # API client functions
│   │   ├── App.jsx          # React Router setup
│   │   ├── main.jsx         # Entry point
│   │   ├── index.css        # Global styles + glassmorphism
│   │   ├── components/
│   │   │   ├── Layout.jsx   # Sidebar navigation
│   │   │   └── BundleCard.jsx # Animated bundle result card
│   │   └── pages/
│   │       ├── Home.jsx     # Landing page with hero & stats
│   │       ├── Predict.jsx  # Multi-step prediction wizard
│   │       ├── Simulator.jsx # What-if interactive simulator
│   │       └── Analytics.jsx # Model performance dashboard
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── index.html
├── report/
│   └── report.tex           # Technical report (LaTeX)
├── .github/
│   └── workflows/
│       └── ci.yml           # CI/CD pipeline
├── Dockerfile.backend
├── Dockerfile.frontend
├── docker-compose.yml
├── nginx.conf
└── README.md
```

---

## Model Details

| Property | Value |
|----------|-------|
| **Algorithm** | LightGBM (LGBMClassifier) |
| **Task** | Multi-class classification (10 classes) |
| **Estimators** | 300 |
| **Learning Rate** | 0.1 |
| **Num Leaves** | 31 |
| **Features** | 37 (26 raw + 11 engineered) |
| **CV Macro F1** | 0.629 |

### Engineered Features

| Feature | Type | Description |
|---------|------|-------------|
| `Month_Sin`, `Month_Cos` | Cyclical | Sine/cosine encoding of policy start month |
| `Day_Sin`, `Day_Cos` | Cyclical | Sine/cosine encoding of policy start day |
| `Total_Dependents` | Aggregation | Sum of adult + child + infant dependents |
| `Income_Per_Capita` | Ratio | Income / (dependents + 1) |
| `Log_Income` | Transform | log1p of annual income |
| `Claims_Rate` | Ratio | Claims / (policy duration + 1) |
| `V_x_R` | Interaction | Vehicles × custom riders |
| `Broker_ID_Freq` | Frequency | Frequency encoding of broker ID |
| `Region_Code_Freq` | Frequency | Frequency encoding of region code |

### Encoding Strategy

- **Label Encoding**: 9 categorical columns (Region_Code, Broker_Agency_Type, Deductible_Tier, Acquisition_Channel, Payment_Schedule, Employment_Status, Policy_Start_Month, Policy_Start_Year, Broker_ID)
- **Frequency Encoding**: High-cardinality columns (Broker_ID, Region_Code)

---

## Team

**DataQuest Hackathon 2026** — Intelligent Insurance Bundle Recommendation

---

## License

This project was built for the DataQuest Hackathon competition. All rights reserved.
