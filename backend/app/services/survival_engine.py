"""
survival_engine.py — Rule-Based Survival Analysis Engine

This is the brain of AEGIS Phase 2.

HOW IT WORKS:
1. Takes the user's situation + resource levels as input
2. Calculates a RISK SCORE (0-100, higher = safer)
3. Determines a RISK LEVEL (CRITICAL / HIGH / MODERATE / LOW)
4. Generates specific recommendations based on the situation

NO AI is used here — just carefully designed rules.
AI integration will be added in a future phase.
"""


def calculate_risk_score(
    battery: int,
    money: float,
    internet: bool,
    transport: bool,
    time_available: str,
    trusted_contact: bool,
) -> int:
    """
    Calculate a safety score from 0 to 100.
    
    Higher score = safer situation.
    Lower score = more dangerous.
    
    Scoring breakdown (total possible = 100):
    - Battery:         0-25 points  (phone = lifeline)
    - Money:           0-20 points  (financial resources)
    - Internet:        0-20 points  (ability to get help online)
    - Transport:       0-15 points  (ability to move)
    - Time:            0-10 points  (urgency factor)
    - Trusted contact: 0-10 points  (social support)
    """
    score = 0

    # Battery score (0-25 points)
    # Phone battery is critical — it's your communication and navigation tool
    if battery >= 80:
        score += 25
    elif battery >= 50:
        score += 18
    elif battery >= 20:
        score += 10
    elif battery >= 5:
        score += 4
    # Below 5%: 0 points (critical)

    # Money score (0-20 points)
    if money >= 5000:
        score += 20
    elif money >= 2000:
        score += 15
    elif money >= 500:
        score += 10
    elif money >= 100:
        score += 5
    # Below 100: 0 points

    # Internet score (0-20 points)
    if internet:
        score += 20

    # Transport score (0-15 points)
    if transport:
        score += 15

    # Time score (0-10 points)
    time_lower = time_available.lower()
    if "flexible" in time_lower or "plenty" in time_lower or "hour" in time_lower:
        score += 10
    elif "30" in time_lower or "min" in time_lower:
        score += 5
    elif "urgent" in time_lower or "now" in time_lower:
        score += 1
    else:
        score += 5  # Unknown time = moderate

    # Trusted contact score (0-10 points)
    if trusted_contact:
        score += 10

    return min(score, 100)  # Cap at 100


def get_risk_level(score: int) -> str:
    """Convert a numeric score to a human-readable risk level."""
    if score < 30:
        return "CRITICAL"
    elif score < 50:
        return "HIGH"
    elif score < 70:
        return "MODERATE"
    else:
        return "LOW"


