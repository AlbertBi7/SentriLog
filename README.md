# SentriLog
Main Project 2023-27

SentriLog is a security-operations prototype using the selected stack:

- **Frontend:** React, TypeScript, Tailwind CSS, and Vite.
- **Backend:** FastAPI and SQLite in WAL mode.
- **Detection and AI services:** Extended Isolation Forest (`isotree`) with a scikit-learn fallback, Drain3, Sentence Transformers (`BAAI/bge-en-small`), ChromaDB, and Ollama (`llama3.2:1b`).

## Project layout

```text
.
├── backend/
│   ├── app/
│   │   ├── api/             # Health and alert API routes/schemas
│   │   ├── db/              # SQLite WAL initialization and connections
│   │   ├── repositories/    # Alert persistence
│   │   └── services/        # Detection, parsing, embedding, vector, and LLM adapters
│   ├── data/                # Local database and vector-store data (gitignored)
│   ├── requirements.txt
│   └── requirements-ml.txt
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── data/
│   │   ├── lib/
│   │   └── pages/           # Dashboard, investigation, root cause, response
│   └── package.json
└── prototype/               # Original standalone HTML prototype and its assets
```

The four screens currently use local demo data. The FastAPI health endpoint is connected through the Vite `/api` proxy; alert persistence and ML service modules are starter integrations, not yet connected to a live log-ingestion pipeline or firewall.

## Run the frontend

```powershell
Set-Location frontend
npm install
npm run dev
```

## Run the backend

In another terminal:

```powershell
Set-Location backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
python -m uvicorn app.main:app --reload
```

The frontend checks the API at `/api/health`. Interactive API documentation is available at `http://127.0.0.1:8000/docs`.

To install the optional ML dependencies, use `python -m pip install -r requirements-ml.txt`. Run Ollama separately and pull the configured model with `ollama pull llama3.2:1b`.

All response controls in the UI remain simulated; no firewall rules are changed.
