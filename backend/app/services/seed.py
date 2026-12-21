from datetime import datetime, timedelta, timezone

from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.security import hash_password
from app.models import (
    Article,
    ArticleCategory,
    ArticleStatus,
    GlossaryTerm,
    Reference,
    ReferenceCategory,
    SkyTransitNote,
    SystemType,
    User,
)


def seed_database(db: Session) -> None:
    """Idempotently seed admin user, classical references, starter articles, glossary, and sky notes."""
    _seed_admin(db)
    ref_map = _seed_references(db)
    _seed_articles(db, ref_map)
    _seed_glossary(db)
    _seed_sky_notes(db)
    db.commit()


def _seed_admin(db: Session) -> None:
    existing = db.query(User).filter(User.username == settings.ADMIN_USERNAME).first()
    if not existing:
        admin = User(
            username=settings.ADMIN_USERNAME,
            display_name=settings.ADMIN_DISPLAY_NAME,
            password_hash=hash_password(settings.ADMIN_PASSWORD),
            role="ADMIN",
            is_active=True,
        )
        db.add(admin)
        db.flush()


def _seed_references(db: Session) -> dict[str, Reference]:
    if db.query(Reference).count() > 0:
        return {r.title: r for r in db.query(Reference).all()}

    entries = [
        {
            "title": "Brihat Parashara Hora Shastra (BPHS)",
            "author_or_source": "Maharshi Parashara",
            "url": None,
            "category": ReferenceCategory.SCRIPTURE,
            "system_type": SystemType.VEDIC,
            "notes": "The foundational encyclopedic text of Vedic (Parashari) Jyotish covering houses, yogas, dashas, and divisional charts.",
        },
        {
            "title": "Phaladeepika",
            "author_or_source": "Mantreswara",
            "url": None,
            "category": ReferenceCategory.SCRIPTURE,
            "system_type": SystemType.VEDIC,
            "notes": "A lucid medieval Sanskrit classic prized for practical rules on planetary strengths, transits (Gochar), and results of houses.",
        },
        {
            "title": "Brihat Jataka",
            "author_or_source": "Varahamihira (6th c. CE)",
            "url": None,
            "category": ReferenceCategory.SCRIPTURE,
            "system_type": SystemType.VEDIC,
            "notes": "Concise, poetic cornerstone of Indian horoscopy detailing planetary natures, aspects, and sign characteristics.",
        },
        {
            "title": "Tetrabiblos",
            "author_or_source": "Claudius Ptolemy (2nd c. CE)",
            "url": None,
            "category": ReferenceCategory.SCRIPTURE,
            "system_type": SystemType.WESTERN,
            "notes": "The most influential ancient Western treatise connecting planetary cycles, seasons, and temperament.",
        },
        {
            "title": "Anthologies",
            "author_or_source": "Vettius Valens (2nd c. CE)",
            "url": None,
            "category": ReferenceCategory.SCRIPTURE,
            "system_type": SystemType.WESTERN,
            "notes": "Rich collection of real ancient birth charts and practical Hellenistic timing techniques.",
        },
        {
            "title": "Hellenistic Astrology: The Study of Fate and Fortune",
            "author_or_source": "Chris Brennan",
            "url": None,
            "category": ReferenceCategory.BOOK,
            "system_type": SystemType.WESTERN,
            "notes": "Modern comprehensive guide reconstructing ancient Greek and Roman astrological traditions clearly.",
        },
        {
            "title": "Light on Life: An Introduction to the Astrology of India",
            "author_or_source": "Hart de Fouw & Robert Svoboda",
            "url": None,
            "category": ReferenceCategory.BOOK,
            "system_type": SystemType.VEDIC,
            "notes": "Approachable, philosophically grounded introduction to Jyotish for contemporary readers.",
        },
        {
            "title": "Astro.com (Astrodienst)",
            "author_or_source": "Astrodienst AG",
            "url": "https://www.astro.com/",
            "category": ReferenceCategory.TOOL,
            "system_type": SystemType.WESTERN,
            "notes": "Industry standard for high-precision Western charts and Swiss Ephemeris data.",
        },
        {
            "title": "Astro-Seek",
            "author_or_source": "Astro-Seek",
            "url": "https://horoscopes.astro-seek.com/",
            "category": ReferenceCategory.TOOL,
            "system_type": SystemType.BOTH,
            "notes": "Fast, free calculators for natal charts, transits, synastry, and both tropical and sidereal options.",
        },
        {
            "title": "AstroSage",
            "author_or_source": "AstroSage",
            "url": "https://www.astrosage.com/",
            "category": ReferenceCategory.TOOL,
            "system_type": SystemType.VEDIC,
            "notes": "Widely used for Vedic Kundli charts, Vimshottari Dasha tables, and Nakshatra lookups.",
        },
        {
            "title": "mPanchang",
            "author_or_source": "mPanchang",
            "url": "https://www.mpanchang.com/",
            "category": ReferenceCategory.TOOL,
            "system_type": SystemType.VEDIC,
            "notes": "Clean daily Panchang reference for Tithi, Nakshatra, Yoga, Karana, and festival timings.",
        },
        {
            "title": "Stellarium Web",
            "author_or_source": "Stellarium Labs",
            "url": "https://stellarium-web.org/",
            "category": ReferenceCategory.LINK,
            "system_type": SystemType.BOTH,
            "notes": "Interactive online planetarium to observe where constellations and planets actually sit in the night sky.",
        },
        {
            "title": "NASA Skywatching",
            "author_or_source": "NASA Science",
            "url": "https://science.nasa.gov/skywatching/",
            "category": ReferenceCategory.LINK,
            "system_type": SystemType.BOTH,
            "notes": "Trusted astronomical updates for eclipses, lunar phases, retrogrades, and visible planetary alignments.",
        },
    ]

    ref_map: dict[str, Reference] = {}
    for item in entries:
        ref = Reference(**item)
        db.add(ref)
        ref_map[ref.title] = ref
    db.flush()
    return ref_map


