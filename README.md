# SpendLens

SpendLens is a full-stack bill operations and expense tracking system built for recurring payments, payment confirmation, due-date alerts, and month-over-month spending visibility.

This README reflects the current repository state and the safe UI snapshot set captured in `screenshots/` on March 29, 2026.

## What the System Covers

SpendLens is organized as a route-driven workspace rather than a single-page dashboard.

| Route | Surface | Technical purpose |
| --- | --- | --- |
| `/` | Landing page | Product entry point with feature framing, FAQ, and CTA flow |
| `/auth` | Authentication | Login/register entry with protected session bootstrap |
| `/dashboard` | Operations overview | Budget usage, recent payments, overdue items, due-this-week summary |
| `/bills` | Bill command center | Add recurring bills, search schedules, mark payments, delete future occurrences |
| `/analytics` | Spending intelligence | Trend charts, category split, subscription normalization, generated insights |
| `/alerts` | Notification timeline | Upcoming, overspending, duplicate, and info alerts |
| `/settings` | Preferences and export | Profile, notifications, theme, currency, budget, CSV export, chart export |

## Interface Snapshot

### Landing and onboarding

<p align="center">
  <img src="screenshots/Screenshot%202026-03-29%20093203.png" width="48%" alt="SpendLens landing hero" />
  <img src="screenshots/Screenshot%202026-03-29%20093216.png" width="48%" alt="SpendLens landing features and workflow" />
</p>

### Dashboard workspace

<p align="center">
  <img src="screenshots/Screenshot%202026-03-29%20093316.png" width="48%" alt="SpendLens dashboard overview" />
  <img src="screenshots/Screenshot%202026-03-29%20093329.png" width="48%" alt="SpendLens dashboard paid and upcoming sections" />
</p>

### Billing workflow

<p align="center">
  <img src="screenshots/Screenshot%202026-03-29%20093418.png" width="48%" alt="SpendLens bills workspace" />
  <img src="screenshots/Screenshot%202026-03-29%20093457.png" width="48%" alt="SpendLens paid bills view" />
</p>

### Payment flow

SpendLens captures bill settlement through a payment confirmation step in the Bills workspace. During local/demo usage, the modal is used with trial payment data for method, optional reference/UTR, and amount, after which the paid entry moves into the monthly payment history and analytics pipeline.

### Analytics and settings

<p align="center">
  <img src="screenshots/Screenshot%202026-03-29%20093511.png" width="48%" alt="SpendLens analytics workspace" />
  <img src="screenshots/Screenshot%202026-03-29%20093524.png" width="48%" alt="SpendLens settings preferences" />
</p>

<p align="center">
  <img src="screenshots/Screenshot%202026-03-29%20093533.png" width="48%" alt="SpendLens export tools" />
  <img src="screenshots/Screenshot%202026-03-29%20094225.png" width="48%" alt="SpendLens PostgreSQL schema visualizer" />
</p>

## Runtime Architecture

```mermaid
flowchart LR
    U[Browser Client] --> R[React 19 + Vite SPA]
    R --> C[Context Layer<br/>Auth / Theme / Currency / Toast]
    C --> X[Axios API Client]
    X -->|Bearer access token + refresh cookie| A[Express API]

    A --> AR[Auth routes]
    A --> BR[Bill routes]
    A --> NR[Analytics and alerts routes]

    BR --> BS[Billing services<br/>schedule generation + payment capture]
    NR --> AS[Analytics services<br/>transaction aggregation]

    BS --> DB[(PostgreSQL)]
    AS --> DB
    AR --> DB

    J[node-cron alert checker] --> DB
    J --> M[Notification records / optional SMTP]
```

## Technical Highlights

- React router separates public entry points (`/`, `/auth`) from protected application routes.
- Authentication uses an in-memory access token on the client and an `httpOnly` refresh cookie for rotation.
- Axios interceptors automatically attach the access token and queue failed requests while refresh is in progress.
- Bills are modeled as definitions plus generated schedules, which lets the app track future dues separately from confirmed payments.
- Payment confirmation creates transaction records, and analytics query those confirmed transactions instead of raw scheduled bills.
- The analytics view combines area charts, donut charts, subscription normalization, and generated insight cards.
- Settings expose presentation preferences plus data portability features such as CSV and chart export.

## Frontend Stack

| Layer | Implementation |
| --- | --- |
| App shell | React 19, Vite 7, React Router 7 |
| Data access | Axios with centralized API client and auth interceptors |
| Charts | Recharts |
| Icons | Lucide React |
| Export helpers | Canvas/image export and CSV generation |
| State model | Context providers for auth, theme, currency, and toast notifications |

## Backend Stack

| Layer | Implementation |
| --- | --- |
| HTTP server | Node.js + Express 4 |
| Database | PostgreSQL via `pg` |
| Auth | JWT access + refresh token rotation |
| Password security | `bcryptjs` |
| Security middleware | `helmet`, CORS allowlist, `express-rate-limit`, cookie parsing |
| Scheduling | `node-cron` for alert and recurrence maintenance |
| Email | `nodemailer` with optional SMTP configuration |

