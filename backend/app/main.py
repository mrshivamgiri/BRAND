from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import get_settings
from app.auth.routes import router as auth_router

settings = get_settings()
app = FastAPI(title=settings.app_name, debug=settings.debug)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.frontend_url, "http://localhost:5173", "http://localhost:3001"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)


@app.get("/health")
def health():
    return {"status": "ok"}


# Placeholder routers (implement per master prompt)
# app.include_router(user_router, prefix="/user")
# app.include_router(templates_router, prefix="/templates")
# app.include_router(wallet_router, prefix="/wallet")
# app.include_router(referral_router, prefix="/referral")
# app.include_router(designer_router, prefix="/designer")
# app.include_router(admin_router, prefix="/admin")
