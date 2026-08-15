"""
knowledge_base.py — Curated Offline Safety Knowledge

This is AEGIS's internal knowledge store. It contains safe, general-purpose
procedures for common offline/emergency situations.

HOW IT WORKS:
1. Each situation type has a knowledge entry with step-by-step procedures
2. The AI service uses these as context ("RAG") to stay grounded
3. When AI is unavailable, these procedures are returned directly
4. The frontend caches these for fully offline access

IMPORTANT:
- This is general guidance, NOT official emergency service information
- Always direct users to real emergency services (112/100/101) for danger
- Never fabricate phone numbers or official procedures
"""

from typing import Optional


# Each entry follows this structure:
# {
#   "title": "Human-readable title",
#   "situation": "situation_id matching SituationType",
#   "steps": ["Step 1", "Step 2", ...],
#   "warnings": ["Things to avoid"],
#   "preparation": ["Things to do before this happens"],
#   "emergency_contacts": ["112 — Unified Emergency", ...],
#   "source_note": "Disclaimer about the source"
# }

KNOWLEDGE_BASE: list[dict] = [
    {
        "id": "lost_procedure",
        "title": "Lost in an Unfamiliar Area",
        "situation": "lost",
        "keywords": ["lost", "unfamiliar", "don't know", "where am i", "can't find", "directions"],
        "steps": [
            "Stop moving and stay calm — panicking wastes energy and battery",
            "Look for landmarks: street signs, building names, shop names, station names",
            "If you have phone signal, share your live location with a trusted contact",
            "Head toward the nearest main road or populated area (follow sounds of traffic)",
            "Ask for directions at a shop, restaurant, or petrol station — avoid isolated people",
            "If it's getting dark, find a well-lit public space (cafe, mall, station)",
            "Note your current location so you can describe it if calling for help",
        ],
        "warnings": [
            "Do not wander into isolated or poorly-lit areas",
            "Do not share your exact location publicly on social media",
            "Do not drain your battery using GPS continuously — check once, then close the app",
            "Do not accept rides from strangers",
        ],
        "preparation": [
            "Download offline maps for areas you visit frequently",
            "Keep a paper backup of important addresses",
            "Share your travel plans with a trusted contact before leaving",
            "Learn basic landmarks near your home, office, and frequently visited places",
        ],
        "emergency_contacts": [
            "112 — Unified Emergency (India)",
            "100 — Police",
        ],
        "source_note": "General safety guidance. For immediate danger, call 112.",
    },
    {
        "id": "stranded_procedure",
        "title": "Stranded with Limited Resources",
        "situation": "stranded",
        "keywords": ["stranded", "stuck", "no ride", "missed", "last bus", "no cab", "can't get home"],
        "steps": [
            "Find a safe, well-lit location — a shop, restaurant, or public building",
            "Contact a trusted person immediately and share your location",
            "Check available transport: bus routes, metro, auto-rickshaw stands nearby",
            "If you have internet, check ride-sharing apps for available rides",
            "If no transport is available, ask local shops if there's a taxi stand nearby",
            "If waiting, stay in a public area with other people around",
            "Keep your phone accessible but conserve battery",
        ],
        "warnings": [
            "Do not accept rides from unverified strangers",
            "Do not walk along highways or poorly-lit roads at night",
            "Do not leave your belongings unattended",
            "Do not share your vulnerability on social media",
        ],
        "preparation": [
            "Keep emergency cash (at least 500 rupees) separately from your wallet",
            "Save local taxi/auto numbers in your phone",
            "Know the last bus/metro timings for your regular routes",
            "Keep a portable charger in your bag",
        ],
        "emergency_contacts": [
            "112 — Unified Emergency (India)",
            "Women's Helpline — 181",
        ],
        "source_note": "General safety guidance. For immediate danger, call 112.",
    },
    {
        "id": "battery_critical_procedure",
        "title": "Phone Battery Critically Low",
        "situation": "phone_low_battery",
        "keywords": ["battery", "low battery", "phone dying", "charge", "power", "dead phone", "no charge"],
        "steps": [
            "Enable airplane mode immediately to extend remaining battery life",
            "Send your current location to a trusted contact before the phone dies",
            "Note down important phone numbers on paper if possible",
            "Turn off Bluetooth, Wi-Fi, location services, and background apps",
            "Reduce screen brightness to minimum",
            "If you need to make one call, make it count — call your most reliable contact",
            "Look for charging points: cafes, shops, railway stations, airports often have plugs",
        ],
        "warnings": [
            "Do not keep checking social media — every minute of battery counts",
            "Do not use the flashlight unless absolutely necessary",
            "Do not keep the screen on unnecessarily",
            "Do not ignore the low battery warning and assume it will last",
        ],
        "preparation": [
            "Always carry a portable power bank (10,000 mAh minimum recommended)",
            "Keep a small charging cable in your bag",
            "Set your phone to auto-enable battery saver at 20%",
            "Memorize at least 2-3 important phone numbers",
            "Set up ICE (In Case of Emergency) contact on your lock screen",
        ],
        "emergency_contacts": [
            "112 — works even with very low battery",
        ],
        "source_note": "General guidance for battery conservation.",
    },
    {
        "id": "wallet_lost_procedure",
        "title": "Lost Wallet / Cards",
        "situation": "wallet_lost",
        "keywords": ["wallet", "lost wallet", "stolen", "cards", "money lost", "pickpocket", "purse"],
        "steps": [
            "Block all bank cards IMMEDIATELY — call your bank's helpline (usually on card back)",
            "File a police complaint (FIR) especially if ID documents were in the wallet",
            "Check your recent locations — retrace your steps",
            "Ask nearby shops, restaurants, or security desks if anyone turned it in",
            "If UPI/mobile payment is available, use that for immediate expenses",
            "Inform your bank about the loss and request replacement cards",
            "Check if your wallet had any document copies (PAN, Aadhaar) — report those too",
        ],
        "warnings": [
            "Do NOT delay blocking your cards — every minute matters for fraud prevention",
            "Do not share card details or OTPs with anyone claiming to 'help'",
            "Do not post your lost card details publicly",
            "Do not assume the wallet will be returned — take protective action immediately",
        ],
        "preparation": [
            "Keep photocopies/photos of all cards and IDs in a secure cloud folder",
            "Set up UPI payments as a backup to physical cards",
            "Never keep all your cash and cards in one place",
            "Save your bank's helpline number in your phone contacts",
            "Enable transaction alerts on all bank accounts",
        ],
        "emergency_contacts": [
            "Your bank's customer care (check bank app or website)",
            "100 — Police (for FIR)",
            "155260 — Cyber Crime Helpline (if fraud suspected)",
        ],
        "source_note": "General guidance. Contact your specific bank for card-blocking procedures.",
    },
    {
        "id": "vehicle_problem_procedure",
        "title": "Vehicle Breakdown",
        "situation": "vehicle_problem",
        "keywords": ["car", "vehicle", "breakdown", "flat tire", "accident", "engine", "fuel", "petrol"],
        "steps": [
            "Move to a safe spot away from traffic — turn on hazard lights",
            "If on a highway, place a warning triangle or reflective marker behind your vehicle",
            "Call roadside assistance (your insurance may include this)",
            "If you have internet, search for the nearest mechanic",
            "Do not attempt complex repairs on a busy road",
            "If it's a flat tire and you know how, change it in a safe area",
            "Call a trusted contact to inform them of your situation and location",
        ],
        "warnings": [
            "Do not stand behind or in front of the vehicle on a road",
            "Do not attempt repairs if you're on a highway — wait for professional help",
            "Do not leave the vehicle unlocked if you need to walk for help",
            "Do not ignore unusual sounds or smoke from the engine",
        ],
        "preparation": [
            "Keep your vehicle insurance and roadside assistance numbers saved",
            "Carry a basic emergency kit: flashlight, reflective jacket, first aid",
            "Know how to change a tire (or keep a tire repair kit)",
            "Keep your fuel above 1/4 tank — don't push it to empty",
        ],
        "emergency_contacts": [
            "112 — if there's an accident or danger",
            "Your vehicle insurance helpline",
            "Nearest police station for accident reporting",
        ],
        "source_note": "General vehicle safety guidance.",
    },
    {
        "id": "lost_document_procedure",
        "title": "Lost Important Document",
        "situation": "lost_document",
        "keywords": ["passport", "aadhaar", "document", "lost id", "pan card", "license", "certificate"],
        "steps": [
            "Check all recent locations — bags, pockets, drawers, last place you used it",
            "Check with security desks, information counters, or lost-and-found",
            "File a police complaint (FIR) — required for replacement of most documents",
            "Apply for a duplicate/replacement through the official portal",
            "If it's a passport, inform the nearest passport office immediately",
            "If it's Aadhaar, you can reprint from uidai.gov.in using your number",
            "Keep photocopies/digital copies of all documents as backup",
        ],
        "warnings": [
            "Do not share your document details (Aadhaar number, PAN) publicly",
            "Do not delay filing a police report — it's needed for replacement",
            "Do not use unofficial agents for replacement — go through official channels",
            "Do not panic — most Indian documents can be replaced through government portals",
        ],
        "preparation": [
            "Keep scanned copies of all documents in a secure cloud folder",
            "Use DigiLocker (government app) to store verified digital copies",
            "Keep physical photocopies at home as backup",
            "Note down document numbers in a secure place",
        ],
        "emergency_contacts": [
            "Passport Seva Kendra — 1800-258-1800",
            "UIDAI (Aadhaar) — 1947",
            "100 — Police (for FIR)",
        ],
        "source_note": "General guidance. Check specific government portals for official replacement procedures.",
    },
    {
        "id": "network_outage_procedure",
        "title": "Network / Internet Outage",
        "situation": "network_outage",
        "keywords": ["no internet", "network", "outage", "no signal", "offline", "wifi down", "data not working"],
        "steps": [
            "Check if it's your device or a widespread outage — ask others nearby",
            "Toggle airplane mode on and off to reset your connection",
            "Try switching between Wi-Fi and mobile data",
            "Look for alternative Wi-Fi: cafes, libraries, public Wi-Fi spots",
            "If you need to communicate urgently, use SMS (works without internet)",
            "Prepare for an extended offline period — note important info on paper",
            "Use offline-capable apps: downloaded maps, saved documents, cached content",
        ],
        "warnings": [
            "Do not keep repeatedly trying to connect — it drains battery faster",
            "Do not connect to unsecured/unknown Wi-Fi networks for sensitive tasks",
            "Do not assume the outage will be short — prepare for hours",
            "Do not drain battery on video calls when text/SMS would work",
        ],
        "preparation": [
            "Download offline maps for your city/area",
            "Save important documents and contacts for offline access",
            "Keep AEGIS survival packs downloaded for offline use",
            "Have a backup communication plan (SMS, physical meetup points)",
        ],
        "emergency_contacts": [
            "112 — Emergency calls work even without network data",
            "Your telecom provider's customer care number",
        ],
        "source_note": "General connectivity guidance.",
    },
    {
        "id": "power_outage_procedure",
        "title": "Power Outage",
        "situation": "power_outage",
        "keywords": ["power cut", "blackout", "electricity", "no power", "power outage", "load shedding"],
        "steps": [
            "Conserve phone battery immediately — it's your primary tool now",
            "Check if neighbors also have a power cut (localized vs area-wide)",
            "Report the outage to your electricity provider",
            "Use flashlight app sparingly — keep brightness low",
            "If you have a power bank, use it strategically",
            "Avoid opening the fridge/freezer frequently (preserves cold for longer)",
            "If the outage lasts hours, check for updates from your power company",
        ],
        "warnings": [
            "Do not use candles near flammable materials",
            "Do not open the freezer — food stays frozen for hours if kept closed",
            "Do not run generators indoors (carbon monoxide risk)",
            "Do not ignore a power outage if you have medical equipment that needs electricity",
        ],
        "preparation": [
            "Keep a portable power bank charged at all times",
            "Have a flashlight or rechargeable lantern at home",
            "Keep your electricity provider's complaint number saved",
            "Know your area's typical power cut schedule if applicable",
        ],
        "emergency_contacts": [
            "Your electricity provider's complaint number",
            "112 — if there's a medical emergency due to power loss",
        ],
        "source_note": "General guidance for power outages.",
    },
    {
        "id": "travel_problem_procedure",
        "title": "Travel Problem / Missed Connection",
        "situation": "travel_problem",
        "keywords": ["travel", "flight", "train", "bus", "missed", "delayed", "cancelled", "booking", "ticket"],
        "steps": [
            "Check the status of your transport — is it delayed, cancelled, or rescheduled?",
            "Contact the airline/railway/bus helpline for rebooking options",
            "If stranded at a station/airport, find the help desk or customer service counter",
            "Check alternative routes — another train, bus, or flight",
            "If you need accommodation, check for nearby budget hotels or waiting rooms",
            "Inform people expecting you about the delay",
            "Keep all tickets and receipts for potential refund claims",
        ],
        "warnings": [
            "Do not leave the station/airport without confirming your next plan",
            "Do not book through unofficial agents at stations",
            "Do not panic-book expensive alternatives — check all options first",
            "Do not forget to claim refunds for cancelled tickets",
        ],
        "preparation": [
            "Keep digital and paper copies of all bookings",
            "Save airline/railway customer care numbers in your phone",
            "Always have a backup plan for critical journeys",
            "Download the IRCTC / airline app for real-time status updates",
            "Keep emergency cash for unexpected accommodation or rebooking",
        ],
        "emergency_contacts": [
            "IRCTC — 139 (Indian Railways)",
            "Airport information — check specific airport number",
            "Your travel insurance helpline (if applicable)",
        ],
        "source_note": "General travel guidance. Check your specific carrier for policies.",
    },
    {
        "id": "custom_procedure",
        "title": "General Emergency Preparedness",
        "situation": "custom",
        "keywords": ["emergency", "help", "problem", "crisis", "danger", "scared", "unsafe"],
        "steps": [
            "Stay calm and assess your immediate safety",
            "Identify the single most urgent problem to solve first",
            "Contact a trusted person and describe your situation",
            "Look for nearby help: shops, security guards, police, other people",
            "If in physical danger, call 112 immediately",
            "Conserve your resources — battery, money, energy",
            "Make a simple plan: what to do NOW, what to do NEXT",
        ],
        "warnings": [
            "Do not panic — clear thinking is your best resource",
            "Do not ignore warning signs of danger",
            "Do not assume things will resolve on their own if they're getting worse",
            "Do not hesitate to ask strangers for help in public places",
        ],
        "preparation": [
            "Use AEGIS to build your offline resilience score",
            "Keep emergency contacts updated and accessible",
            "Maintain a survival pack with essential items",
            "Know your local emergency numbers",
        ],
        "emergency_contacts": [
            "112 — Unified Emergency (Police, Fire, Ambulance)",
            "100 — Police",
            "101 — Fire",
            "102 — Ambulance",
            "181 — Women's Helpline",
            "1098 — Child Helpline",
            "155260 — Cyber Crime",
        ],
        "source_note": "General emergency guidance. Always call 112 for immediate danger.",
    },
]


