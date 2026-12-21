import enum


class SystemType(str, enum.Enum):
    VEDIC = "VEDIC"
    WESTERN = "WESTERN"
    BOTH = "BOTH"


class ReferenceCategory(str, enum.Enum):
    BOOK = "BOOK"
    SCRIPTURE = "SCRIPTURE"
    TOOL = "TOOL"
    LINK = "LINK"


class ArticleStatus(str, enum.Enum):
    DRAFT = "DRAFT"
    PUBLISHED = "PUBLISHED"


class ArticleCategory(str, enum.Enum):
    BASICS = "BASICS"
    PLANETS_HOUSES = "PLANETS_HOUSES"
    TRANSITS = "TRANSITS"
    MYTHOLOGY = "MYTHOLOGY"
    COMPARATIVE = "COMPARATIVE"
    GUIDES = "GUIDES"
