import math
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import or_
from sqlalchemy.orm import Session, selectinload

from app.core.database import get_db
from app.models import Article, ArticleCategory, ArticleStatus, SystemType
from app.schemas import ArticleDetailOut, ArticleSummaryOut, PaginatedArticlesOut, ReferenceOut

router = APIRouter(prefix="/articles", tags=["Articles"])


def serialize_reference(ref) -> ReferenceOut:
    return ReferenceOut(
        id=ref.id,
        title=ref.title,
        author_or_source=ref.author_or_source,
        url=ref.url,
        category=ref.category,
        system_type=ref.system_type,
        notes=ref.notes,
        created_at=ref.created_at,
        article_count=sum(1 for a in ref.articles if a.status == ArticleStatus.PUBLISHED),
    )


def serialize_article_summary(article: Article) -> ArticleSummaryOut:
    return ArticleSummaryOut(
        id=article.id,
        slug=article.slug,
        title=article.title,
        system_type=article.system_type,
        category=article.category,
        summary=article.summary,
        content_html=article.content_html,
        cover_image_url=article.cover_image_url,
        author_name=article.author_name,
        status=article.status,
        is_featured=article.is_featured,
        is_bridge_series=article.is_bridge_series,
        published_at=article.published_at,
        created_at=article.created_at,
        updated_at=article.updated_at,
        reference_count=len(article.references),
    )


def serialize_article_detail(article: Article) -> ArticleDetailOut:
    base = serialize_article_summary(article)
    return ArticleDetailOut(
        **base.model_dump(),
        key_takeaways=article.key_takeaways or [],
        references=[serialize_reference(r) for r in article.references],
    )


@router.get("", response_model=PaginatedArticlesOut)
def list_articles(
    db: Annotated[Session, Depends(get_db)],
    system: SystemType | None = Query(default=None, description="Filter by VEDIC, WESTERN, or BOTH"),
    category: ArticleCategory | None = Query(default=None),
    featured: bool | None = Query(default=None),
    bridge: bool | None = Query(default=None),
    q: str | None = Query(default=None, max_length=120),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=12, ge=1, le=50),
) -> PaginatedArticlesOut:
    query = (
        db.query(Article)
        .options(selectinload(Article.references))
        .filter(Article.status == ArticleStatus.PUBLISHED)
    )

    if system is not None:
        query = query.filter(Article.system_type == system)
    if category is not None:
        query = query.filter(Article.category == category)
    if featured is not None:
        query = query.filter(Article.is_featured == featured)
    if bridge is not None:
        query = query.filter(Article.is_bridge_series == bridge)
    if q and q.strip():
        pattern = f"%{q.strip()}%"
        query = query.filter(or_(Article.title.ilike(pattern), Article.summary.ilike(pattern)))

    total = query.count()
    total_pages = max(1, math.ceil(total / page_size))
    items = (
        query.order_by(Article.published_at.desc(), Article.id.desc())
        .offset((page - 1) * page_size)
        .limit(page_size)
        .all()
    )

    return PaginatedArticlesOut(
        items=[serialize_article_summary(a) for a in items],
        total=total,
        page=page,
        page_size=page_size,
        total_pages=total_pages,
    )


@router.get("/{slug}", response_model=ArticleDetailOut)
def get_article(slug: str, db: Annotated[Session, Depends(get_db)]) -> ArticleDetailOut:
    article = (
        db.query(Article)
        .options(selectinload(Article.references))
        .filter(Article.slug == slug, Article.status == ArticleStatus.PUBLISHED)
        .first()
    )
    if not article:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Article not found.")
    return serialize_article_detail(article)
