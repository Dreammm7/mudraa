# Mudra

## Project Overview

Mudra is a peer-to-peer fund transfer and audit log system. The application enables registered users to transfer funds to each other using human-friendly usernames while maintaining an immutable, append-only transaction audit log. The implementation prioritizes transactional integrity, consistency, and a clear separation between internal identifiers and public-facing identity.

Engineering focus
- Atomic transactions: transfers (debit + credit + audit record) are executed inside a single database transaction.
- Immutable audit logs: every transfer produces an append-only audit record for traceability and compliance.
- Identity separation: internal UUIDs are used for internal references; public usernames and display names are used in the UI. UUIDs must never be displayed in normal UI flows.

---

## Features

- User registration with an automatic initial balance of **$500**
- Human-friendly, unique username generation
- Username-based fund transfers (no need to exchange UUIDs)
- Atomic ACID-compliant transfers with row-level locking
- Immutable, append-only audit log for every transaction
- Separation of identity concerns:
  - **User ID** (internal, UUID)
  - **Username** (public, unique)
  - **Display name** (UI-only)
- Input validation and balance checking to prevent overdrafts
- Token-based authentication for protected endpoints

---

## Design Decisions

### User identity model
- **User ID (UUID)** — Primary key for records and internal references; may be returned at login for session setup but must not be shown in normal UI views.
- **Username (unique, public)** — Human-friendly identifier used for transfers and lookups.
- **Display name (non-unique, UI-only)** — Shown in the UI for readability.

Rationale: This separation prevents accidental exposure of internal identifiers and enables safer, user-friendly interactions.

### Transaction atomicity
- All transfers occur inside a single database transaction boundary.
- The implementation locks affected balance rows to prevent race conditions and concurrent overdrafts.
- If validation or insertion of the audit record fails, the transaction is rolled back.

Rationale: Guarantees data consistency and prevents partial updates.

### Audit logging approach
- Each successful transfer appends an immutable audit record containing timestamp, transaction id, payer/payee (user id and username), amount, and an optional note.
- Audit entries are append-only and cannot be modified or deleted via API.

Rationale: Provides a tamper-resistant trail for reconciliation and forensic analysis.

---

## Technology Stack

- Frontend
  - React (Vite), functional components and hooks
- Backend
  - Python, FastAPI
  - SQLAlchemy (ORM)
- Database
  - PostgreSQL (Supabase-compatible)
- Deployment
  - Frontend: Vercel
  - Backend: Render

---

## Project Structure

```
.
├── API_REFERENCE.md
├── README.md
├── SETUP.md
├── USERNAME_MIGRATION_GUIDE.md
├── backend/
│   ├── main.py
│   ├── README.md
│   └── requirements.txt
├── database/
│   ├── schema.sql
│   └── migration_add_username.sql
└── frontend/
    ├── package.json
    ├── bun.lockb
    └── src/
        ├── App.tsx
        ├── main.tsx
        └── components/
```

Notes:
- Database DDL and migrations are in `database/`.
- Backend entrypoint: `backend/main.py`.
- Frontend source: `frontend/src/`.

---

## Setup / Run Instructions

Prerequisites
- Python 3.11+ (recommended)
- Node.js 18+ (or compatible package manager)
- PostgreSQL 13+ (local or hosted via Supabase)
- Git

> Keep secrets in environment variables and never commit them to source control. Use `.env` locally and ensure `.gitignore` contains it.

### Backend (local)

1. Open a terminal and navigate to the backend folder:

```bash
cd backend
```

2. Create and activate a virtual environment

Windows (PowerShell):
```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
```
macOS / Linux:
```bash
python -m venv .venv
source .venv/bin/activate
```

3. Install dependencies

```bash
pip install -r requirements.txt
```

4. Environment variables (create `backend/.env` or set in your environment):
```
DATABASE_URL=postgres://<db_user>:<db_password>@<db_host>:5432/mudra_db
SECRET_KEY=<a-secure-random-string>
SUPABASE_URL=https://<supabase-project-ref>.supabase.co
SUPABASE_KEY=<supabase-service-key-or-api-key>
API_HOST=127.0.0.1
API_PORT=8000
```

5. Initialize the database

