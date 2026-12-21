from datetime import datetime, timezone

from sqlalchemy import JSON, Boolean, DateTime, Enum, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base
from app.models.enums import ArticleCategory, ArticleStatus, SystemType
from app.models.reference import article_references


class Article(Base):
    __tablename__ = "articles"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    slug: Mapped[str] = mapped_column(String(180), unique=True, nullable=False, index=True)
    title: Mapped[str] = mapped_column(String(240), nullable=False)
    system_type: Mapped[SystemType] = mapped_column(
        Enum(SystemType, native_enum=False, length=32),
        nullable=False,
        default=SystemType.BOTH,
        index=True,
    )
    category: Mapped[ArticleCategory] = mapped_column(
        Enum(ArticleCategory, native_enum=False, length=32),
        nullable=False,
        default=ArticleCategory.BASICS,
        index=True,
    )
    summary: Mapped[str] = mapped_column(Text, nullable=False, default="")
    content_html: Mapped[str] = mapped_column(Text, nullable=False, default="")
    key_takeaways: Mapped[list[str]] = mapped_column(JSON, nullable=False, default=list)
    cover_image_url: Mapped[str | None] = mapped_column(String(500), nullable=True)
    author_name: Mapped[str] = mapped_column(String(120), nullable=False, default="Acharya & Author")
    status: Mapped[ArticleStatus] = mapped_column(
        Enum(ArticleStatus, native_enum=False, length=32),
        nullable=False,
        default=ArticleStatus.DRAFT,
        index=True,
    )
    is_featured: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False, index=True)
    is_bridge_series: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False, index=True)
    published_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True, index=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, default=lambda: datetime.now(timezone.utc)
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
    )

    references: Mapped[list["Reference"]] = relationship(
        "Reference",
        secondary=article_references,
        back_populates="articles",
        order_by="Reference.title",
    )
