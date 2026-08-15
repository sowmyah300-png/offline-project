"""
main.py — FastAPI Application Entry Point

This is where everything comes together:
1. Create the FastAPI app
2. Configure CORS (so the React frontend can talk to us)
3. Register all route handlers
4. Create database tables on startup

RUN WITH:
    cd backend
    uvicorn app.main:app --reload

Then visit: http://127.0.0.1:8000/docs for Swagger API docs
"""

import os
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

# Load .env file for environment variables
load_dotenv()

# Import database setup
from app.database.database import create_tables

# Import all route handlers
from app.routes import users, survival, contacts, packs, documents, resources, activity
from app.routes import copilot, documents_ocr


# === Lifespan ===
# This replaces the old @app.on_event("startup") pattern.
# Code before 'yield' runs on startup, code after runs on shutdown.
@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    print("[AEGIS] Backend starting...")
    create_tables()
    print("[AEGIS] Database tables ready")

    # Check AI availability
    from app.services.ai_service import is_ai_available
    if is_ai_available():
        print("[AEGIS] AI service: ONLINE (Gemini connected)")
    else:
        print("[AEGIS] AI service: OFFLINE (no GEMINI_API_KEY — using rules engine)")

    print("[AEGIS] API docs: http://127.0.0.1:8000/docs")
    yield
    # Shutdown
    print("[AEGIS] Backend shutting down...")


# Create the FastAPI application
app = FastAPI(
    title="AEGIS API",
    description="Offline Life Survival Intelligence -- Backend API",
    version="0.4.0",
    lifespan=lifespan,
)


# === CORS Configuration ===
# CORS (Cross-Origin Resource Sharing) allows the React frontend
# (running on localhost:5173) to make requests to this backend
# (running on localhost:8000). Without CORS, the browser would block
# these requests for security reasons.
cors_origins = os.getenv("CORS_ORIGINS", "http://localhost:5173").split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins,       # Which frontend URLs are allowed
    allow_credentials=True,           # Allow cookies/auth headers
    allow_methods=["*"],              # Allow all HTTP methods (GET, POST, etc.)
    allow_headers=["*"],              # Allow all headers
)


# === Security Headers Middleware ===
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.requests import Request
from starlette.responses import Response, JSONResponse

class SecurityHeadersMiddleware(BaseHTTPMiddleware):
    """Add security headers to all responses."""
    async def dispatch(self, request: Request, call_next):
        response = await call_next(request)
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["X-Frame-Options"] = "DENY"
        response.headers["X-XSS-Protection"] = "1; mode=block"
        response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
        return response

app.add_middleware(SecurityHeadersMiddleware)


# === Global Exception Handler ===
# Never expose raw stack traces to users
from fastapi.exceptions import RequestValidationError
from starlette.exceptions import HTTPException as StarletteHTTPException

@app.exception_handler(StarletteHTTPException)
async def http_exception_handler(request: Request, exc: StarletteHTTPException):
    return JSONResponse(
        status_code=exc.status_code,
        content={"detail": str(exc.detail), "status": "error"},
    )

@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    return JSONResponse(
        status_code=422,
        content={"detail": "Invalid input data. Please check your request.", "status": "error"},
    )

@app.exception_handler(Exception)
async def general_exception_handler(request: Request, exc: Exception):
    # Log the real error server-side, return safe message to client
    print(f"[AEGIS ERROR] Unhandled exception: {type(exc).__name__}: {exc}")
    return JSONResponse(
        status_code=500,
        content={"detail": "An internal server error occurred.", "status": "error"},
    )


# === Register Routes ===
# Each router handles a group of related endpoints
app.include_router(users.router)
app.include_router(survival.router)
app.include_router(contacts.router)
app.include_router(packs.router)
app.include_router(documents.router)
app.include_router(resources.router)
app.include_router(activity.router)
app.include_router(copilot.router)
app.include_router(documents_ocr.router)


# === Health Check ===
@app.get("/", tags=["Health"])
def health_check():
    """Simple health check endpoint to verify the API is running."""
    return {
        "status": "online",
        "app": "AEGIS",
        "version": "0.4.0",
        "message": "Offline Life Survival Intelligence -- API is running"
    }


@app.get("/api/health", tags=["Health"])
def api_health():
    """API health check for the frontend to verify connectivity."""
    return {"status": "ok"}

