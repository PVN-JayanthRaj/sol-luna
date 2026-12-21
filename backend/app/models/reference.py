from datetime import datetime, timezone

from sqlalchemy import Column, DateTime, Enum, ForeignKey, Integer, String, Table, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base
from app.models.enums import ReferenceCategory, SystemType

article_references = Table(
    "article_references",
    Base.metadata,
    Column("article_id", Integer, ForeignKey("articles.id", ondelete="CASCADE"), primary_key=True),
    Column("reference_id", Integer, ForeignKey("references.id", ondelete="CASCADE"), primary_key=True),
)


class Reference(Base):
    __tablename__ = "references"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    title: Mapped[str] = mapped_column(String(200), nullable=False, index=True)
    author_or_source: Mapped[str | None] = mapped_column(String(160), nullable=True)
    url: Mapped[str | None] = mapped_column(String(500), nullable=True)
    category: Mapped[ReferenceCategory] = mapped_column(
        Enum(ReferenceCategory, native_enum=False, length=32),
        nullable=False,
        default=ReferenceCategory.LINK,
        index=True,
    )
    system_type: Mapped[SystemType] = mapped_column(
        Enum(SystemType, native_enum=False, length=32),
        nullable=False,
        default=SystemType.BOTH,
        index=True,
    )
    notes: Mapped[str] = mapped_column(Text, nullable=False, default="")
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, default=lambda: datetime.now(timezone.utc)
    )

    articles: Mapped[list["Article"]] = relationship(
        "Article",
        secondary=article_references,
        back_populates="references",
    )
