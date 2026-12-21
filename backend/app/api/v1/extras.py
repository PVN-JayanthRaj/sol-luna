from datetime import datetime, timezone
from typing import Annotated

from fastapi import APIRouter, Depends, Query
from sqlalchemy import or_
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models import GlossaryTerm, SkyTransitNote, SystemType
from app.schemas import GlossaryTermOut, SkySnapshotOut, SkyTransitNoteOut
from app.services.moon import compute_moon_phase

router = APIRouter(tags=["Sky & Glossary"])


@router.get("/sky-snapshot", response_model=SkySnapshotOut)
def get_sky_snapshot(db: Annotated[Session, Depends(get_db)]) -> SkySnapshotOut:
    now = datetime.now(timezone.utc)
    highlights = db.query(SkyTransitNote).order_by(SkyTransitNote.id.asc()).all()
    return SkySnapshotOut(
        date=now.date().isoformat(),
        moon=compute_moon_phase(now),
        highlights=[SkyTransitNoteOut.model_validate(h) for h in highlights],
    )


@router.get("/glossary", response_model=list[GlossaryTermOut])
def list_glossary(
    db: Annotated[Session, Depends(get_db)],
    system: SystemType | None = Query(default=None),
    q: str | None = Query(default=None, max_length=120),
) -> list[GlossaryTermOut]:
    query = db.query(GlossaryTerm)
    if system is not None:
        query = query.filter(GlossaryTerm.system_type == system)
    if q and q.strip():
        pattern = f"%{q.strip()}%"
        query = query.filter(or_(GlossaryTerm.term.ilike(pattern), GlossaryTerm.definition.ilike(pattern)))
    terms = query.order_by(GlossaryTerm.term.asc()).all()
    return [GlossaryTermOut.model_validate(t) for t in terms]
