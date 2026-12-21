# Sol & Luna — Dual-System Astrology Journal

A full-stack **Vedic (Jyotish) & Western Astrology** blog built with **Angular 19 (SSR)** and **FastAPI (Python)**, following the architecture in `Astrology Blog Planning.pdf` and styled with the **Sol & Luna** design migrated from the Figma `code/` export.

Separates **content creation** (a calm, document-style `/admin` Author Desk for non-technical writing) from **engineering & deployment** (clean monorepo, typed models, automated reference linking, and Docker support).

---

## Key Features

- **Dual-System Clarity**: Every article and reference is badged as `VEDIC`, `WESTERN`, or `BOTH` / Comparative.
- **Automated References & Links Hub**: Reusable `references` linked via a many-to-many relationship (`article_references`) automatically appear in:
  - the **Sources & Further Reading** box at the bottom of each article, and
  - the searchable, filterable `/references` directory with live citation counts.
- **Homepage Blueprint**: Hero banner + author snippet, live **Current Sky** widget (computed Moon phase + editable transit notes), Featured **Bridge Series**, filterable article feed (`All`, `Vedic`, `Western`, `Comparative`, `Transits`), topic cards, and References preview.
- **A–Z Glossary (`/glossary`)**: Plain-language dictionary covering Sanskrit and Western terms.
- **Author Desk (`/admin`)**: JWT-protected, lazy-loaded editor with:
  - Clean formatting toolbar (`H2`, `H3`, `B`, `I`, lists, quotes, links)
  - Live **Preview Layout** toggle
  - Searchable **Reference Picker** + inline **+ Add New Reference**
  - Cover image upload or built-in celestial SVG covers
  - **Draft vs. Publish** workflow
- **Page- & Shared-Scoped Assets**: Static UI SVGs live inside `src/app/shared/assets/` and `src/app/pages/<page>/assets/` (bundled via a single glob rule in `angular.json`), while dynamic uploaded media is served by FastAPI from `/media/`.

---

## Quick Start (Local Development)

### 1. Start the FastAPI Backend

```powershell
Set-Location backend
.\.venv\Scripts\Activate.ps1
# Optional: copy .env.example to .env to customize credentials or PostgreSQL URL
uvicorn app.main:app --reload --port 8000
```

- API runs at: `http://localhost:8000`
- Interactive Swagger docs: `http://localhost:8000/docs`
- On first startup, SQLite (`backend/astrology.db`) is automatically created and seeded with:
  - Admin user: **`admin`** / **`admin123`** *(change in `backend/.env` before production!)*
  - 6 starter articles (5 published + 1 draft)
  - 13 classical texts, books, chart calculators, and astronomy links
  - 12 glossary terms & 3 sky highlights

### 2. Start the Angular SSR Frontend

In a second PowerShell terminal:

```powershell
Set-Location frontend
npm start
```

- Public blog: `http://localhost:4200`
- References hub: `http://localhost:4200/references`
- Glossary: `http://localhost:4200/glossary`
- Author Desk (Admin): `http://localhost:4200/admin`

### 3. Run Tests & Production Build

```powershell
# Backend tests (pytest)
Set-Location backend
.\.venv\Scripts\pytest.exe -v

# Frontend SSR production build
Set-Location frontend
npm run build
```

---

## Project Structure

```text
Astrology/
├── frontend/
│   ├── angular.json              # Single glob rule bundling all **/assets/**/*
│   ├── tsconfig.json             # @shared/* path alias
│   └── src/app/
│       ├── shared/
│       │   ├── assets/           # Site-wide SVG icons, cover art, shared-assets.ts
│       │   ├── components/       # navbar, footer, article-card, system-badge, reference-box
│       │   ├── directives/       # external-link, fallback-image
│       │   ├── guards/           # auth.guard.ts
│       │   ├── models/           # article.model.ts, reference.model.ts
│       │   ├── pipes/            # reading-time.pipe.ts
│       │   └── services/         # auth, article, reference, sky, seo, auth.interceptor
│       └── pages/
│           ├── home/             # + assets/hero-sky.svg & home.assets.ts
│           ├── article-detail/
│           ├── references/       # + assets/scripture-icon.svg & references.assets.ts
│           ├── glossary/
│           ├── about/            # + assets/author-portrait.svg & about.assets.ts
│           └── admin/            # admin-login, admin-dashboard, article-editor
├── backend/
│   ├── app/
│   │   ├── api/v1/               # auth, articles, references, extras, admin
│   │   ├── core/                 # config, database, security (bcrypt + JWT)
│   │   ├── models/               # SQLAlchemy models + M2M article_references
│   │   ├── schemas/              # Pydantic request/response schemas
│   │   └── services/             # moon phase calculator, slugify, seed data
│   ├── alembic/                  # Migration configuration for PostgreSQL
│   ├── tests/                    # pytest API tests
│   └── requirements.txt
└── docker/
    ├── docker-compose.yml        # PostgreSQL + FastAPI + Angular SSR
    ├── Dockerfile.backend
    └── Dockerfile.frontend
```

---

## Docker (PostgreSQL Production Setup)

```powershell
Set-Location docker
docker compose up --build
```
