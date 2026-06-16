from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from sentence_transformers import SentenceTransformer
import numpy as np

from epa_factors import EPA_FACTORS

app = FastAPI(title="CarbonMatch AI Backend")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

model = SentenceTransformer("sentence-transformers/all-MiniLM-L6-v2")
EPA_NAMES = [f["activity"] for f in EPA_FACTORS]
EPA_EMBEDDINGS = model.encode(EPA_NAMES, normalize_embeddings=True)


class ActivityInput(BaseModel):
    activityName: str
    quantity: float
    unit: str | None = None


class MapRequest(BaseModel):
    activities: list[ActivityInput]


@app.get("/health")
def health():
    return {"status": "ok"}


@app.post("/api/map")
def map_activities(req: MapRequest):
    names = [a.activityName for a in req.activities]
    embeddings = model.encode(names, normalize_embeddings=True)
    sims = embeddings @ EPA_EMBEDDINGS.T

    results = []
    for i, activity in enumerate(req.activities):
        best_idx = int(np.argmax(sims[i]))
        best_sim = float(sims[i][best_idx])
        factor = EPA_FACTORS[best_idx]
        confidence = round(max(0.0, min(1.0, best_sim)) * 100)

        results.append({
            "userActivity": activity.activityName,
            "matchedEpaActivity": factor["activity"],
            "emissionFactor": factor["factor"],
            "emissionFactorUnit": factor["unit"],
            "confidenceScore": confidence,
            "quantity": activity.quantity,
            "calculatedEmissions": round(activity.quantity * factor["factor"], 2),
        })

    return results


@app.get("/api/epa-factors")
def get_epa_factors():
    return EPA_FACTORS
