# SnapLedger

Personal & freelance finance tracker with invoicing, visual cash-flow analytics, and applied-AI Smart Parse with human-in-the-loop review.

![Next.js](https://img.shields.io/badge/Next.js-16.5-000000?logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19.3-61DAFB?logo=react&logoColor=000000)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.3-06B6D4?logo=tailwindcss&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-0.168-009688?logo=fastapi&logoColor=white)
![SQLModel](https://img.shields.io/badge/SQLModel-0.0.51-4F46E5)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Neon-4169E1?logo=postgresql&logoColor=white)
![Zod](https://img.shields.io/badge/Zod-4.6-3E67B1?logo=zod&logoColor=white)
![Recharts](https://img.shields.io/badge/Recharts-3.11-22B5BF)
![GitHub Actions](https://img.shields.io/badge/GitHub_Actions-CI-2088FF?logo=githubactions&logoColor=white)
![Vercel](https://img.shields.io/badge/Frontend-Vercel-000000?logo=vercel&logoColor=white)
![Render](https://img.shields.io/badge/Backend-Render-46E3B7?logo=render&logoColor=000000)

## Live Demo

- **Frontend (Vercel):** https://snapledger-chi.vercel.app/
- **Backend API (Render):** https://snapledger-api-wwda.onrender.com/ ([Docs](https://snapledger-api-wwda.onrender.com/docs) · [Health](https://snapledger-api-wwda.onrender.com/health))

## Overview

SnapLedger is a full-stack web application built with a **Next.js App Router** frontend and a **FastAPI + SQLModel** backend backed by **PostgreSQL**. It brings together income/expense tracking, client invoicing with printable PDF previews, a Recharts financial dashboard, customizable categories and monthly budgets, and an AI-assisted transaction parser that extracts structured entries from bank/UPI SMS text or uploaded receipts for human verification before saving.

## Key Features

### Screens & Routes (`frontend/src/app/`)

| Route | Screen | What It Does |
| --- | --- | --- |
| `/` | **Dashboard** | KPI cards (Total Income, Total Expenses, Net Cash Flow, Pending Invoices), 6-month Cash Flow Trend grouped bar chart, Spending by Category donut chart, Invoice Snapshot, and Recent Transactions list. |
| `/transactions` | **Transactions** | Server-paginated ledger with search, category filter, `All \| Expense \| Income` toggle, date range filter (`All time`, current/last month, last 90 days), client-side CSV export, create/edit slide-over drawer, and confirmation dialog on delete. |
| `/invoices` | **Invoices** | Status summary strip, filter tabs (`All`, `Draft`, `Sent`, `Paid`, `Overdue`), search, pagination, dynamic line-item form drawer with GST/tax calculation, printable invoice preview (`window.print()`), CSV export, and confirmation dialog on delete. |
| `/smart-parse` | **AI Smart Parse** | Paste bank/UPI SMS text or upload a receipt (`image/*`, `application/pdf`, `text/plain`, up to 10 MB), review the extracted draft with a color-coded confidence badge, save as verified or draft, and approve queued drafts via one-click **Verify**. |
| `/settings` | **Settings** | Tabbed view for **Profile** (display name, avatar upload/replace/remove menu, **Sign out** button on desktop & mobile, API-synced default currency, CSV data exports), **Categories** (custom CRUD with color presets + native color picker; auto-seeds 6 defaults per user), and **Monthly Budget** (limit editor with live spend progress bar). |
| `/login`, `/register` & `/verify-email` | **Authentication** | Password + Brevo email OTP verification flow (6-digit code, 10-minute expiry, 5-attempt lockout, 60-second resend cooldown) with Zod validation and a clean sidebar-free layout. |
| `*` | **Custom 404** | Theme-aware Not Found page with navigation back to Dashboard, Transactions, and AI Smart Parse. |

### Applied-AI Smart Parse Flow

1. **Input:** Accepts raw SMS/text (`POST /api/v1/smart-parse/text`) or uploaded receipts (`POST /api/v1/smart-parse/receipt`, max 10 MB).
2. **Extraction:** Uses **Google Gemini** (`gemini-2.5-flash` by default) when `AI_API_KEY` is configured, passing the user's real PostgreSQL categories into the prompt. When `AI_API_KEY` is unset (or extraction fails), it falls back to deterministic regex and merchant-keyword heuristics so the flow works locally without external credentials.
3. **Human-in-the-Loop (HITL):** Returns a structured `SmartParseDraft` with `ai_confidence` (`0.0–1.0`) and `source` (`sms_ai` or `receipt_ai`). Users can edit any field before saving as **verified** (`is_verified: true`) or **draft** (`is_verified: false`), which surfaces in the Pending AI Review queue and sidebar badge.

### UI & Code Quality Highlights

- **Light / Dark Theme & Pinned Layout:** Class-based Tailwind v4 dark mode (`@custom-variant dark`) with semantic CSS variables, `ThemeProvider`, and a sidebar Sun/Moon toggle persisted in `localStorage`. On desktop, the sidebar and page headers stay pinned so only route content scrolls.
- **No Magic Values:** UI copy, API configs, and navigation live in `frontend/src/lib/constants/`; numeric constants use the shared `NumberValues` enum (`frontend/src/lib/constants/numbers.ts`).
- **JWT + Email OTP Auth:** Both register and login send a 6-digit OTP via Brevo (logged as `[DEV OTP]` when `BREVO_API_KEY` is unset); protected FastAPI routes derive `user_id` from the verified Bearer token (`Authorization: Bearer <token>`), and the frontend API wrapper redirects to `/login` on `401`.

## Architecture & Folder Structure

```mermaid
flowchart LR
  FE["Next.js 16 + Zod + Recharts\n(Vercel)"] -->|REST + JWT Bearer| BE["FastAPI + SQLModel\n(Render)"]
  BE -->|SQLAlchemy / Alembic| DB[("PostgreSQL\n(Neon-compatible)")]
  BE -.->|Optional AI_API_KEY| AI["Google Gemini API\n(gemini-2.5-flash)"]
  BE -.->|Optional BREVO_API_KEY| MAIL["Brevo Transactional Email\n(OTP Verification)"]
```

```text
snapledger/
├── .github/
│   └── workflows/
│       ├── ci-backend.yml        # Ruff lint/format & pytest (Python 3.12)
│       └── ci-frontend.yml       # ESLint, typegen, tsc, Jest & Next.js build (Node 20)
├── .husky/
│   ├── commit-msg                # Commitlint (Conventional Commits)
│   └── pre-commit                # lint-staged (Prettier/ESLint & Ruff)
├── backend/
│   ├── alembic/                  # Database migrations (6 revisions)
│   ├── app/
│   │   ├── core/                 # Config, database session, JWT security & deps
│   │   ├── models/               # User, EmailOTP, Transaction, Invoice, Category
│   │   ├── routers/              # auth, transactions, invoices, categories, settings, smart_parse
│   │   ├── schemas/              # Pydantic request/response schemas
│   │   ├── services/             # email.py (Brevo OTP), smart_parse.py (Gemini + regex fallback)
│   │   └── main.py               # FastAPI app, CORS, router mounting & /health
│   ├── tests/                    # pytest suite (27 tests, in-memory SQLite)
│   ├── .env.example
│   ├── alembic.ini
│   ├── pyproject.toml
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── app/                  # App Router pages (/, transactions, invoices, smart-parse, settings, login, register, verify-email, not-found)
│   │   ├── components/           # auth, dashboard, invoices, layout, settings, smart-parse, theme, transactions, ui
│   │   └── lib/                  # api.ts, constants/, hooks/, schemas/ (Zod), services/, utils/
│   ├── eslint.config.mjs
│   ├── jest.config.ts
│   ├── jest.setup.ts
│   ├── next.config.ts
│   ├── package.json
│   └── tsconfig.json
├── commitlint.config.mjs
└── package.json                  # Husky & lint-staged config
```

## API Endpoints Reference

All API routes are mounted under `/api/v1` in `backend/app/main.py` except `/health`. Protected routes require `Authorization: Bearer <token>`.

| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/health` | Public | Verifies API availability and database connectivity (`SELECT 1`). |
| `POST` | `/api/v1/auth/register` | Public | Register a new unverified user, store hashed 6-digit OTP, and send verification email (`201`). |
| `POST` | `/api/v1/auth/login` | Public | Verify email/password, send a fresh 6-digit OTP email, and require verification before issuing a JWT. |
| `POST` | `/api/v1/auth/verify-otp` | Public | Verify 6-digit OTP (10m expiry, 5-attempt limit), mark user verified, delete OTPs, and return JWT `TokenResponse`. |
| `POST` | `/api/v1/auth/resend-otp` | Public | Resend a new 6-digit OTP email (enforces 60-second cooldown → `429`). |
| `GET` | `/api/v1/auth/me` | Required | Return the authenticated user profile. |
| `GET` | `/api/v1/transactions/` | Required | List transactions with filters (`search`, `category`, `type`, `source`, `date_from`, `date_to`, `limit`, `offset`). |
| `POST` | `/api/v1/transactions/` | Required | Create a new transaction (`201`). |
| `GET` | `/api/v1/transactions/{transaction_id}` | Required | Fetch a single transaction by UUID. |
| `PATCH` | `/api/v1/transactions/{transaction_id}` | Required | Partially update a transaction (e.g., edit fields or mark `is_verified`). |
| `DELETE` | `/api/v1/transactions/{transaction_id}` | Required | Delete a transaction (`204`). |
| `GET` | `/api/v1/invoices/` | Required | List invoices with filters (`status`, `search`, `limit`, `offset`). |
| `POST` | `/api/v1/invoices/` | Required | Create a new invoice (`201`; `409` on duplicate invoice number). |
| `GET` | `/api/v1/invoices/{invoice_id}` | Required | Fetch a single invoice by UUID. |
| `PATCH` | `/api/v1/invoices/{invoice_id}` | Required | Partially update an invoice (`409` on duplicate invoice number). |
| `DELETE` | `/api/v1/invoices/{invoice_id}` | Required | Delete an invoice (`204`). |
| `GET` | `/api/v1/categories/` | Required | List user categories (auto-seeds 6 default categories on first call). |
| `POST` | `/api/v1/categories/` | Required | Create a custom category (`201`). |
| `PATCH` | `/api/v1/categories/{category_id}` | Required | Update category name, type, or hex color. |
| `DELETE` | `/api/v1/categories/{category_id}` | Required | Delete a category (`204`). |
| `GET` | `/api/v1/settings/` | Required | Get user settings (`name`, `email`, `avatar_url`, `default_currency`, `monthly_budget`, `current_month_spend`). |
| `PATCH` | `/api/v1/settings/` | Required | Update user `name`, `default_currency`, or `monthly_budget`. |
| `POST` | `/api/v1/settings/avatar` | Required | Upload a PNG, JPG, or WEBP profile picture (max 2 MB) stored in PostgreSQL. |
| `DELETE` | `/api/v1/settings/avatar` | Required | Remove the authenticated user's profile picture. |
| `POST` | `/api/v1/smart-parse/text` | Required | Extract a `SmartParseDraft` from SMS, UPI alert, or receipt text. |
| `POST` | `/api/v1/smart-parse/receipt` | Required | Upload an image, PDF, or plain-text receipt (max 10 MB) and extract a `SmartParseDraft`. |

## Environment Variables

### Backend (`backend/.env`)

Defined in `backend/app/core/config.py` (template in `backend/.env.example`):

| Variable | Status | Default | Purpose |
| --- | --- | --- | --- |
| `DATABASE_URL` | Required | — | PostgreSQL connection string (e.g., local Postgres or Neon). |
| `ENVIRONMENT` | Optional | `development` | Runtime mode (`development` or `production`). In `production`/`prod`, startup fails if `JWT_SECRET_KEY` is blank or uses the default dev value. |
| `CORS_ORIGINS` | Optional | `http://localhost:3000` | Comma-separated list of allowed frontend origins. |
| `JWT_SECRET_KEY` | Recommended | Dev fallback string | Secret key used to sign JWT access tokens. Always override in production. |
| `JWT_ALGORITHM` | Optional | `HS256` | JWT signing algorithm. |
| `JWT_EXPIRE_MINUTES` | Optional | `10080` (7 days) | Access token lifetime in minutes. |
| `AI_API_KEY` | Optional | `None` | Google Gemini API key for Smart Parse LLM extraction; falls back to regex heuristics if unset. |
| `AI_MODEL` | Optional | `gemini-2.5-flash` | Gemini model name used by Smart Parse. |
| `BREVO_API_KEY` | Optional | `None` | Brevo v3 API key (Restricted → Transactional email: All). If unset, OTPs are logged as `[DEV OTP]` instead of sending email. |
| `BREVO_SENDER_EMAIL` | Optional | `no-reply@snapledger.local` | Verified sender email address in Brevo. |
| `BREVO_SENDER_NAME` | Optional | `SnapLedger` | Display name for outgoing OTP emails. |
| `BREVO_OTP_TEMPLATE_ID` | Optional | `None` | Brevo Dynamic Template ID (`params: user_name, otp_code, expires_in`). Falls back to inline HTML if unset. |

### Frontend (`frontend/.env.local`)

Referenced in `frontend/src/lib/constants/api.ts`:

| Variable | Status | Default | Purpose |
| --- | --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | Optional | `http://127.0.0.1:8000` | Base URL of the FastAPI backend API. |

## Local Development Setup

### Prerequisites

- **Python 3.12+**
- **Node.js 20+** and `npm`
- **PostgreSQL** (local instance or a hosted Neon database)

### 1. Backend (`backend/`)

```bash
cd backend
python -m venv .venv
```

Activate the virtual environment:

- **Windows (PowerShell):**
  ```powershell
  .venv\Scripts\Activate.ps1
  ```
- **macOS / Linux:**
  ```bash
  source .venv/bin/activate
  ```

Install dependencies, configure environment variables, run migrations, and start the server:

```bash
pip install -r requirements.txt
# Copy .env.example to .env and set DATABASE_URL (and optionally JWT_SECRET_KEY, AI_API_KEY)
alembic upgrade head
uvicorn app.main:app --reload
```

- API base URL: `http://127.0.0.1:8000`
- Interactive OpenAPI docs: `http://127.0.0.1:8000/docs`
- Health check: `http://127.0.0.1:8000/health`

### 2. Frontend (`frontend/`)

In a separate terminal:

```bash
cd frontend
npm install
# Optional: create .env.local with NEXT_PUBLIC_API_URL=http://127.0.0.1:8000
npm run dev
```

Open `http://localhost:3000` in your browser.

### 3. Code Quality & CI Checks

**Backend** (from `backend/`):

```bash
python -m ruff check .
python -m ruff format --check .
python -m pytest
```

**Frontend** (from `frontend/`):

```bash
npm run lint
npx next typegen
npx tsc --noEmit
npm run test:ci
npm run build
```

## CI/CD & Branch Workflow

- **Pull Request Workflow:** Changes are validated via GitHub Actions on pushes and pull requests targeting `main`:
  - [`ci-backend.yml`](.github/workflows/ci-backend.yml) — Triggers on `backend/**` changes; installs `requirements.txt` on Python 3.12 and runs `ruff check .`, `ruff format --check .`, and `python -m pytest` (27 tests).
  - [`ci-frontend.yml`](.github/workflows/ci-frontend.yml) — Triggers on `frontend/**` changes; runs `npm ci`, `npm run lint`, `npx next typegen`, `npx tsc --noEmit`, `npm run test:ci` (33 suites / 122 tests), and `npm run build` on Node 20.
- **Git Hooks (Root `package.json` + `.husky/`):**
  - `pre-commit` runs `lint-staged` (Prettier + ESLint on `frontend/**/*.{ts,tsx}`, Ruff check/format on `backend/**/*.py`).
  - `commit-msg` enforces [Conventional Commits](https://www.conventionalcommits.org/) via `commitlint`.

## Roadmap / Future Enhancements

- Move profile avatar storage from PostgreSQL base64 data URLs to object storage (e.g., Cloudflare R2, S3, or Cloudinary).
- Add Playwright end-to-end tests covering full browser auth, dashboard, and invoice flows.