def _seed_articles(db: Session, ref_map: dict[str, Reference]) -> None:
    if db.query(Article).count() > 0:
        return

    now = datetime.now(timezone.utc)
    author = settings.ADMIN_DISPLAY_NAME

    articles_data = [
        {
            "slug": "sidereal-vs-tropical-why-your-sign-changes",
            "title": "Sidereal vs. Tropical: Why Your Sign Changes Between Vedic & Western Astrology",
            "system_type": SystemType.BOTH,
            "category": ArticleCategory.COMPARATIVE,
            "summary": "A clear, side-by-side explanation of the ~24° ayanamsha offset—and how seasonal and star-based zodiacs complement each other.",
            "cover_image_url": "/assets/shared/assets/images/cover-comparative.svg",
            "author_name": author,
            "status": ArticleStatus.PUBLISHED,
            "is_featured": True,
            "is_bridge_series": True,
            "published_at": now - timedelta(days=1),
            "key_takeaways": [
                "Tropical astrology anchors 0° Aries to the March equinox (seasonal cycle).",
                "Sidereal (Vedic) astrology anchors signs to fixed star constellations using an ayanamsha offset (~24°).",
                "Roughly 80% of people find their Sun, Moon, or Rising shifts back by one sign when switching systems.",
                "Neither system is 'wrong'—they measure different astronomical reference frames."
            ],
            "content_html": """
<p>One of the first surprises for anyone exploring both <strong>Vedic (Jyotish)</strong> and <strong>Western</strong> astrology is discovering that their Sun sign, Moon sign, or Rising sign suddenly moves back by one sign. A Western Taurus becomes a Vedic Aries. A Leo Rising becomes Cancer.</p>
<p>It feels unsettling at first—until you see the simple astronomy behind it.</p>
<h2>Two Starting Lines on the Same Sky</h2>
<p>Both traditions divide the ecliptic—the apparent path of the Sun across the sky—into twelve equal 30° signs. The only reason the sign labels disagree is where each system places <strong>0° Aries</strong>:</p>
<ul>
  <li><strong>Tropical (Western) Zodiac:</strong> Locks 0° Aries to the <em>Vernal Equinox</em>, the first day of spring in the Northern Hemisphere. It is fundamentally a seasonal, Earth-Sun relationship.</li>
  <li><strong>Sidereal (Vedic) Zodiac:</strong> Anchors 0° Aries to the fixed background stars (most commonly using the Lahiri/Chitra Paksha <em>Ayanamsha</em>, aligned opposite the star Spica).</li>
</ul>
<h2>What Causes the 24° Gap?</h2>
<p>Earth wobbles slowly on its axis like a spinning top—a phenomenon called the <strong>precession of the equinoxes</strong>. It completes one full circle every ~25,772 years, shifting the equinox backward against the fixed stars by about 1° every 72 years.</p>
<p>Around 285 CE (the commonly used Lahiri epoch), both zodiacs lined up. Over the centuries since, they drifted apart by roughly <strong>24 degrees</strong>.</p>
<h2>Which One Should You Read?</h2>
<p>Think of the two zodiacs as different lenses rather than competing verdicts. Western astrology excels at psychological nuance, seasonal archetypes, and outer-planet cycles. Vedic Jyotish shines in predictive timing (<em>Vimshottari Dasha</em>), lunar psychology through the 27 <em>Nakshatras</em>, and concrete life-event patterns.</p>
<p>When you check your chart in a planetarium tool like Stellarium Web, you can literally see the astronomical sky behind the symbols.</p>
""".strip(),
            "refs": [
                "Brihat Parashara Hora Shastra (BPHS)",
                "Tetrabiblos",
                "Astro-Seek",
                "Stellarium Web",
            ],
        },
        {
            "slug": "the-big-three-explained",
            "title": "The Big Three Explained: Sun, Moon, and Rising Signs Without the Jargon",
            "system_type": SystemType.BOTH,
            "category": ArticleCategory.BASICS,
            "summary": "Understand how your Lagna (Ascendant), Moon (Chandra), and Sun (Surya) work together like the stage, script, and spotlight of a birth chart.",
            "cover_image_url": "/assets/shared/assets/images/cover-basics.svg",
            "author_name": author,
            "status": ArticleStatus.PUBLISHED,
            "is_featured": True,
            "is_bridge_series": True,
            "published_at": now - timedelta(days=4),
            "key_takeaways": [
                "Your Rising Sign (Ascendant / Lagna) sets the layout of all 12 houses in your chart.",
                "In Vedic astrology, the Moon sign (Rashi) carries primary weight for mind, emotions, and timing.",
                "In Western astrology, the Sun sign highlights core identity, vitality, and conscious growth."
            ],
            "content_html": """
<p>Before diving into planetary aspects, yogas, or dashas, every serious student of astrology starts with three anchors: the <strong>Sun</strong>, the <strong>Moon</strong>, and the <strong>Rising Sign (Ascendant)</strong>.</p>
<h2>1. The Rising Sign (Ascendant / Lagna) — The Stage</h2>
<p>Your Rising Sign is the zodiac sign rising on the eastern horizon at the exact minute and place you were born. Because Earth rotates every 24 hours, the Ascendant changes roughly every two hours—which is why an accurate birth time matters so much.</p>
<p>In both Vedic and Western traditions, the Rising Sign determines <strong>House 1</strong> and therefore arranges the rest of the 12 houses. Think of it as your approach to life, physical vitality, and first impression.</p>
<h2>2. The Moon Sign (Chandra Rashi) — The Inner Weather</h2>
<p>If the Sun is how you shine outwardly, the Moon reflects how you <em>feel, react, and process memories</em>. Vedic astrology places special emphasis on the Moon sign and its <strong>Nakshatra</strong> (lunar mansion), because the Moon governs the mind (<em>Manas</em>) and sets the starting point for your Vimshottari Dasha timeline.</p>
<h2>3. The Sun Sign (Surya) — The Purpose</h2>
<p>The Sun represents core vitality, confidence, leadership, and what energizes your sense of purpose. Reading all three together—rather than checking a single magazine horoscope column—immediately reveals why two people born in the same month can feel completely different.</p>
""".strip(),
            "refs": [
                "Brihat Jataka",
                "Light on Life: An Introduction to the Astrology of India",
                "Astro.com (Astrodienst)",
                "AstroSage",
            ],
        },
        {
            "slug": "visual-guide-to-the-12-houses",
            "title": "A Visual Guide to the 12 Houses (Bhavas): Mapping Life Areas Clearly",
            "system_type": SystemType.VEDIC,
            "category": ArticleCategory.PLANETS_HOUSES,
            "summary": "From the 1st house of self to the 10th house of career and the 12th house of quiet retreat—a practical field guide to the 12 Bhavas.",
            "cover_image_url": "/assets/shared/assets/images/cover-vedic.svg",
            "author_name": author,
            "status": ArticleStatus.PUBLISHED,
            "is_featured": True,
            "is_bridge_series": False,
            "published_at": now - timedelta(days=8),
            "key_takeaways": [
                "Signs show 'how' an energy expresses; planets show 'what'; houses show 'where' in life.",
                "Angular houses (1, 4, 7, 10 — Kendra) form the structural pillars of action and visibility.",
                "Trinal houses (1, 5, 9 — Trikona) carry themes of purpose, creativity, dharma, and grace."
            ],
            "content_html": """
<p>Think of a birth chart like a play. <strong>Planets</strong> are the actors, <strong>zodiac signs</strong> are the costumes or style they wear, and the <strong>12 houses (Bhavas)</strong> are the settings on stage where life unfolds.</p>
<h2>The Pillars: Kendra (1, 4, 7, 10)</h2>
<ul>
  <li><strong>1st House (Tanu Bhava):</strong> Self, body, temperament, vitality, and new beginnings.</li>
  <li><strong>4th House (Sukha Bhava):</strong> Home, roots, mother, emotional peace, and inner foundation.</li>
  <li><strong>7th House (Kalatra Bhava):</strong> One-to-one partnerships, marriage, agreements, and the mirror of others.</li>
  <li><strong>10th House (Karma Bhava):</strong> Vocation, public role, legacy, and visible contribution.</li>
</ul>
<h2>Resources & Relationships (2, 3, 5, 6, 8, 9, 11, 12)</h2>
<p>The <strong>2nd</strong> speaks to voice, family, and accumulated values; the <strong>3rd</strong> to courage, siblings, and communication; the <strong>5th</strong> to learning, children, and creative intelligence; the <strong>6th</strong> to daily service, habits, and problem-solving.</p>
<p>On the outer half of the wheel, the <strong>8th</strong> governs transformation and shared resources; the <strong>9th</strong> represents wisdom, teachers, and long journeys; the <strong>11th</strong> highlights friendships, communities, and fulfilled goals; and the <strong>12th</strong> points to rest, solitude, foreign lands, and spiritual release.</p>
<h2>A Helpful Tip for Beginners</h2>
<p>When reading a chart, notice where most planets cluster. An empty house does <em>not</em> mean nothing happens there—simply look to the planet that rules that sign to understand how that area of life operates.</p>
""".strip(),
            "refs": [
                "Brihat Parashara Hora Shastra (BPHS)",
                "Phaladeepika",
                "mPanchang",
            ],
        },
        {
            "slug": "retrogrades-without-the-fear",
            "title": "Retrogrades Without the Fear: What Actually Happens in the Sky & Your Chart",
            "system_type": SystemType.WESTERN,
            "category": ArticleCategory.TRANSITS,
            "summary": "No planet ever flies backward—discover the graceful optical illusion of Vakri motion and how to work with retrograde seasons constructively.",
            "cover_image_url": "/assets/shared/assets/images/cover-transits.svg",
            "author_name": author,
            "status": ArticleStatus.PUBLISHED,
            "is_featured": False,
            "is_bridge_series": False,
            "published_at": now - timedelta(days=12),
            "key_takeaways": [
                "A retrograde is a natural optical illusion caused by differing orbital speeds around the Sun.",
                "In Vedic astrology, retrograde planets (Vakri) are actually considered stronger in effort and focus.",
                "Best mindset: revise, revisit, reconnect, and refine rather than panic."
            ],
            "content_html": """
<p>Few words stir more unnecessary anxiety in pop astrology than <em>“Mercury is in retrograde.”</em> Yet astronomically, nothing chaotic is happening—no planet reverses its orbit.</p>
<h2>The Train-Window Illusion</h2>
<p>Imagine sitting on a fast train overtaking a slower one beside you. For a brief stretch, the slower train appears to drift backward against the distant trees. That is exactly what Earth experiences as it passes outer planets—or when faster inner planets overtake Earth.</p>
<h2>How Both Traditions View Retrogrades</h2>
<p>In Western astrology, retrograde periods are times to slow down and handle the <em>re-</em> words: <strong>review, revise, repair, and reflect</strong>. Mercury retrograde is great for editing old drafts, backing up data, and reconnecting with friends—just double-check travel times and contracts.</p>
<p>Interestingly, classical Vedic texts often view a <em>Vakri</em> (retrograde) planet as exhibiting heightened brightness and determination (<em>Chesta Bala</em>)—making its lessons more vivid and persistent rather than simply unlucky.</p>
""".strip(),
            "refs": [
                "NASA Skywatching",
                "Phaladeepika",
                "Hellenistic Astrology: The Study of Fate and Fortune",
            ],
        },
        {
            "slug": "how-to-generate-your-first-birth-chart",
            "title": "How to Generate Your First Birth Chart (Vedic Kundli & Western Natal Wheel)",
            "system_type": SystemType.BOTH,
            "category": ArticleCategory.GUIDES,
            "summary": "A step-by-step walkthrough for beginners using free, trusted ephemeris calculators—plus what details to gather before you start.",
            "cover_image_url": "/assets/shared/assets/images/cover-western.svg",
            "author_name": author,
            "status": ArticleStatus.PUBLISHED,
            "is_featured": True,
            "is_bridge_series": False,
            "published_at": now - timedelta(days=16),
            "key_takeaways": [
                "Gather three details: birth date, exact birth time, and birth city.",
                "Use AstroSage or mPanchang for Vedic Kundli & Dashas; Astro.com or Astro-Seek for Western charts.",
                "If your birth time is unknown, you can still study planetary sign placements and Moon phase."
            ],
            "content_html": """
<p>You do not need expensive software to start learning astrology. In under five minutes, you can generate an accurate birth chart in both Vedic and Western formats using free tools built on trusted astronomical ephemerides.</p>
<h2>Step 1: Gather Your Birth Details</h2>
<ul>
  <li><strong>Date of Birth</strong> (double-check day vs. month format)</li>
  <li><strong>Exact Time of Birth</strong> (from a birth certificate or hospital record if available)</li>
  <li><strong>City / Town of Birth</strong> (so the calculator sets the right timezone and coordinates)</li>
</ul>
<h2>Step 2: Cast Your Charts</h2>
<p><strong>For a Vedic Kundli (Sidereal):</strong> Open <em>AstroSage</em>, select the Lahiri ayanamsha (the standard default), and note your Lagna (Ascendant), Moon Rashi, and birth Nakshatra.</p>
<p><strong>For a Western Natal Wheel (Tropical):</strong> Open <em>Astro.com</em> or <em>Astro-Seek</em>, generate your Extended Chart Selection, and look at your Sun, Moon, Rising, and major aspects (conjunctions, trines, squares, oppositions).</p>
<h2>Step 3: Save a Copy & Compare</h2>
<p>Keep both charts side by side as you read our articles. Every post on this blog is tagged as <strong>Vedic</strong>, <strong>Western</strong>, or <strong>Both / Comparative</strong> so you always know which chart to look at.</p>
""".strip(),
            "refs": [
                "Astro.com (Astrodienst)",
                "Astro-Seek",
                "AstroSage",
                "mPanchang",
            ],
        },
        {
            "slug": "recommended-reading-list-beginners",
            "title": "Recommended Reading List: 5 Timeless Books to Build a Real Foundation",
            "system_type": SystemType.BOTH,
            "category": ArticleCategory.GUIDES,
            "summary": "Skip the clickbait horoscopes. Here are five foundational classical and modern books across Vedic and Hellenistic astrology.",
            "cover_image_url": "/assets/shared/assets/images/cover-books.svg",
            "author_name": author,
            "status": ArticleStatus.DRAFT,
            "is_featured": False,
            "is_bridge_series": False,
            "published_at": None,
            "key_takeaways": [
                "Start with one clear modern primer before tackling classical Sanskrit or Greek treatises.",
                "Take notes on your own chart while reading each chapter to make concepts stick.",
                "Explore the full /references hub for direct links to tools and primary texts."
            ],
            "content_html": """
<p>One of the best gifts you can give yourself as a student of astrology is slowing down with well-structured books instead of chasing short social-media snippets.</p>
<h2>Our Top Picks</h2>
<ol>
  <li><strong>Light on Life (de Fouw &amp; Svoboda):</strong> Warm, thoughtful grounding in Jyotish philosophy and technique.</li>
  <li><strong>Hellenistic Astrology (Chris Brennan):</strong> Deep yet readable guide to the roots of Western astrology.</li>
  <li><strong>Brihat Parashara Hora Shastra:</strong> Keep it on the shelf as a lifetime reference text once you know the basics.</li>
  <li><strong>Phaladeepika:</strong> Crisp rules for reading planetary dignity and transits.</li>
  <li><strong>Tetrabiblos (Ptolemy) &amp; Anthologies (Valens):</strong> Historical depth showing how ancient scholars reasoned about sky cycles.</li>
</ol>
<p><em>Draft note: Review chapter recommendations and add personal commentary before flipping this post to Published in the Admin panel.</em></p>
""".strip(),
            "refs": [
                "Light on Life: An Introduction to the Astrology of India",
                "Hellenistic Astrology: The Study of Fate and Fortune",
                "Brihat Parashara Hora Shastra (BPHS)",
                "Phaladeepika",
                "Tetrabiblos",
                "Anthologies",
            ],
        },
    ]

    for data in articles_data:
        ref_titles = data.pop("refs", [])
        article = Article(**data)
        article.references = [ref_map[t] for t in ref_titles if t in ref_map]
        db.add(article)
    db.flush()


