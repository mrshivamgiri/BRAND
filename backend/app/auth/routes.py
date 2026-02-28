from fastapi import APIRouter, HTTPException, Depends
from fastapi.responses import RedirectResponse
from pydantic import BaseModel
import httpx
from app.core.config import get_settings
from app.core.security import create_access_token, create_refresh_token, decode_token

router = APIRouter(prefix="/auth", tags=["auth"])


class GoogleCallbackQuery(BaseModel):
    code: str
    state: str | None = None


@router.get("/google")
async def google_login():
    settings = get_settings()
    if not settings.google_client_id:
        raise HTTPException(503, "Google OAuth not configured (GOOGLE_CLIENT_ID)")
    base = "https://accounts.google.com/o/oauth2/v2/auth"
    params = (
        f"?client_id={settings.google_client_id}"
        f"&redirect_uri={settings.google_redirect_uri}"
        "&response_type=code"
        "&scope=openid email profile"
        "&access_type=offline"
        "&prompt=select_account"
    )
    return RedirectResponse(url=base + params)


@router.get("/google/callback")
async def google_callback(code: str):
    settings = get_settings()
    async with httpx.AsyncClient() as client:
        r = await client.post(
            "https://oauth2.googleapis.com/token",
            data={
                "code": code,
                "client_id": settings.google_client_id,
                "client_secret": settings.google_client_secret,
                "redirect_uri": settings.google_redirect_uri,
                "grant_type": "authorization_code",
            },
            headers={"Content-Type": "application/x-www-form-urlencoded"},
        )
    if r.status_code != 200:
        raise HTTPException(401, "Google token exchange failed")

    data = r.json()
    access = data.get("access_token")
    if not access:
        raise HTTPException(401, "No access token from Google")

    async with httpx.AsyncClient() as client:
        user_r = await client.get(
            "https://www.googleapis.com/oauth2/v2/userinfo",
            headers={"Authorization": f"Bearer {access}"},
        )
    if user_r.status_code != 200:
        raise HTTPException(401, "Failed to fetch user info")

    user_info = user_r.json()
    email = user_info.get("email")
    name = user_info.get("name") or user_info.get("email", "").split("@")[0]

    # TODO: upsert user in DB (users table), get user id
    # For now return JWT with email as sub; replace with user id when DB is wired
    sub = email or "unknown"
    access_token = create_access_token(sub, extra={"email": email, "name": name})
    refresh_token = create_refresh_token(sub)

    redirect = f"{settings.frontend_url}/auth/callback?access_token={access_token}&refresh_token={refresh_token}"
    return RedirectResponse(url=redirect)
