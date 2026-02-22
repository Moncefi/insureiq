"""
Model service — loads model, engineers features, predicts, explains.
Matches the last submission (sub 2): LGBMClassifier with 37 features.
"""
import os
import hashlib
import json
import numpy as np
import pandas as pd
import joblib
from typing import Dict, Any, List
from collections import OrderedDict
from bundles import BUNDLE_NAMES

# ── Static Maps ──────────────────────────────────────────────
MONTH_MAP = {
    'January':1,'February':2,'March':3,'April':4,'May':5,'June':6,
    'July':7,'August':8,'September':9,'October':10,'November':11,'December':12
}


class LRUCache:
    """Simple LRU cache for prediction results."""
    def __init__(self, capacity: int = 256):
        self._cache: OrderedDict = OrderedDict()
        self._capacity = capacity
        self.hits = 0
        self.misses = 0

    @staticmethod
    def _make_key(data: Dict) -> str:
        canonical = json.dumps(data, sort_keys=True, default=str)
        return hashlib.md5(canonical.encode()).hexdigest()

    def get(self, data: Dict):
        key = self._make_key(data)
        if key in self._cache:
            self.hits += 1
            self._cache.move_to_end(key)
            return self._cache[key]
        self.misses += 1
        return None

    def put(self, data: Dict, result: Dict):
        key = self._make_key(data)
        self._cache[key] = result
        self._cache.move_to_end(key)
        if len(self._cache) > self._capacity:
            self._cache.popitem(last=False)


