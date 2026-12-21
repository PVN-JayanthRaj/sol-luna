from typing import Annotated

from fastapi import APIRouter, Depends, Query
from sqlalchemy import or_
from sqlalchemy.orm import Session, selectinload

from app.api.v1.articles import serialize_reference
from app.core.database import get_db
from app.models import Reference, ReferenceCategory, SystemType
from app.schemas import ReferenceOut

router = APIRouter(prefix="/references", tags=["References"])


@router.get("", response_model=list[ReferenceOut])
def list_references(
    db: Annotated[Session, Depends(get_db)],
    category: ReferenceCategory | None = Query(default=None),
    system: SystemType | None = Query(default=None),
    q: str | None = Query(default=None, max_length=120),
) -> list[ReferenceOut]:
    query = db.query(Reference).options(selectinload(Reference.articles))

    if category is not None:
        query = query.filter(Reference.category == category)
    if system is not None:
        query = query.filter(Reference.system_type == system)
    if q and q.strip():
        pattern = f"%{q.strip()}%"
        query = query.filter(
            or_(
                Reference.title.ilike(pattern),
                Reference.notes.ilike(pattern),
                Reference.author_or_source.ilike(pattern),
            )
        )

    refs = query.order_by(Reference.category.asc(), Reference.title.asc()).all()
    return [serialize_reference(r) for r in refs]
