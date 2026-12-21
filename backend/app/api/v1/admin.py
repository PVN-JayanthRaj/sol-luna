import uuid
from datetime import datetime, timezone
from pathlib import Path
from typing import Annotated

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status
from sqlalchemy.orm import Session, selectinload

from app.api.v1.articles import serialize_article_detail, serialize_article_summary, serialize_reference
from app.core.config import settings
from app.core.database import get_db
from app.core.security import get_current_admin
from app.models import Article, ArticleStatus, Reference, SkyTransitNote, User
from app.schemas import (
    ArticleCreate,
    ArticleDetailOut,
    ArticleSummaryOut,
    ArticleUpdate,
    MediaUploadOut,
    ReferenceCreate,
    ReferenceOut,
    ReferenceUpdate,
    SkyTransitNoteOut,
    SkyTransitNoteUpdate,
)
from app.services.slug import slugify

router = APIRouter(
    prefix="/admin",
    tags=["Admin"],
    dependencies=[Depends(get_current_admin)],
)

ALLOWED_IMAGE_EXTENSIONS = {".png", ".jpg", ".jpeg", ".webp", ".gif", ".svg"}
MAX_UPLOAD_BYTES = 8 * 1024 * 1024


def _unique_slug(db: Session, base_value: str, exclude_id: int | None = None) -> str:
    candidate = slugify(base_value)
    suffix = 1
    while True:
        query = db.query(Article).filter(Article.slug == candidate)
        if exclude_id is not None:
            query = query.filter(Article.id != exclude_id)
        if not query.first():
            return candidate
        suffix += 1
        candidate = f"{slugify(base_value)}-{suffix}"


def _attach_references(db: Session, article: Article, ref_ids: list[int]) -> None:
    if not ref_ids:
        article.references = []
        return
    refs = db.query(Reference).filter(Reference.id.in_(ref_ids)).all()
    article.references = refs


@router.get("/articles", response_model=list[ArticleSummaryOut])
def admin_list_articles(db: Annotated[Session, Depends(get_db)]) -> list[ArticleSummaryOut]:
    articles = (
        db.query(Article)
        .options(selectinload(Article.references))
        .order_by(Article.updated_at.desc(), Article.id.desc())
        .all()
    )
    return [serialize_article_summary(a) for a in articles]


@router.get("/articles/{article_id}", response_model=ArticleDetailOut)
def admin_get_article(article_id: int, db: Annotated[Session, Depends(get_db)]) -> ArticleDetailOut:
    article = (
        db.query(Article)
        .options(selectinload(Article.references))
        .filter(Article.id == article_id)
        .first()
    )
    if not article:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Article not found.")
    return serialize_article_detail(article)


@router.post("/articles", response_model=ArticleDetailOut, status_code=status.HTTP_201_CREATED)
def admin_create_article(
    payload: ArticleCreate,
    db: Annotated[Session, Depends(get_db)],
    current_admin: Annotated[User, Depends(get_current_admin)],
) -> ArticleDetailOut:
    raw_slug = payload.slug.strip() if payload.slug else payload.title
    slug = _unique_slug(db, raw_slug)
    published_at = datetime.now(timezone.utc) if payload.status == ArticleStatus.PUBLISHED else None

    article = Article(
        slug=slug,
        title=payload.title.strip(),
        system_type=payload.system_type,
        category=payload.category,
        summary=payload.summary.strip(),
        content_html=payload.content_html,
        key_takeaways=[t.strip() for t in payload.key_takeaways if t.strip()],
        cover_image_url=payload.cover_image_url.strip() if payload.cover_image_url else None,
        author_name=payload.author_name.strip() or current_admin.display_name,
        status=payload.status,
        is_featured=payload.is_featured,
        is_bridge_series=payload.is_bridge_series,
        published_at=published_at,
    )
    _attach_references(db, article, payload.reference_ids)
    db.add(article)
    db.commit()
    db.refresh(article)
    return serialize_article_detail(article)


