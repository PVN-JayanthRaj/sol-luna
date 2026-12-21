from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field

from app.models.enums import ArticleCategory, ArticleStatus, ReferenceCategory, SystemType


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    username: str
    display_name: str
    role: str


class LoginRequest(BaseModel):
    username: str = Field(..., min_length=1, max_length=64)
    password: str = Field(..., min_length=1, max_length=128)


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    username: str
    display_name: str
    role: str


class ReferenceBase(BaseModel):
    title: str = Field(..., min_length=1, max_length=200)
    author_or_source: str | None = Field(default=None, max_length=160)
    url: str | None = Field(default=None, max_length=500)
    category: ReferenceCategory = ReferenceCategory.LINK
    system_type: SystemType = SystemType.BOTH
    notes: str = Field(default="")


class ReferenceCreate(ReferenceBase):
    pass


class ReferenceUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=200)
    author_or_source: str | None = Field(default=None, max_length=160)
    url: str | None = Field(default=None, max_length=500)
    category: ReferenceCategory | None = None
    system_type: SystemType | None = None
    notes: str | None = None


class ReferenceOut(ReferenceBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    created_at: datetime
    article_count: int = 0


class ArticleBase(BaseModel):
    title: str = Field(..., min_length=1, max_length=240)
    slug: str | None = Field(default=None, max_length=180)
    system_type: SystemType = SystemType.BOTH
    category: ArticleCategory = ArticleCategory.BASICS
    summary: str = Field(default="")
    content_html: str = Field(default="")
    key_takeaways: list[str] = Field(default_factory=list)
    cover_image_url: str | None = Field(default=None, max_length=500)
    author_name: str = Field(default="Acharya & Author", max_length=120)
    status: ArticleStatus = ArticleStatus.DRAFT
    is_featured: bool = False
    is_bridge_series: bool = False
    reference_ids: list[int] = Field(default_factory=list)


class ArticleCreate(ArticleBase):
    pass


class ArticleUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=240)
    slug: str | None = Field(default=None, max_length=180)
    system_type: SystemType | None = None
    category: ArticleCategory | None = None
    summary: str | None = None
    content_html: str | None = None
    key_takeaways: list[str] | None = None
    cover_image_url: str | None = Field(default=None, max_length=500)
    author_name: str | None = Field(default=None, max_length=120)
    status: ArticleStatus | None = None
    is_featured: bool | None = None
    is_bridge_series: bool | None = None
    reference_ids: list[int] | None = None


class ArticleSummaryOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    slug: str
    title: str
    system_type: SystemType
    category: ArticleCategory
    summary: str
    content_html: str
    cover_image_url: str | None = None
    author_name: str
    status: ArticleStatus
    is_featured: bool
    is_bridge_series: bool
    published_at: datetime | None = None
    created_at: datetime
    updated_at: datetime
    reference_count: int = 0


class ArticleDetailOut(ArticleSummaryOut):
    key_takeaways: list[str] = Field(default_factory=list)
    references: list[ReferenceOut] = Field(default_factory=list)


class PaginatedArticlesOut(BaseModel):
    items: list[ArticleSummaryOut]
    total: int
    page: int
    page_size: int
    total_pages: int


class GlossaryTermOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    term: str
    slug: str
    sanskrit_or_origin: str | None = None
    system_type: SystemType
    definition: str


class MoonPhaseOut(BaseModel):
    name: str
    illumination_pct: int
    age_days: float
    glyph: str
    vedic_paksha: str
    guidance: str


class SkyTransitNoteOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    headline: str
    detail: str
    system_type: SystemType
    badge: str
    updated_at: datetime


class SkyTransitNoteUpdate(BaseModel):
    headline: str = Field(..., min_length=1, max_length=160)
    detail: str = Field(default="")
    system_type: SystemType = SystemType.BOTH
    badge: str = Field(default="Active Transit", max_length=40)


class SkySnapshotOut(BaseModel):
    date: str
    moon: MoonPhaseOut
    highlights: list[SkyTransitNoteOut]


class MediaUploadOut(BaseModel):
    url: str
    filename: str
    content_type: str