## Core Flows

### 1. Session lifecycle

1. User authenticates through `/auth`.
2. Backend returns a short-lived access token and a refresh token cookie.
3. Frontend stores the access token in memory only.
4. On app bootstrap, the client requests `/auth/refresh` and then `/auth/me`.
5. Expired access tokens are retried through the refresh queue inside `src/services/api.js`.

### 2. Bill creation and recurrence

1. A bill is created from the multi-step workflow in `src/pages/BillsPage.jsx`.
2. The backend persists the bill definition and generates future schedule rows.
3. Open-ended recurring bills are created with bounded lookahead and later topped up by background jobs.
4. Category creation is also supported directly from the bill creation flow.

### 3. Payment confirmation

1. A pending or overdue schedule is selected in the Bills workspace.
2. The payment modal captures method, optional reference/UTR, and paid amount.
3. The backend marks the schedule as paid and inserts an immutable transaction record.
4. Dashboard and analytics views immediately derive updated numbers from the confirmed payment data.

### 4. Analytics and export

1. Monthly trend data is aggregated from transactions.
2. Category breakdown and subscription totals are normalized for easier comparison.
3. Smart insight cards are generated from current aggregates.
4. Users can export paid bill history as CSV and category charts as image artifacts.

## Repository Layout

```text
.
|-- src/
|   |-- components/      # shared UI building blocks
|   |-- context/         # auth, theme, currency, toast providers
|   |-- pages/           # route-level screens
|   |-- services/        # API wrappers
|   `-- utils/           # formatting and category helpers
|-- server/
|   |-- config/          # database + email config
|   |-- controllers/     # HTTP handlers
|   |-- jobs/            # scheduled maintenance jobs
|   |-- middleware/      # auth, validation, error layers
|   |-- migrations/      # SQL bootstrap scripts
|   |-- routes/          # route modules
|   `-- services/        # business logic and queries
`-- screenshots/         # captured UI reference images
```

## Data Model

The active backend runtime is PostgreSQL-backed. The main domain tables are:

- `users` - profile, budgeting, theme, currency, and notification preferences
- `refresh_tokens` - hashed refresh token storage
- `categories` - default and user-defined bill categories
- `bills` - bill definitions and recurrence metadata
- `bill_schedules` - generated due instances with status tracking
- `transactions` - confirmed payment ledger
- `notifications` - in-app alert feed

Important modeling rule:

- Analytics should be treated as transaction-driven, not schedule-driven. Scheduled bills represent intent; transactions represent confirmed spending.

## API Surface

The backend exposes its HTTP interface under `http://localhost:5000/api` by default.

| Module | Responsibility |
| --- | --- |
| `/auth/*` | Register, login, refresh, logout, profile, password/account operations |
| `/bills/*` | Bill CRUD, categories, dashboard schedules, payment confirmation |
| `/analytics/*` | Summary, monthly trend, category breakdown, subscriptions, transactions |
| `/alerts/*` | Alert list and alert state updates |
| `/notifications/*` | Notification reads and related inbox actions |
| `/health` | Server and database readiness check |

## Local Development

### 1. Install dependencies

From the project root:

```bash
npm install
```

From the backend folder:

```bash
cd server
npm install
```

### 2. Configure environment

Create `server/.env` from `server/.env.example`.

Required backend variables:

```env
NODE_ENV=development
PORT=5000
DATABASE_URL=postgresql://...
JWT_ACCESS_SECRET=...
JWT_REFRESH_SECRET=...
JWT_ACCESS_EXPIRES=15m
JWT_REFRESH_EXPIRES=7d
CLIENT_ORIGIN=http://localhost:5173
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=...
EMAIL_PASS=...
EMAIL_FROM=SpendLens <noreply@spendlens.app>
ALERT_CHECK_CRON=0 8 * * *
```

Optional frontend variable:

```env
VITE_API_URL=http://localhost:5000/api
```

### 3. Run the database migration

```bash
cd server
node run-migration.js
```

### 4. Start the backend

```bash
cd server
npm run dev
```

### 5. Start the frontend

```bash
npm run dev
```

Default URLs:

- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:5000/api`

## Available Scripts

### Root scripts

- `npm run dev`
- `npm run build`
- `npm run preview`
- `npm run lint`

### Backend scripts

- `npm run start`
- `npm run dev`

## Security Notes

- Login and registration routes are rate-limited.
- `helmet` is enabled on the API.
- CORS is restricted by `CLIENT_ORIGIN`.
- Refresh tokens are persisted hashed rather than plain text.
- Cookies are configured for credentialed requests and hardened further in production.
- Protected routes require bearer authentication on the API side and route guards on the SPA side.

## Backend Status

The backend in this repository is PostgreSQL-based, powered by `server/config/db.js`, SQL migrations, and query-based services.