@router.put("/articles/{article_id}", response_model=ArticleDetailOut)
def admin_update_article(
    article_id: int,
    payload: ArticleUpdate,
    db: Annotated[Session, Depends(get_db)],
) -> ArticleDetailOut:
    article = (
        db.query(Article)
        .options(selectinload(Article.references))
        .filter(Article.id == article_id)
        .first()
    )
    if not article:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Article not found.")

    update_data = payload.model_dump(exclude_unset=True)
    ref_ids = update_data.pop("reference_ids", None)

    if "slug" in update_data and update_data["slug"]:
        article.slug = _unique_slug(db, update_data.pop("slug"), exclude_id=article.id)
    elif "slug" in update_data:
        update_data.pop("slug")

    if "title" in update_data and update_data["title"] is not None:
        article.title = update_data.pop("title").strip()

    if "key_takeaways" in update_data and update_data["key_takeaways"] is not None:
        article.key_takeaways = [t.strip() for t in update_data.pop("key_takeaways") if t.strip()]

    if "cover_image_url" in update_data:
        val = update_data.pop("cover_image_url")
        article.cover_image_url = val.strip() if val else None

    for key, value in update_data.items():
        setattr(article, key, value)

    if article.status == ArticleStatus.PUBLISHED and article.published_at is None:
        article.published_at = datetime.now(timezone.utc)

    if ref_ids is not None:
        _attach_references(db, article, ref_ids)

    db.commit()
    db.refresh(article)
    return serialize_article_detail(article)


@router.delete("/articles/{article_id}", status_code=status.HTTP_204_NO_CONTENT)
def admin_delete_article(article_id: int, db: Annotated[Session, Depends(get_db)]) -> None:
    article = db.query(Article).filter(Article.id == article_id).first()
    if not article:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Article not found.")
    db.delete(article)
    db.commit()


@router.post("/references", response_model=ReferenceOut, status_code=status.HTTP_201_CREATED)
def admin_create_reference(payload: ReferenceCreate, db: Annotated[Session, Depends(get_db)]) -> ReferenceOut:
    ref = Reference(
        title=payload.title.strip(),
        author_or_source=payload.author_or_source.strip() if payload.author_or_source else None,
        url=payload.url.strip() if payload.url else None,
        category=payload.category,
        system_type=payload.system_type,
        notes=payload.notes.strip(),
    )
    db.add(ref)
    db.commit()
    db.refresh(ref)
    return serialize_reference(ref)


@router.put("/references/{ref_id}", response_model=ReferenceOut)
def admin_update_reference(
    ref_id: int,
    payload: ReferenceUpdate,
    db: Annotated[Session, Depends(get_db)],
) -> ReferenceOut:
    ref = db.query(Reference).options(selectinload(Reference.articles)).filter(Reference.id == ref_id).first()
    if not ref:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Reference not found.")

    for key, value in payload.model_dump(exclude_unset=True).items():
        if isinstance(value, str):
            value = value.strip() or None if key in {"url", "author_or_source"} else value.strip()
        setattr(ref, key, value)

    db.commit()
    db.refresh(ref)
    return serialize_reference(ref)


@router.delete("/references/{ref_id}", status_code=status.HTTP_204_NO_CONTENT)
def admin_delete_reference(ref_id: int, db: Annotated[Session, Depends(get_db)]) -> None:
    ref = db.query(Reference).filter(Reference.id == ref_id).first()
    if not ref:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Reference not found.")
    db.delete(ref)
    db.commit()


@router.put("/sky-notes/{note_id}", response_model=SkyTransitNoteOut)
def admin_update_sky_note(
    note_id: int,
    payload: SkyTransitNoteUpdate,
    db: Annotated[Session, Depends(get_db)],
) -> SkyTransitNoteOut:
    note = db.query(SkyTransitNote).filter(SkyTransitNote.id == note_id).first()
    if not note:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Sky note not found.")
    note.headline = payload.headline.strip()
    note.detail = payload.detail.strip()
    note.system_type = payload.system_type
    note.badge = payload.badge.strip()
    db.commit()
    db.refresh(note)
    return SkyTransitNoteOut.model_validate(note)


@router.post("/media/upload", response_model=MediaUploadOut, status_code=status.HTTP_201_CREATED)
async def admin_upload_media(file: UploadFile = File(...)) -> MediaUploadOut:
    original_name = Path(file.filename or "upload").name
    ext = Path(original_name).suffix.lower()
    if ext not in ALLOWED_IMAGE_EXTENSIONS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unsupported file type '{ext}'. Allowed: {', '.join(sorted(ALLOWED_IMAGE_EXTENSIONS))}.",
        )

    data = await file.read()
    if len(data) > MAX_UPLOAD_BYTES:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="File exceeds 8 MB limit.")

    safe_name = f"{uuid.uuid4().hex}{ext}"
    destination = settings.upload_path / safe_name
    destination.write_bytes(data)

    public_url = f"{settings.PUBLIC_BASE_URL.rstrip('/')}/media/{safe_name}"
    return MediaUploadOut(
        url=public_url,
        filename=safe_name,
        content_type=file.content_type or "application/octet-stream",
    )
