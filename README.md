# Carbon Compass

**AI-powered carbon emission calculator for manufacturing compliance reporting.**

Carbon Compass helps manufacturing factories meet government-mandated monthly carbon emission reporting requirements. It accepts unstructured activity data (CSV uploads), uses a small language model to intelligently map activities to EPA emission factors, calculates precise CO₂e emissions, and exports a structured Excel-ready report — all in one workflow.

---

## What it does

Manufacturing facilities generate carbon emissions from dozens of activity types: fuel combustion, steel production, electricity use, freight, refrigerants, and more. Describing these consistently is hard — one operator writes "diesel for forklifts," another writes "fuel consumption - vehicle fleet." Traditional tools break on this inconsistency.

Carbon Compass solves this with an embedded ML model (`all-MiniLM-L6-v2`, a compact sentence-transformer) that understands the *semantic meaning* of any activity description and matches it to the correct EPA emission factor — even when wording varies.

### Core workflow

1. **Upload** — Drop in a CSV file with activity names and quantities (e.g., `"natural gas combustion", 500, m³`)
2. **AI Mapping** — The `all-MiniLM-L6-v2` model encodes each activity as a vector and finds the closest EPA emission factor via cosine similarity
3. **Calculation** — Emissions are computed as `quantity × emission_factor` (kg CO₂e)
4. **Review** — Interactive table and charts show results, confidence scores, and totals
5. **Export** — Download a structured report suitable for government submission

### Example

| User Input | Matched EPA Activity | Factor | Qty | Emissions |
|---|---|---|---|---|
| diesel for forklifts | Diesel fuel combustion - mobile sources | 2.68 kg CO₂e/L | 1000 L | 2680 kg CO₂e |
| grid electricity | Electricity generation - grid average | 0.42 kg CO₂e/kWh | 5000 kWh | 2100 kg CO₂e |
| steel beam production | Steel production - basic oxygen furnace | 1.85 kg CO₂e/kg | 2000 kg | 3700 kg CO₂e |

---

## Tech stack

### Frontend
- **React 18** + **TypeScript** + **Vite**
- **shadcn/ui** + **Tailwind CSS** — component library
- **Recharts** — emissions visualization
- **React Query** — API state management

### Backend
- **FastAPI** (Python) — REST API
- **sentence-transformers** (`all-MiniLM-L6-v2`) — semantic activity matching
- **NumPy** — cosine similarity scoring
- EPA emission factors dataset (20+ industrial activity categories)

---

## Getting started

### Prerequisites
- Node.js 18+
- Python 3.10+
- pip or conda

### Frontend

```bash
npm install
npm run dev
```

App runs at `http://localhost:8080`

### Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

API runs at `http://localhost:8000`

> The frontend includes a **demo mode** that works without the backend — it uses keyword matching to simulate AI results. Connect the backend via the API Config panel in the UI for full ML-powered accuracy.

---

## CSV input format

```csv
activityName,quantity,unit
diesel fuel combustion,1200,L
natural gas usage,800,m3
electricity consumption,4500,kWh
steel production,300,kg
```

Required columns: `activityName`, `quantity`  
Optional column: `unit`

---

## API reference

| Method | Endpoint | Description |
|---|---|---|
| GET | `/health` | Health check |
| POST | `/api/map` | Map activities → emissions |
| GET | `/api/epa-factors` | List all EPA factors |

### POST /api/map

**Request:**
```json
{
  "activities": [
    { "activityName": "diesel combustion", "quantity": 500, "unit": "L" }
  ]
}
```

**Response:**
```json
[
  {
    "userActivity": "diesel combustion",
    "matchedEpaActivity": "Diesel fuel combustion - mobile sources",
    "emissionFactor": 2.68,
    "emissionFactorUnit": "kg CO2e/L",
    "confidenceScore": 92,
    "quantity": 500,
    "calculatedEmissions": 1340.0
  }
]
```

---

## Compliance context

Many governments require manufacturing facilities to submit **monthly carbon emission reports** with activity-level breakdowns and CO₂e totals. Carbon Compass is built to satisfy these requirements by:

- Mapping every activity to a standardized EPA emission factor
- Reporting confidence scores so low-confidence mappings can be reviewed
- Outputting structured, auditable data ready for Excel or PDF submission

---

## Project structure

```
carbon-compass/
├── backend/
│   ├── main.py           # FastAPI app + /api/map endpoint
│   ├── epa_factors.py    # EPA emission factors dataset
│   └── requirements.txt
├── src/
│   ├── components/       # UI components (FileUploader, MappingResultsTable, EmissionsChart…)
│   ├── hooks/            # useEmissionsMapping, useApiStatus
│   ├── types/            # TypeScript interfaces
│   ├── lib/              # CSV parser, utilities
│   └── pages/            # Index, NotFound
└── package.json
```

---

## License

MIT
