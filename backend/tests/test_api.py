import os
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

TEST_DB_PATH = Path("./test_astrology.db")
os.environ["DATABASE_URL"] = f"sqlite:///{TEST_DB_PATH.as_posix()}"

from app.main import app  # noqa: E402


@pytest.fixture(scope="module")
def client():
    if TEST_DB_PATH.exists():
        TEST_DB_PATH.unlink()
    with TestClient(app) as c:
        yield c
    if TEST_DB_PATH.exists():
        try:
            TEST_DB_PATH.unlink()
        except PermissionError:
            pass


def _auth_header(client: TestClient) -> dict[str, str]:
    resp = client.post(
        "/api/v1/auth/login",
        json={"username": os.environ.get("ADMIN_USERNAME", "admin"), "password": os.environ.get("ADMIN_PASSWORD", "admin123")},
    )
    assert resp.status_code == 200, resp.text
    token = resp.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


def test_health(client: TestClient):
    resp = client.get("/health")
    assert resp.status_code == 200
    assert resp.json()["status"] == "ok"


def test_public_articles_seeded_and_filterable(client: TestClient):
    resp = client.get("/api/v1/articles")
    assert resp.status_code == 200
    data = resp.json()
    assert data["total"] == 5  # 5 published, 1 draft seeded
    assert all(item["status"] == "PUBLISHED" for item in data["items"])

    vedic = client.get("/api/v1/articles?system=VEDIC").json()
    assert vedic["total"] >= 1
    assert all(item["system_type"] == "VEDIC" for item in vedic["items"])


def test_article_detail_includes_references(client: TestClient):
    resp = client.get("/api/v1/articles/sidereal-vs-tropical-why-your-sign-changes")
    assert resp.status_code == 200
    article = resp.json()
    assert len(article["references"]) >= 3
    assert len(article["key_takeaways"]) >= 3


def test_references_and_glossary_and_sky(client: TestClient):
    refs = client.get("/api/v1/references?category=TOOL").json()
    assert any("Astro-Seek" in r["title"] for r in refs)
    assert all(r["category"] == "TOOL" for r in refs)

    glossary = client.get("/api/v1/glossary?q=dasha").json()
    assert len(glossary) >= 1

    sky = client.get("/api/v1/sky-snapshot").json()
    assert "moon" in sky and 0 <= sky["moon"]["illumination_pct"] <= 100
    assert len(sky["highlights"]) >= 1


def test_admin_requires_auth(client: TestClient):
    resp = client.get("/api/v1/admin/articles")
    assert resp.status_code == 401


def test_admin_crud_article_and_reference(client: TestClient):
    headers = _auth_header(client)

    # Create a new reference
    ref_resp = client.post(
        "/api/v1/admin/references",
        headers=headers,
        json={
            "title": "Surya Siddhanta",
            "author_or_source": "Classical Indian Astronomy",
            "category": "SCRIPTURE",
            "system_type": "VEDIC",
            "notes": "Ancient treatise on planetary motion and eclipses.",
        },
    )
    assert ref_resp.status_code == 201
    ref_id = ref_resp.json()["id"]

    # Create a draft article linked to the reference
    create_resp = client.post(
        "/api/v1/admin/articles",
        headers=headers,
        json={
            "title": "Understanding Eclipses in Jyotish",
            "system_type": "VEDIC",
            "category": "TRANSITS",
            "summary": "A calm look at Rahu, Ketu, and solar/lunar eclipses.",
            "content_html": "<p>Eclipses illuminate the nodal axis.</p>",
            "key_takeaways": ["Rahu and Ketu are the lunar nodes."],
            "status": "DRAFT",
            "reference_ids": [ref_id],
        },
    )
    assert create_resp.status_code == 201
    created = create_resp.json()
    assert created["status"] == "DRAFT"
    assert len(created["references"]) == 1

    # Draft should not appear publicly
    assert client.get(f"/api/v1/articles/{created['slug']}").status_code == 404

    # Publish article
    pub_resp = client.put(
        f"/api/v1/admin/articles/{created['id']}",
        headers=headers,
        json={"status": "PUBLISHED"},
    )
    assert pub_resp.status_code == 200
    assert pub_resp.json()["status"] == "PUBLISHED"
    assert client.get(f"/api/v1/articles/{created['slug']}").status_code == 200

    # Clean up
    assert client.delete(f"/api/v1/admin/articles/{created['id']}", headers=headers).status_code == 204
    assert client.delete(f"/api/v1/admin/references/{ref_id}", headers=headers).status_code == 204