def generate_recommendations(
    situation: str,
    battery: int,
    money: float,
    internet: bool,
    transport: bool,
    time_available: str,
    trusted_contact: bool,
    risk_level: str,
) -> dict:
    """
    Generate actionable recommendations based on the situation and resources.
    
    Returns a dict with four lists:
    - do_now: things to do immediately
    - do_next: things to do after the urgent actions
    - avoid: things NOT to do
    - when_online: things to do when internet is available again
    """
    do_now = []
    do_next = []
    avoid = []
    when_online = []

    # === UNIVERSAL advice based on resource levels ===

    # Battery-specific advice
    if battery < 10:
        do_now.append("Switch phone to airplane mode immediately to preserve battery")
        do_now.append("Turn off Bluetooth, Wi-Fi, and location services")
        avoid.append("Do not use the phone for non-essential tasks")
    elif battery < 30:
        do_now.append("Enable battery saver mode")
        do_now.append("Close unnecessary apps to conserve battery")
        avoid.append("Avoid streaming video or playing games")
    elif battery < 50:
        do_next.append("Look for a charging opportunity soon")

    # Contact-specific advice
    if trusted_contact:
        do_now.append("Contact your trusted person and share your location")
    else:
        do_now.append("Try reaching any known contact via call or SMS")
        do_next.append("Memorize or write down important phone numbers")

    # Internet-specific advice
    if not internet:
        do_now.append("Look for nearby Wi-Fi networks (cafes, public buildings)")
        when_online.append("Update your location with contacts")
        when_online.append("Research local emergency services and helpline numbers")
    else:
        do_now.append("Share your live location with a trusted contact")

    # Money-specific advice
    if money < 100:
        avoid.append("Avoid unnecessary spending")
        do_next.append("Find the nearest ATM or bank")
    elif money < 500:
        do_next.append("Budget carefully for essential expenses only")

    # Transport-specific advice
    if not transport:
        do_next.append("Find the nearest public transport or taxi stand")
        do_next.append("Look for ride-sharing or carpooling options")

    # === SITUATION-SPECIFIC advice ===

    situation_lower = situation.lower().replace("_", " ")

    if situation_lower in ["lost"]:
        do_now.insert(0, "Stay calm and stop moving — assess your surroundings")
        do_now.append("Look for recognizable landmarks or street signs")
        do_next.append("If on foot, head toward the nearest main road or populated area")
        avoid.append("Do not wander into unfamiliar or isolated areas")
        when_online.append("Download offline maps for your area")

    elif situation_lower in ["stranded"]:
        do_now.insert(0, "Find a safe, well-lit location to wait")
        do_now.append("Make yourself visible to others")
        do_next.append("Look for nearby businesses that are open")
        avoid.append("Do not accept rides from strangers")
        when_online.append("Book a verified ride through a trusted app")

    elif situation_lower in ["battery critical"]:
        do_now.insert(0, "Send your location to someone before the phone dies")
        do_now.append("Note down important contacts on paper if possible")
        do_next.append("Find the nearest charging point (shop, cafe, station)")
        avoid.append("Do not keep the screen brightness high")
        when_online.append("Set up emergency contacts and ICE info on your phone")

    elif situation_lower in ["wallet lost"]:
        do_now.insert(0, "Block all bank cards immediately (call bank helpline)")
        do_now.append("File a police complaint if ID documents were in the wallet")
        do_next.append("Check if anyone turned it in to nearby shops or lost-and-found")
        avoid.append("Do not delay blocking your cards")
        when_online.append("Apply for replacement cards and IDs")
        when_online.append("Set up mobile payment as backup")

    elif situation_lower in ["vehicle problem"]:
        do_now.insert(0, "Move to a safe spot away from traffic")
        do_now.append("Turn on hazard lights")
        do_next.append("Call roadside assistance or a mechanic")
        do_next.append("Check if your vehicle insurance covers towing")
        avoid.append("Do not attempt repairs on a busy road")
        when_online.append("Find the nearest verified mechanic")

    elif situation_lower in ["lost document"]:
        do_now.insert(0, "Check all recent locations you visited")
        do_now.append("Check with security or information desks nearby")
        do_next.append("File a police report for lost ID/passport")
        avoid.append("Do not share your document details publicly")
        when_online.append("Start the replacement application process")
        when_online.append("Upload copies of documents to a secure backup")

    elif situation_lower in ["network outage"]:
        do_now.insert(0, "Switch to a different network or look for Wi-Fi")
        do_now.append("Check if it's a widespread outage or just your device")
        do_next.append("Prepare for extended offline period")
        avoid.append("Do not drain battery repeatedly trying to connect")
        when_online.append("Download essential information for offline access")

    elif situation_lower in ["power outage"]:
        do_now.insert(0, "Conserve phone battery — it's your primary tool now")
        do_now.append("Check if neighbors also have a power cut")
        do_next.append("Report the outage to your power company")
        do_next.append("Find alternative lighting (flashlight app, candles)")
        avoid.append("Do not open the fridge frequently (preserves cold)")
        when_online.append("Check estimated restoration time")

    else:
        # Custom situation — give general safety advice
        do_now.insert(0, "Assess your immediate safety")
        do_now.append("Identify the most urgent problem to solve")
        do_next.append("Create a simple action plan")
        avoid.append("Do not panic — clear thinking is your best resource")
        when_online.append("Research the best solution for your specific situation")

    # Add high-risk universal advice
    if risk_level == "CRITICAL":
        do_now.insert(0, "CRITICAL: Call emergency services (112/100/101) if in danger")
        avoid.insert(0, "Do NOT ignore this alert — your resource levels are critically low")

    return {
        "do_now": do_now,
        "do_next": do_next,
        "avoid": avoid,
        "when_online": when_online,
    }


def classify_situation(free_text: str) -> str:
    """
    Classify free-text input into a situation category using keyword matching.
    This is the OFFLINE fallback when AI classification is unavailable.

    Returns one of the valid situation types.
    """
    text = free_text.lower()

    # Keyword mapping — ordered by specificity (most specific first)
    patterns = {
        "wallet_lost": ["wallet", "purse", "cards lost", "money stolen", "pickpocket", "lost cash"],
        "phone_low_battery": ["battery", "charge", "power bank", "phone dying", "dead phone", "low power"],
        "lost_document": ["passport", "aadhaar", "document", "pan card", "license", "certificate", "id card"],
        "vehicle_problem": ["car broke", "flat tire", "vehicle", "engine", "fuel", "petrol", "breakdown", "tow"],
        "network_outage": ["no internet", "network", "no signal", "wifi", "data not working", "offline", "outage"],
        "power_outage": ["power cut", "blackout", "electricity", "no power", "load shedding"],
        "travel_problem": ["flight", "train", "bus", "delayed", "cancelled", "missed", "booking", "ticket", "travel"],
        "stranded": ["stranded", "stuck", "no ride", "can't get home", "last bus", "no cab", "no way home"],
        "lost": ["lost", "don't know where", "unfamiliar", "can't find", "where am i"],
    }

    for situation, keywords in patterns.items():
        if any(kw in text for kw in keywords):
            return situation

    return "custom"


