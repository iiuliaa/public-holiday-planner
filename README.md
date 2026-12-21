# Public Holiday Planner

A full-stack web application for checking official public holidays by country and year, managing personal leave days across saved plans, and finding longer breaks and bridge-day options.

## Features

- **Public Holiday Explorer (`/`):**
  - Select any supported country and year using live data fetched through the backend from the [Nager.Date Public Holiday API](https://date.nager.at/) and cached in PostgreSQL.
  - View holidays grouped cleanly by month, with weekday vs. weekend highlights.
  - Automatic deduplication of overlapping holidays on the same calendar date (e.g., June 1 in Romania) so day-off statistics remain accurate.
  - Responsive layout with loading, error (with retry), and empty states.
- **Holiday Plans & Personal Leave Management (`/leave`):**
  - Create, switch between, edit, and delete saved holiday plans by country and year.
  - Add, edit inline, and remove personal leave days with client-side and server-side validation (date within plan year, duplicate prevention, 200-character note limit).
  - Shows an alert when a selected date already falls on a weekend or public holiday.
  - Full persistence in **PostgreSQL 19** via **Express 5** and **Prisma 7** (with cascade delete when removing a plan).
- **Long Breaks & Smart Bridge Suggestions (`/breaks`):**
  - Automatically combines weekends, public holidays, and personal leave days to detect stretches of **3 or more consecutive days off**.
  - Identifies single working days between days off (**Smart Bridge Suggestions**) where taking 1 leave day unlocks a 4+ day break, with one-click addition directly to the active plan.

## Tech Stack

- **Frontend (`client/`):** React (Vite), React Router (`react-router-dom`), Material UI (`@mui/material`, `@mui/icons-material`) with a custom burgundy and beige theme and `DM Sans` font, React Context (`PlannerContext`)
- **Backend (`server/`):** Node.js, Express 5
- **Database & ORM:** PostgreSQL 19, Prisma 7 (`@prisma/adapter-pg`)
- **External API:** Nager.Date API v3 (`AvailableCountries`, `PublicHolidays`) via a server-side adapter with PostgreSQL caching
- **Testing:** Node.js built-in test runner (`node --test`) + Supertest

## Project Structure

```text
public-holiday-planner/
├── client/
│   ├── src/
│   │   ├── components/  # Navbar, PlanManager, MonthHolidayCard, BreakCard, LeaveForm, LeaveList, StatusFeedback
│   │   ├── context/     # PlannerContext (shared plans, country, year, holidays, and leave state)
│   │   ├── hooks/       # Custom hooks (useHolidays)
│   │   ├── pages/       # PlannerPage, LeavePage, BreaksPage, NotFoundPage
│   │   ├── services/    # apiClient.js, holidayApi.js, plansApi.js
│   │   ├── theme/       # Custom MUI theme (theme.js)
│   │   └── utils/       # Pure date and break-calculation utilities (dateUtils.js, breaksUtils.js)
│   ├── index.html
│   ├── vite.config.js   # Proxies /api requests to Express (port 3001)
│   └── package.json
├── server/
│   ├── prisma/          # schema.prisma, migrations/, seed.js
│   ├── src/
│   │   ├── adapters/    # nagerDateAdapter.js
│   │   ├── db/          # prisma.js
│   │   ├── middleware/  # errorHandler.js
│   │   ├── routes/      # holidaysRoutes.js, plansRoutes.js
│   │   ├── utils/       # validators.js
│   │   ├── app.js
│   │   └── index.js
│   ├── tests/           # runTests.js, api.test.js
│   ├── prisma.config.js
│   └── package.json
├── docs/
│   ├── design/          # Canva UI mockups (PNG)
│   └── plan.md          # Project plan, design specs, and development log
├── compose.yaml         # Optional PostgreSQL 19 Docker Compose setup
└── package.json         # Root scripts (dev, build, test, install:all)
```

## Getting Started

### 1. Prerequisites

- Node.js 20+ and npm
- PostgreSQL 19 running locally (or via Docker using `compose.yaml`)

### 2. Install Dependencies

From the repository root:

```bash
npm run install:all
```

### 3. Configure Environment Variables

Copy `server/.env.example` to `server/.env` (the default credentials match `compose.yaml`):

```env
PORT=3001
DATABASE_URL="postgresql://course_user:course_password@localhost:5432/course_project?schema=public"
TEST_DATABASE_URL="postgresql://course_user:course_password@localhost:5432/course_project_test?schema=public"
```

If using Docker instead of a local PostgreSQL installation:

```bash
docker compose up -d
docker compose exec postgres createdb -U course_user course_project_test
```

### 4. Set Up the Database

Run migrations, generate the Prisma client, and seed sample data (`Romania 2026` with 3 leave days):

```bash
npm --prefix server run db:migrate
npm --prefix server run db:generate
npm --prefix server run db:seed
```

### 5. Run the Application

Starts both the Express API (`http://localhost:3001`) and the Vite dev server (`http://localhost:5173`):

```bash
npm run dev
```

## Available Scripts

Run from the repository root:

- `npm run dev` — starts backend and frontend concurrently
- `npm run build` — creates a production build of the React client
- `npm test` — applies migrations to `TEST_DATABASE_URL` and runs backend integration tests
- `npm run install:all` — installs dependencies in root, `client/`, and `server/`

## API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Checks Express server and PostgreSQL connectivity |
| `GET` | `/api/countries` | Returns supported countries from Nager.Date |
| `GET` | `/api/holidays?country=RO&year=2026` | Returns public holidays (PostgreSQL cache + Nager.Date fallback; supports `refresh=true`) |
| `GET` | `/api/plans` | Lists saved plans (`country`, `year`, `search`, `sortBy`, `sortOrder`, `page`, `limit`) |
| `POST` | `/api/plans` | Creates a new holiday plan |
| `GET` | `/api/plans/:planId` | Fetches a plan together with its leave days |
| `PATCH` | `/api/plans/:planId` | Updates a plan's title and/or notes |
| `DELETE` | `/api/plans/:planId` | Deletes a plan and cascades its leave days |
| `GET` | `/api/plans/:planId/leave-days` | Lists leave days for a plan (`month`, `search`) |
| `POST` | `/api/plans/:planId/leave-days` | Adds a leave day to a plan |
| `PATCH` | `/api/plans/:planId/leave-days/:leaveDayId` | Updates a leave day's date and/or note |
| `DELETE` | `/api/plans/:planId/leave-days/:leaveDayId` | Deletes a leave day |

## Documentation

The project plan, UI mockups, and notes on changes made during development are in [`docs/plan.md`](./docs/plan.md).