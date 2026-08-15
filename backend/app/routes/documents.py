"""
documents.py — Document Vault API Routes
"""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database.database import get_db
from app.database.models import Document, User, ActivityLog
from app.schemas.document import DocumentCreate, DocumentResponse, VALID_CATEGORIES

router = APIRouter(prefix="/api/documents", tags=["Document Vault"])


@router.post("/", response_model=DocumentResponse, status_code=status.HTTP_201_CREATED)
def create_document(doc_data: DocumentCreate, db: Session = Depends(get_db)):
    """Add a document to the vault."""
    user = db.query(User).filter(User.id == doc_data.user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    if doc_data.category not in VALID_CATEGORIES:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid category. Must be one of: {', '.join(VALID_CATEGORIES)}"
        )

    doc = Document(
        user_id=doc_data.user_id,
        name=doc_data.name,
        category=doc_data.category,
        expiry_date=doc_data.expiry_date,
        status=doc_data.status,
    )
    db.add(doc)

    activity = ActivityLog(
        user_id=doc_data.user_id,
        action="document_added",
        description=f"Added document: {doc_data.name} ({doc_data.category})"
    )
    db.add(activity)

    db.commit()
    db.refresh(doc)
    return doc


@router.get("/{user_id}", response_model=list[DocumentResponse])
def get_documents(user_id: int, db: Session = Depends(get_db)):
    """Get all documents for a user, grouped by category."""
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    docs = (
        db.query(Document)
        .filter(Document.user_id == user_id)
        .order_by(Document.category, Document.name)
        .all()
    )
    return docs


@router.delete("/{document_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_document(document_id: int, db: Session = Depends(get_db)):
    """Delete a document from the vault."""
    doc = db.query(Document).filter(Document.id == document_id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")

    activity = ActivityLog(
        user_id=doc.user_id,
        action="document_deleted",
        description=f"Deleted document: {doc.name}"
    )
    db.add(activity)

    db.delete(doc)
    db.commit()
