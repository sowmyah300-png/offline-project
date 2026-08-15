# AEGIS Security Documentation

## Authentication

### Current Implementation (Phase 2)
- Password hashing: **bcrypt** via `passlib`
- Storage: hashed password in SQLite, user session in localStorage
- Login: email + password verified server-side

### Planned (Future)
- JWT tokens with refresh mechanism
- Session expiry
- Account lockout after failed attempts

## Password Security

### Hashing
```python
# backend/app/utils/security.py
from passlib.context import CryptContext
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
```

- Passwords are **never** stored in plain text
- Passwords are **never** returned in API responses
- Passwords are **never** logged

### Validation
- Minimum length enforced by Pydantic schema
- Email format validated by Pydantic

## CORS

### Configuration
```python
cors_origins = os.getenv("CORS_ORIGINS", "http://localhost:5173").split(",")
```

- Development: allows `localhost:5173`
- Production: set `CORS_ORIGINS` to your actual domain
- **Never** use `*` in production

## Security Headers

All responses include:
| Header | Value | Purpose |
|--------|-------|---------|
| X-Content-Type-Options | nosniff | Prevent MIME sniffing |
| X-Frame-Options | DENY | Prevent clickjacking |
| X-XSS-Protection | 1; mode=block | XSS filter |
| Referrer-Policy | strict-origin-when-cross-origin | Control referrer info |

## Input Validation

- All API inputs validated by **Pydantic** schemas
- Invalid input returns 422 with a safe error message
- No raw error details exposed to client

## Error Handling

### Global Exception Handler
```python
@app.exception_handler(Exception)
async def general_exception_handler(request, exc):
    print(f"[AEGIS ERROR] {type(exc).__name__}: {exc}")  # Server log only
    return JSONResponse(status_code=500, content={"detail": "An internal server error occurred."})
```

- Stack traces are **never** sent to the client
- Errors are logged server-side for debugging
- Client receives human-friendly messages

## File Upload Security

### OCR Endpoint
- Maximum file size: **10MB** (base64 length check)
- Accepted types: images only
- Files are **never** stored on the server
- Processed by Gemini Vision and discarded

## API Key Security

- `GEMINI_API_KEY` stored in `.env` file only
- `.env` is in `.gitignore` — never committed
- Key is never logged or printed
- Key is never sent to the frontend

## Environment Variables

| Variable | Contains Secrets | Handling |
|----------|-----------------|----------|
| GEMINI_API_KEY | Yes | .env only, never logged |
| DATABASE_URL | Potentially | .env only |
| SECRET_KEY | Yes | .env only |
| CORS_ORIGINS | No | Can be in config |