def get_procedure(situation: str) -> Optional[dict]:
    """Get the knowledge procedure for a specific situation type."""
    for entry in KNOWLEDGE_BASE:
        if entry["situation"] == situation:
            return entry
    return None


def search_knowledge(query: str) -> list[dict]:
    """
    Search the knowledge base using keyword matching.
    Returns matching procedures sorted by relevance (number of keyword matches).

    This is the "retrieval" part of RAG — finds relevant knowledge
    to provide as context to the AI or to return directly when offline.
    """
    query_lower = query.lower()
    results = []

    for entry in KNOWLEDGE_BASE:
        # Count how many keywords match
        match_count = sum(1 for kw in entry["keywords"] if kw in query_lower)

        # Also check if the situation name or title matches
        if entry["situation"] in query_lower:
            match_count += 3  # Boost for direct situation match
        if any(word in query_lower for word in entry["title"].lower().split()):
            match_count += 1

        if match_count > 0:
            results.append((match_count, entry))

    # Sort by match count (highest first) and return entries
    results.sort(key=lambda x: x[0], reverse=True)
    return [entry for _, entry in results]


def get_all_procedures() -> list[dict]:
    """
    Return all knowledge base entries.
    Used by the frontend to cache procedures for offline access.
    """
    return KNOWLEDGE_BASE


def get_emergency_numbers() -> list[str]:
    """Return a consolidated list of all emergency numbers."""
    numbers = set()
    for entry in KNOWLEDGE_BASE:
        for contact in entry.get("emergency_contacts", []):
            numbers.add(contact)
    return sorted(numbers)
