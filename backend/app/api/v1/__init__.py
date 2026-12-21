from fastapi import APIRouter

from app.api.v1 import admin, articles, auth, extras, references

api_router = APIRouter()
api_router.include_router(auth.router)
api_router.include_router(articles.router)
api_router.include_router(references.router)
api_router.include_router(extras.router)
api_router.include_router(admin.router)
