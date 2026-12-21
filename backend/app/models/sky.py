from datetime import datetime, timezone

from sqlalchemy import DateTime, Enum, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base
from app.models.enums import SystemType


class SkyTransitNote(Base):
    __tablename__ = "sky_transit_notes"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    headline: Mapped[str] = mapped_column(String(160), nullable=False)
    detail: Mapped[str] = mapped_column(Text, nullable=False, default="")
    system_type: Mapped[SystemType] = mapped_column(
        Enum(SystemType, native_enum=False, length=32),
        nullable=False,
        default=SystemType.BOTH,
    )
    badge: Mapped[str] = mapped_column(String(40), nullable=False, default="Active Transit")
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
    )