def generate_resource_constraints(
    battery: int, money: float, internet: bool,
    transport: bool, time_available: str, trusted_contact: bool,
) -> dict:
    """
    Build a human-readable resource constraint summary.
    Used to provide context to the AI service and for display in the frontend.
    """
    constraints = {
        "battery": {
            "level": battery,
            "status": "critical" if battery < 10 else "low" if battery < 30 else "moderate" if battery < 60 else "good",
            "note": "Phone may die soon" if battery < 10 else "Battery is low" if battery < 30 else "Battery is adequate" if battery < 60 else "Battery is good",
        },
        "money": {
            "amount": money,
            "status": "critical" if money < 100 else "low" if money < 500 else "moderate" if money < 2000 else "good",
            "note": "Almost no money" if money < 100 else "Limited funds" if money < 500 else "Moderate funds" if money < 2000 else "Sufficient funds",
        },
        "internet": {
            "available": internet,
            "status": "good" if internet else "critical",
            "note": "Internet available" if internet else "No internet access",
        },
        "transport": {
            "available": transport,
            "status": "good" if transport else "critical",
            "note": "Transport available" if transport else "No transport available",
        },
        "time": {
            "available": time_available,
            "status": "critical" if "urgent" in time_available.lower() else "moderate",
            "note": time_available,
        },
        "contact": {
            "available": trusted_contact,
            "status": "good" if trusted_contact else "warning",
            "note": "Trusted contact reachable" if trusted_contact else "No trusted contact available",
        },
    }
    return constraints


def apply_resource_filters(recommendations: dict, internet: bool, transport: bool, money: float, battery: int) -> dict:
    """
    Filter recommendations based on actual resource availability.

    Example: Don't suggest 'book an Uber' if there's no internet.
    This ensures recommendations are actually actionable.
    """
    internet_keywords = ["app", "uber", "ola", "online", "website", "search", "google", "download", "book a ride"]
    transport_keywords = ["drive", "taxi", "cab", "bus route"]
    money_keywords = ["buy", "purchase", "pay for", "book a hotel"]

    def filter_list(items: list[str]) -> list[str]:
        filtered = []
        for item in items:
            item_lower = item.lower()

            # Skip internet-dependent suggestions if offline
            if not internet and any(kw in item_lower for kw in internet_keywords):
                continue

            # Skip transport-dependent suggestions if no transport
            if not transport and any(kw in item_lower for kw in transport_keywords):
                continue

            # Skip money-dependent suggestions if broke
            if money < 50 and any(kw in item_lower for kw in money_keywords):
                continue

            filtered.append(item)
        return filtered

    return {
        "do_now": filter_list(recommendations.get("do_now", [])),
        "do_next": filter_list(recommendations.get("do_next", [])),
        "avoid": recommendations.get("avoid", []),  # Don't filter warnings
        "when_online": recommendations.get("when_online", []),  # Keep — they're for later
    }


def generate_summary(situation: str, risk_level: str, risk_score: int, battery: int, money: float, internet: bool) -> str:
    """Generate a brief human-readable summary of the analysis."""
    situation_names = {
        "lost": "being lost", "stranded": "being stranded",
        "phone_low_battery": "low phone battery", "wallet_lost": "a lost wallet",
        "vehicle_problem": "a vehicle problem", "lost_document": "a lost document",
        "network_outage": "a network outage", "power_outage": "a power outage",
        "travel_problem": "a travel problem", "custom": "your situation",
    }
    sit_name = situation_names.get(situation, "your situation")

    constraints = []
    if battery < 20:
        constraints.append("low battery")
    if money < 500:
        constraints.append("limited funds")
    if not internet:
        constraints.append("no internet")

    constraint_text = ""
    if constraints:
        constraint_text = f" Your main constraints are: {', '.join(constraints)}."

    return (
        f"Analysis for {sit_name}: Risk level is {risk_level} "
        f"(score {risk_score}/100).{constraint_text} "
        f"Follow the prioritized steps below."
    )


def analyze_survival(
    situation: str,
    battery: int,
    money: float,
    internet: bool,
    transport: bool,
    time_available: str,
    trusted_contact: bool,
) -> dict:
    """
    Main entry point — runs the full survival analysis.

    Called by the /survival/analyze API route.

    Returns a dict with:
    - risk_score: 0-100
    - risk_level: CRITICAL/HIGH/MODERATE/LOW
    - summary: human-readable analysis summary
    - do_now, do_next, avoid, when_online: recommendation lists
    - preparation: preventive steps for the future
    - source: "rules" (this engine) or "ai" or "hybrid"
    """
    from app.services.knowledge_base import get_procedure

    risk_score = calculate_risk_score(
        battery, money, internet, transport, time_available, trusted_contact
    )
    risk_level = get_risk_level(risk_score)
    recommendations = generate_recommendations(
        situation, battery, money, internet, transport,
        time_available, trusted_contact, risk_level
    )

    # Apply resource-aware filtering
    recommendations = apply_resource_filters(
        recommendations, internet, transport, money, battery
    )

    # Get preparation tips from knowledge base
    knowledge = get_procedure(situation)
    preparation = knowledge["preparation"] if knowledge else [
        "Build your AEGIS resilience profile",
        "Keep emergency contacts updated",
        "Maintain offline survival packs",
    ]

    # Generate summary
    summary = generate_summary(
        situation, risk_level, risk_score, battery, money, internet
    )

    return {
        "risk_score": risk_score,
        "risk_level": risk_level,
        "summary": summary,
        "source": "rules",
        **recommendations,
        "preparation": preparation,
    }

