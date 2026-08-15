# AEGIS Backend

FastAPI + SQLAlchemy + SQLite backend for the AEGIS Offline Life Survival Intelligence platform.

## Setup

```bash
cd backend
pip install -r requirements.txt
cp .env.example .env   # then edit .env with your values
```

## Run

```bash
uvicorn app.main:app --reload
```

The server starts at `http://127.0.0.1:8000`.

API docs are available at `http://127.0.0.1:8000/docs`.

## Database

SQLite database (`aegis.db`) is created automatically on first run. No manual setup needed.
