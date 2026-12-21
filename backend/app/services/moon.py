import math
from datetime import datetime, timezone

from app.schemas import MoonPhaseOut

# Synodic lunar month length in days
SYNODIC_MONTH = 29.53058867
# Reference New Moon: 2000-01-06 18:14 UTC
KNOWN_NEW_MOON = datetime(2000, 1, 6, 18, 14, tzinfo=timezone.utc)


def compute_moon_phase(dt: datetime | None = None) -> MoonPhaseOut:
    now = dt or datetime.now(timezone.utc)
    if now.tzinfo is None:
        now = now.replace(tzinfo=timezone.utc)

    days_since = (now - KNOWN_NEW_MOON).total_seconds() / 86400.0
    age = days_since % SYNODIC_MONTH
    phase_fraction = age / SYNODIC_MONTH
    illumination = round((1 - math.cos(2 * math.pi * phase_fraction)) * 50)
    paksha = "Shukla Paksha (Waxing)" if age < SYNODIC_MONTH / 2 else "Krishna Paksha (Waning)"

    if age < 1.84566:
        name, glyph, guidance = "New Moon (Amavasya)", "🌑", "Quiet reflection, setting fresh intentions, inward focus."
    elif age < 5.53699:
        name, glyph, guidance = "Waxing Crescent", "🌒", "Plant new ideas and take the first small steps forward."
    elif age < 9.22831:
        name, glyph, guidance = "First Quarter", "🌓", "Make decisive adjustments and build steady momentum."
    elif age < 12.91963:
        name, glyph, guidance = "Waxing Gibbous", "🌔", "Refine ongoing work, study details, and prepare to share."
    elif age < 16.61096:
        name, glyph, guidance = "Full Moon (Purnima)", "🌕", "Clarity, culmination, gratitude, and illumination."
    elif age < 20.30228:
        name, glyph, guidance = "Waning Gibbous", "🌖", "Share wisdom, teach, express thanks, and integrate lessons."
    elif age < 23.99361:
        name, glyph, guidance = "Last Quarter", "🌗", "Release old commitments and clear mental clutter."
    elif age < 27.68493:
        name, glyph, guidance = "Waning Crescent", "🌘", "Rest, journal, meditate, and prepare for the next cycle."
    else:
        name, glyph, guidance = "New Moon (Amavasya)", "🌑", "Quiet reflection, setting fresh intentions, inward focus."

    return MoonPhaseOut(
        name=name,
        illumination_pct=illumination,
        age_days=round(age, 1),
        glyph=glyph,
        vedic_paksha=paksha,
        guidance=guidance,
    )
