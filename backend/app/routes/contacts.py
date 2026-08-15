"""
contacts.py — Emergency Contact API Routes
"""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database.database import get_db
from app.database.models import EmergencyContact, User, ActivityLog
from app.schemas.contact import ContactCreate, ContactResponse

router = APIRouter(prefix="/api/contacts", tags=["Emergency Contacts"])


@router.post("/", response_model=ContactResponse, status_code=status.HTTP_201_CREATED)
def create_contact(contact_data: ContactCreate, db: Session = Depends(get_db)):
    """Add a new emergency contact for a user."""
    # Check user exists
    user = db.query(User).filter(User.id == contact_data.user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    contact = EmergencyContact(
        user_id=contact_data.user_id,
        name=contact_data.name,
        relationship_type=contact_data.relationship_type,
        phone=contact_data.phone,
        priority=contact_data.priority,
        is_available=contact_data.is_available,
    )
    db.add(contact)

    # Log the activity
    activity = ActivityLog(
        user_id=contact_data.user_id,
        action="contact_added",
        description=f"Added emergency contact: {contact_data.name} ({contact_data.relationship_type})"
    )
    db.add(activity)

    db.commit()
    db.refresh(contact)
    return contact


@router.get("/{user_id}", response_model=list[ContactResponse])
def get_contacts(user_id: int, db: Session = Depends(get_db)):
    """Get all emergency contacts for a user, sorted by priority."""
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    contacts = (
        db.query(EmergencyContact)
        .filter(EmergencyContact.user_id == user_id)
        .order_by(EmergencyContact.priority)
        .all()
    )
    return contacts


@router.delete("/{contact_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_contact(contact_id: int, db: Session = Depends(get_db)):
    """Delete an emergency contact."""
    contact = db.query(EmergencyContact).filter(EmergencyContact.id == contact_id).first()
    if not contact:
        raise HTTPException(status_code=404, detail="Contact not found")

    # Log the activity
    activity = ActivityLog(
        user_id=contact.user_id,
        action="contact_deleted",
        description=f"Deleted emergency contact: {contact.name}"
    )
    db.add(activity)

    db.delete(contact)
    db.commit()