def _seed_glossary(db: Session) -> None:
    if db.query(GlossaryTerm).count() > 0:
        return

    terms = [
        ("Ascendant (Lagna)", "ascendant", "Lagna (Sanskrit)", SystemType.BOTH, "The zodiac sign rising on the eastern horizon at birth. Anchors the 1st house and sets the entire house layout."),
        ("Ayanamsha", "ayanamsha", "Ayana + Amsha", SystemType.VEDIC, "The angular difference (~24° today) between the Tropical and Sidereal zodiacs caused by Earth's axial precession."),
        ("Bhava (House)", "bhava", "Bhava (Sanskrit)", SystemType.VEDIC, "One of the twelve sectors of a birth chart representing specific arenas of life such as self, family, career, and relationships."),
        ("Conjunction", "conjunction", "Yuti / Synodos", SystemType.BOTH, "When two or more planets occupy the same sign or close degree, blending their energies together."),
        ("Dasha", "dasha", "Mahadasha / Antardasha", SystemType.VEDIC, "Planetary period timing systems unique to Jyotish (most famously Vimshottari Dasha, spanning 120 years) showing when themes unfold."),
        ("Nakshatra", "nakshatra", "27 Lunar Mansions", SystemType.VEDIC, "The 27 star-segments (13°20' each) along the ecliptic providing rich psychological and mythic nuance to the Moon and planets."),
        ("Panchang", "panchang", "Pancha + Anga", SystemType.VEDIC, "Traditional five-limbed Vedic almanac tracking Tithi, Vara (weekday), Nakshatra, Yoga, and Karana."),
        ("Retrograde (Vakri)", "retrograde", "Vakri (Sanskrit)", SystemType.BOTH, "The apparent backward motion of a planet against the stars from Earth's perspective; associated with review, depth, and inward focus."),
        ("Sidereal Zodiac", "sidereal", "Nirayana", SystemType.VEDIC, "The star-fixed zodiac aligned with astronomical constellations, standard in Vedic (Jyotish) astrology."),
        ("Trine", "trine", "Trikona (120°)", SystemType.BOTH, "A harmonious 120° aspect linking signs of the same element, supporting natural flow, talent, and ease."),
        ("Tropical Zodiac", "tropical", "Sayana", SystemType.WESTERN, "The season-anchored zodiac placing 0° Aries at the March equinox, standard in Western astrology."),
        ("Yoga", "yoga", "Sanskrit: Union", SystemType.VEDIC, "A specific planetary combination in a birth chart that amplifies distinct strengths, lessons, or life patterns."),
    ]
    for term, slug, origin, sys_type, definition in terms:
        db.add(
            GlossaryTerm(
                term=term,
                slug=slug,
                sanskrit_or_origin=origin,
                system_type=sys_type,
                definition=definition,
            )
        )
    db.flush()


def _seed_sky_notes(db: Session) -> None:
    if db.query(SkyTransitNote).count() > 0:
        return

    notes = [
        SkyTransitNote(
            headline="Bridge Series Highlight: Understanding the 24° Shift",
            detail="Compare your Tropical and Sidereal placements side by side with our new comparative guide.",
            system_type=SystemType.BOTH,
            badge="Featured Note",
        ),
        SkyTransitNote(
            headline="Mindful Mercury Checks",
            detail="Review plans, back up important documents, and clarify communications during close Mercury transits.",
            system_type=SystemType.WESTERN,
            badge="Transit Tip",
        ),
        SkyTransitNote(
            headline="Daily Nakshatra & Lunar Rhythm",
            detail="Pair the live Moon phase with mPanchang or Stellarium Web to track the Moon across the stars.",
            system_type=SystemType.VEDIC,
            badge="Panchang",
        ),
    ]
    db.add_all(notes)
    db.flush()
