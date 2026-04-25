"""
AI Service — FastAPI
- /predict  : Sales prediction via Linear Regression
- /insights : Performance insights via OpenAI (falls back to rule-based)
- /fraud    : Click anomaly detection via z-score
"""
import os
from datetime import datetime, timedelta
from typing import List, Optional

import numpy as np
from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from sklearn.linear_model import LinearRegression

load_dotenv()
app = FastAPI(title="Influencer AI Service")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


class HistoryPoint(BaseModel):
    date: str
    amount: float


class PredictRequest(BaseModel):
    history: List[HistoryPoint]
    days: int = 7


@app.post("/predict")
def predict(req: PredictRequest):
    if len(req.history) < 3:
        return {"forecast": [], "message": "Not enough data (need 3+ points)."}
    # aggregate by day
    by_day = {}
    for p in req.history:
        by_day[p.date] = by_day.get(p.date, 0) + p.amount
    dates = sorted(by_day.keys())
    base = datetime.fromisoformat(dates[0])
    X = np.array([[(datetime.fromisoformat(d) - base).days] for d in dates])
    y = np.array([by_day[d] for d in dates])
    model = LinearRegression().fit(X, y)

    last_x = X[-1][0]
    future_x = np.array([[last_x + i] for i in range(1, req.days + 1)])
    preds = model.predict(future_x)
    last_date = datetime.fromisoformat(dates[-1])
    forecast = []
    for i, val in enumerate(preds, start=1):
        d = last_date + timedelta(days=i)
        forecast.append({"date": d.strftime("%Y-%m-%d"), "amount": max(0, round(float(val), 2))})
    return {"forecast": forecast, "trend": "up" if model.coef_[0] > 0 else "down"}


class Sale(BaseModel):
    date: str
    amount: float


class InsightsRequest(BaseModel):
    influencer: dict
    sales: List[Sale]


@app.post("/insights")
def insights(req: InsightsRequest):
    sales = req.sales
    if not sales:
        return {"insights": ["No sales data yet for this influencer."]}

    # Rule-based metrics
    total = sum(s.amount for s in sales)
    avg = total / len(sales)

    # Day-of-week analysis
    weekday_totals = [0] * 7
    weekday_counts = [0] * 7
    for s in sales:
        wd = datetime.fromisoformat(s.date).weekday()
        weekday_totals[wd] += s.amount
        weekday_counts[wd] += 1
    best_wd = int(np.argmax(weekday_totals))
    weekdays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]

    clicks = req.influencer.get("clicks", 0) or 0
    conv = (len(sales) / clicks * 100) if clicks else 0

    rule_insights = [
        f"💰 Total revenue generated: ${total:,.2f} across {len(sales)} sales (avg ${avg:,.2f}).",
        f"📅 Best performing day: {weekdays[best_wd]} (${weekday_totals[best_wd]:,.2f} total).",
        f"🎯 Conversion rate: {conv:.2f}% ({len(sales)} sales / {clicks} clicks).",
    ]
    if conv < 1 and clicks > 100:
        rule_insights.append("⚠️ Low conversion despite high traffic — review landing page or audience fit.")
    if weekday_totals[5] + weekday_totals[6] > sum(weekday_totals) * 0.5:
        rule_insights.append("🎉 Audience converts strongly on weekends — schedule promos accordingly.")

    # Try OpenAI for richer narrative
    api_key = os.getenv("OPENAI_API_KEY")
    if api_key and api_key.startswith("sk-"):
        try:
            from openai import OpenAI
            client = OpenAI(api_key=api_key)
            prompt = (
                f"You are an analytics assistant. Influencer {req.influencer.get('name')} "
                f"(code {req.influencer.get('code')}) had {len(sales)} sales totaling ${total:.2f}. "
                f"Best weekday: {weekdays[best_wd]}. Conversion: {conv:.2f}%. "
                "Give 3 short, actionable bullet insights for a brand manager."
            )
            resp = client.chat.completions.create(
                model="gpt-4o-mini",
                messages=[{"role": "user", "content": prompt}],
                max_tokens=250,
            )
            ai_text = resp.choices[0].message.content
            return {"insights": rule_insights, "ai": ai_text}
        except Exception as e:
            return {"insights": rule_insights, "ai_error": str(e)}

    return {"insights": rule_insights}


class FraudRequest(BaseModel):
    clicks_per_day: List[int]


@app.post("/fraud")
def fraud(req: FraudRequest):
    arr = np.array(req.clicks_per_day, dtype=float)
    if len(arr) < 3:
        return {"suspicious": False, "reason": "not enough data"}
    mean = arr.mean()
    std = arr.std() or 1
    z = (arr - mean) / std
    spikes = [
        {"day_index": int(i), "clicks": int(arr[i]), "z_score": round(float(z[i]), 2)}
        for i in range(len(arr))
        if z[i] > 2.5
    ]
    return {
        "suspicious": len(spikes) > 0,
        "mean_clicks": round(float(mean), 2),
        "spikes": spikes,
        "reason": "Click count exceeds 2.5σ above mean" if spikes else "Within normal range",
    }


@app.get("/")
def root():
    return {"ok": True, "service": "ai-service"}
