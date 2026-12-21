from sqlalchemy import Enum, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base
from app.models.enums import SystemType


class GlossaryTerm(Base):
    __tablename__ = "glossary_terms"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    term: Mapped[str] = mapped_column(String(120), unique=True, nullable=False, index=True)
    slug: Mapped[str] = mapped_column(String(120), unique=True, nullable=False, index=True)
    sanskrit_or_origin: Mapped[str | None] = mapped_column(String(120), nullable=True)
    system_type: Mapped[SystemType] = mapped_column(
        Enum(SystemType, native_enum=False, length=32),
        nullable=False,
        default=SystemType.BOTH,
        index=True,
    )
    definition: Mapped[str] = mapped_column(Text, nullable=False)
