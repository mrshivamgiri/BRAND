# Social Media Brand Automation Platform — Master Spec

## Tech stack (mandatory)

| Layer | Choice |
|-------|--------|
| Frontend | HTML5, CSS3 (Tailwind), Vanilla JS (ES6+), mobile-first |
| Backend | FastAPI (Python), PostgreSQL (SQLAlchemy ORM), JWT |
| Storage | Local dev; S3-compatible abstraction for production |
| Image | Pillow (PIL) |
| Jobs | APScheduler / Celery |
| Payments | Razorpay / Stripe (sandbox) |
| Auth | Google OAuth2 |
| Notifications | Email (SMTP); push (FCM) ready |

---

## System modules

### A. User application (web)

1. **Authentication** — Google Sign-In, JWT access + refresh, secure session
2. **User profile** — Business name, brand logo (PNG/SVG), contact (phone, email, website); DB + file storage; editable
3. **Dashboard** — Credit balance, recent designs, referral stats, birthday alerts
4. **Template gallery** — Admin-approved templates; filter by category (Festival, Birthday, Offer, Quote); preview
5. **Auto branding engine** — On template select: fetch logo + text, read template coordinates, auto-merge, preview
6. **Mini editor** — Move/resize logo and text, change text size; live preview (Canvas API)
7. **Wallet & credits** — Credit packs (5/20/50), payment gateway; 1 credit = 1 export; no reuse without deduction
8. **Export & sharing** — Download branded image; share (WhatsApp/Instagram); watermark if unpaid

### B. Designer portal (web)

1. **Designer auth** — Email + password, role-based access
2. **Template upload** — PNG/SVG, category, resolution validation
3. **Coordinate mapper** — Interactive canvas: logo (X,Y,width,height), text (X,Y,font size,max length); save as JSON
4. **Template status** — Pending / Approved / Rejected (with admin feedback)

### C. Admin panel (web)

1. **Admin auth** — Strict RBAC
2. **Template moderation** — View, preview with dummy data, approve/reject, feedback to designer
3. **User management** — List users, add/remove credits, suspend
4. **Referral monitoring** — Referral tree, fraud (self-referrals, loops)
5. **Analytics** — Total users, revenue, top templates, daily exports

---

## Referral & birthday engine

- **Referral:** Unique code per user; referrer gets bonus on signup; abuse prevention
- **Birthday:** Users add DOB; daily cron notifies referrer: “It’s Rahul’s birthday — send a branded wish”

---

## Database (PostgreSQL, minimum tables)

- `users`, `profiles`, `designers`, `templates`, `template_coordinates`, `credits`, `transactions`, `referrals`, `birthday_logs`, `admin_actions`
- UUID PKs; indexes on `user_id`, `template_id`; foreign keys

---

## API (FastAPI)

- `/auth/google`, `/auth/google/callback`
- `/user/profile`
- `/templates/list`, `/templates/generate-preview`, `/templates/export`
- `/wallet/buy`
- `/referral/apply`
- `/designer/upload`
- `/admin/approve-template`
- Pydantic validation, rate limiting, error handling

---

## Project structure

```
backend/
  app/
    auth/       # Google OAuth2, JWT
    users/      # Profile, dashboard
    templates/  # Gallery, preview, export
    payments/   # Wallet, Razorpay/Stripe
    referrals/  # Codes, bonus, fraud
    admin/      # Moderation, users, analytics
    scheduler/  # Birthday cron, jobs
    core/       # Config, security
    main.py
frontend/
  user/         # Vanilla JS user app
  designer/     # Designer portal
  admin/        # Admin panel
```

---

## Non‑negotiable

- No hardcoded secrets; env-based config
- Secure file uploads
- Scalable structure
- Clean, readable code

---

## Current repo alignment

- **Existing app (React + Express + SQLite + Firebase):** Kept for quick iteration; Google Sign-In fixed (pendingRole ref, errors).
- **New backend (`backend/`):** FastAPI skeleton with Google OAuth2 + JWT, config, and module stubs. Wire PostgreSQL and implement endpoints per this spec.
- **Frontend:** Master spec asks for Vanilla JS; current UI is React. Either add `frontend/user`, `frontend/designer`, `frontend/admin` in Vanilla JS or migrate React app into this structure and align APIs.