```bash
psql "$DATABASE_URL" -f ../database/schema.sql
psql "$DATABASE_URL" -f ../database/migration_add_username.sql
```

6. Start the backend server (development):

```bash
uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

Backend available at: `http://127.0.0.1:8000`

### Frontend (local)

1. Open a terminal and navigate to the frontend folder:

```bash
cd frontend
```

2. Install packages

```bash
npm ci
```

3. Environment variables (create `frontend/.env.local`):
```
VITE_API_URL=http://127.0.0.1:8000
```

4. Start development server

```bash
npm run dev
```

Frontend will be available at the local address printed by Vite (typically `http://localhost:5173`).

5. Build for production

```bash
npm run build
```

### Database and Migrations
- Use the SQL scripts in `database/` to initialize or migrate the schema. In production, run migrations as part of the deployment pipeline.

---

## API Documentation

Base URL: `http://<backend-host>:<port>` (e.g., `http://127.0.0.1:8000`)

Authentication: Token-based (Bearer). Include `Authorization: Bearer <token>` for state-changing endpoints.

### Register
- `POST /auth/register`
- Creates a new user and assigns an initial balance of $500.
- Request body example:
```json
{
  "display_name": "Alice Johnson",
  "password": "strong-password",
  "username": "alice" // optional; service generates if omitted
}
```
- Success response: 201 with user summary (username, display_name, balance).

### Login
- `POST /auth/login`
- Authenticates and returns an access token and user object.
- Response contains `user.id` (internal UUID) which is for internal/session use only and should not be displayed in normal UI views.

### Transfer
- `POST /transactions/transfer`
- Transfer funds to another user by `to_username`.
- Request body example:
```json
{
  "to_username": "bob",
  "amount": 50.0,
  "note": "Dinner split"
}
```
- Behavior: validates balance, performs debit & credit within a transaction, writes audit record.
- Returns 200 on success with a transaction summary; 400 on validation failures.

### Transaction History
- `GET /transactions/history`
- Returns append-only audit records relevant to the authenticated user (sent or received).
- Supports pagination via `limit` and `offset`.

---

## AI Tool Usage Log

### AI-Assisted Tasks
- Drafted and refined the README content and structure to satisfy academic and engineering requirements.
- Cross-checked repository layout and adjusted documentation to reflect actual files (`backend/main.py`, `database/schema.sql`).
- Helped formulate the identity model, transaction, and audit logging explanations for clarity and correctness.

### Effectiveness Score
- **Score: 4 / 5**
- Justification: AI assistance improved documentation clarity and reduced drafting time. Remaining work—operational validation of deployment commands and environment-specific adjustments—was performed or verified by the author.

> Note: AI was used as a drafting and review aid. The project author validated code, tests, and deployment choices.

---

## Testing Checklist

- Registration assigns a starting balance of $500.
- Username uniqueness is enforced.
- Username generation works when omitted during registration.
- Successful transfer updates both accounts' balances and appends an audit entry.
- Transfers with insufficient funds are rejected and no partial updates occur.
- Audit logs are append-only and cannot be modified through the API.
- Concurrent transfers do not cause negative balances.
- Passwords are stored hashed; tokens are required for state changes.
- Negative or zero transfer amounts are rejected.
- Transfers to unknown usernames return proper errors.

---

## Deployment Notes

- Frontend: deploy to **Vercel**. Set `VITE_API_URL` to the production backend URL in Vercel environment settings.
- Backend: deploy to **Render**. Configure environment variables (`DATABASE_URL`, `SECRET_KEY`, `SUPABASE_*`) and run migrations during deploy.
- Database: Supabase or managed Postgres. Apply schema and migrations from `database/`.
- Ensure HTTPS, secret rotation, and regular backups of audit logs in production.

---

## Security and Privacy Notes

- Do not display internal UUIDs in UI components (except where needed during login/session setup).
- Store secrets only in secure environment variables.
- Use HTTPS in production and strong `SECRET_KEY` values for token signing.
- Passwords must be hashed and salted before storage.

---

## Author

Vedant Tonde


Demo Video: https://drive.google.com/file/d/1k75aFyMGexqdExXbBdoxA6a0XuS13RLE/view
