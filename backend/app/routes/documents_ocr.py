"""
documents_ocr.py — Document OCR API Route

Allows users to upload a document image and extract metadata using Gemini Vision.

PRIVACY:
- The image is sent to Gemini for processing but is NOT stored on our server
- Only extracted metadata is returned
- No sensitive document contents are persisted
"""

from fastapi import APIRouter, HTTPException

from app.schemas.copilot import OCRRequest, OCRResponse
from app.services.ai_service import extract_document_info, is_ai_available

router = APIRouter(prefix="/api/documents", tags=["Document Intelligence"])


@router.post("/ocr", response_model=OCRResponse)
def process_document_ocr(request: OCRRequest):
    """
    Extract metadata from a document image.

    Accepts a base64-encoded image and returns structured metadata:
    - document_type, name, date, expiry, organization, numbers

    Requires AI service (Gemini Vision) to be available.
    Image is processed but NOT stored.
    """
    if not is_ai_available():
        return OCRResponse(
            document_type="unknown",
            source="offline",
            error="AI service is not available. Please add your GEMINI_API_KEY to use document scanning.",
        )

    # Validate base64 isn't too large (limit ~10MB image)
    if len(request.image_base64) > 15_000_000:
        raise HTTPException(
            status_code=400,
            detail="Image is too large. Please use an image under 10MB.",
        )

    result = extract_document_info(request.image_base64)

    if result is None:
        return OCRResponse(
            document_type="unknown",
            source="ai",
            error="Could not process the document image. Please try with a clearer photo.",
        )

    return OCRResponse(
        document_type=result.get("document_type", "unknown"),
        name=result.get("name"),
        date=result.get("date"),
        expiry=result.get("expiry"),
        organization=result.get("organization"),
        numbers=result.get("numbers", []),
        source="ai",
    )