class ModelService:
    """Loads the trained LGBMClassifier and serves predictions."""

    def __init__(self, model_path: str = None):
        if model_path is None:
            candidates = [
                os.environ.get("MODEL_PATH", ""),
                os.path.join(os.path.dirname(__file__), "model.pkl"),
                os.path.join(os.path.dirname(__file__), "..", "submission", "model.pkl"),
                os.path.join(os.path.dirname(__file__), "..", "..", "submission", "model.pkl"),
            ]
            model_path = next((p for p in candidates if p and os.path.exists(p)), candidates[-1])

        print(f"[ModelService] Loading model from {model_path}")
        artifacts = joblib.load(model_path)

        self.model = artifacts["model"]              # LGBMClassifier
        self.feature_cols = artifacts["feature_cols"] # 37 features
        self.label_encoders = artifacts.get("label_encoders", {})
        self.freq_maps = artifacts.get("freq_maps", {})
        self.model_type = artifacts.get("model_type", "lightgbm")

        n_trees = self.model.n_estimators
        print(f"[ModelService] Loaded: {len(self.feature_cols)} features, {n_trees} trees (LGBMClassifier)")

        # Feature importance (normalized %)
        imp = np.array(self.model.feature_importances_, dtype=float)
        total = imp.sum() if imp.sum() > 0 else 1
        self.feature_importance = {
            self.feature_cols[i]: round(float(imp[i] / total * 100), 3)
            for i in range(len(self.feature_cols))
        }
        self.feature_importance_sorted = sorted(
            self.feature_importance.items(), key=lambda x: -x[1]
        )

        # Training stats (from CV)
        self.class_counts = [823, 1625, 36136, 4831, 13958, 479, 719, 2286, 6, 5]
        self.per_class_f1 = [0.5719, 0.6927, 0.8592, 0.4676, 0.5782, 0.6981, 0.6350, 0.6766, 0.2222, 0.8889]
        self.cv_f1 = 0.6290

        # Prediction cache (MLOps: avoid redundant computation)
        self._cache = LRUCache(capacity=256)

    # ── Feature Engineering (matches sub 2 solution.py) ───────

    def _engineer(self, df: pd.DataFrame) -> pd.DataFrame:
        """Feature engineering matching the last submission exactly."""
        df = df.copy()

        # 1. Cyclical month encoding
        if 'Policy_Start_Month' in df.columns:
            m_col = df['Policy_Start_Month']
            if m_col.dtype == 'object':
                m_col = m_col.map(MONTH_MAP)
            month = pd.to_numeric(m_col, errors='coerce').fillna(1)
            df['Month_Sin'] = np.sin(2 * np.pi * month / 12)
            df['Month_Cos'] = np.cos(2 * np.pi * month / 12)

        # 2. Cyclical day encoding
        if 'Policy_Start_Day' in df.columns:
            day = pd.to_numeric(df['Policy_Start_Day'], errors='coerce').fillna(1)
            df['Day_Sin'] = np.sin(2 * np.pi * day / 31)
            df['Day_Cos'] = np.cos(2 * np.pi * day / 31)

        # 3. Fill numerics
        num_cols_list = [
            'Adult_Dependents', 'Child_Dependents', 'Infant_Dependents',
            'Estimated_Annual_Income', 'Previous_Claims_Filed',
            'Previous_Policy_Duration_Months', 'Vehicles_on_Policy',
            'Custom_Riders_Requested', 'Years_Without_Claims',
            'Days_Since_Quote', 'Underwriting_Processing_Days',
            'Policy_Amendments_Count', 'Policy_Start_Year', 'Policy_Start_Week',
        ]
        for col in num_cols_list:
            if col in df.columns:
                df[col] = pd.to_numeric(df[col], errors='coerce').fillna(-1)

        # 4. Derived features
        df['Total_Dependents'] = df[['Adult_Dependents', 'Child_Dependents', 'Infant_Dependents']].sum(axis=1)
        df['Income_Per_Capita'] = df['Estimated_Annual_Income'] / (df['Total_Dependents'] + 1)
        df['Log_Income'] = np.log1p(np.maximum(0, df['Estimated_Annual_Income']))
        df['Claims_Rate'] = df['Previous_Claims_Filed'] / (df['Previous_Policy_Duration_Months'] + 1)
        df['V_x_R'] = df['Vehicles_on_Policy'] * df['Custom_Riders_Requested']

        # 5. Fill categoricals
        potential_cats = [
            'Region_Code', 'Broker_Agency_Type', 'Deductible_Tier',
            'Acquisition_Channel', 'Payment_Schedule', 'Employment_Status',
            'Policy_Start_Month', 'Broker_ID',
        ]
        for col in potential_cats:
            if col in df.columns:
                df[col] = df[col].fillna('Unknown').astype(str)

        # 6. Frequency encoding
        for col, mapping in self.freq_maps.items():
            if col in df.columns:
                df[f'{col}_Freq'] = df[col].map(mapping).fillna(0)

        # 7. Label encoding
        for col, le in self.label_encoders.items():
            if col in df.columns:
                le_map = {c: i for i, c in enumerate(le.classes_)}
                df[col] = df[col].map(le_map).fillna(le_map.get('Unknown', 0))

        return df

    # ── Public API ────────────────────────────────────────────

    def predict(self, data: Dict[str, Any]) -> Dict:
        """Predict bundle + probabilities for one customer."""
        # Check cache first
        cached = self._cache.get(data)
        if cached is not None:
            return cached

        df = pd.DataFrame([data])
        if 'User_ID' not in df.columns:
            df['User_ID'] = 'API_USER'

        df = self._engineer(df)

        # Ensure all feature columns exist
        for c in self.feature_cols:
            if c not in df.columns:
                df[c] = 0

        X = df[self.feature_cols].values.astype(np.float64)
        proba = self.model.predict_proba(X)[0]  # LGBMClassifier uses predict_proba
        pred = int(np.argmax(proba))

        top_idx = np.argsort(proba)[::-1][:3]
        top_predictions = [
            {"bundle_id": int(i), "bundle_name": BUNDLE_NAMES[i], "probability": round(float(proba[i]), 4)}
            for i in top_idx
        ]
        all_proba = [
            {"bundle_id": i, "bundle_name": BUNDLE_NAMES[i], "probability": round(float(proba[i]), 4)}
            for i in range(10)
        ]

        profile = self._compute_profile(data)

        result = {
            "predicted_bundle": pred,
            "predicted_name": BUNDLE_NAMES[pred],
            "confidence": round(float(proba[pred]), 4),
            "top_predictions": top_predictions,
            "all_probabilities": all_proba,
            "customer_profile": profile,
        }

        # Store in cache
        self._cache.put(data, result)
        return result

    def explain(self, data: Dict[str, Any]) -> Dict:
        """Explain prediction using LightGBM feature contributions (SHAP)."""
        df = pd.DataFrame([data])
        if 'User_ID' not in df.columns:
            df['User_ID'] = 'API_USER'

        df = self._engineer(df)
        for c in self.feature_cols:
            if c not in df.columns:
                df[c] = 0

        X = df[self.feature_cols].values.astype(np.float64)
        proba = self.model.predict_proba(X)[0]
        pred = int(np.argmax(proba))

        # LGBMClassifier: get underlying Booster for pred_contrib
        booster = self.model.booster_
        contrib_raw = booster.predict(X, pred_contrib=True)[0]
        n_feat = len(self.feature_cols)
        n_cls = len(self.model.classes_)

        # Reshape to (n_classes, n_features+1)
        contrib = contrib_raw.reshape(n_cls, n_feat + 1)
        pred_contrib = contrib[pred, :n_feat]

        contributions = []
        for i in range(n_feat):
            contributions.append({
                "feature": self.feature_cols[i],
                "contribution": round(float(pred_contrib[i]), 5),
                "value": round(float(X[0, i]), 4),
            })

        contributions.sort(key=lambda x: abs(x["contribution"]), reverse=True)

        return {
            "predicted_bundle": pred,
            "predicted_name": BUNDLE_NAMES[pred],
            "confidence": round(float(proba[pred]), 4),
            "top_contributors": contributions[:15],
        }

    def get_analytics(self) -> Dict:
        """Return model analytics for dashboard."""
        return {
            "model_type": "LightGBM (LGBMClassifier)",
            "n_features": len(self.feature_cols),
            "n_trees": self.model.n_estimators,
            "cv_macro_f1": self.cv_f1,
            "cache_hits": self._cache.hits,
            "cache_misses": self._cache.misses,
            "class_distribution": [
                {"bundle_id": i, "bundle_name": BUNDLE_NAMES[i], "count": self.class_counts[i]}
                for i in range(10)
            ],
            "feature_importance": [
                {"feature": name, "importance": imp}
                for name, imp in self.feature_importance_sorted[:20]
            ],
            "per_class_f1": [
                {"bundle_id": i, "bundle_name": BUNDLE_NAMES[i], "f1": round(self.per_class_f1[i], 4)}
                for i in range(10)
            ],
        }

    def _compute_profile(self, data: Dict) -> Dict:
        """Compute normalized customer profile for radar chart."""
        income = data.get('Estimated_Annual_Income', 0)
        deps = sum(data.get(c, 0) for c in ['Adult_Dependents', 'Child_Dependents', 'Infant_Dependents'])
        claims = data.get('Previous_Claims_Filed', 0)
        duration = data.get('Previous_Policy_Duration_Months', 0)
        vehicles = data.get('Vehicles_on_Policy', 0)
        riders = data.get('Custom_Riders_Requested', 0)
        amendments = data.get('Policy_Amendments_Count', 0)

        return {
            "family_size": round(min(1.0, deps / 6), 3),
            "income_level": round(min(1.0, income / 100000), 3),
            "risk_history": round(min(1.0, claims / 5), 3),
            "policy_maturity": round(min(1.0, duration / 60), 3),
            "coverage_complexity": round(min(1.0, (vehicles + riders + amendments) / 10), 3),
        }
