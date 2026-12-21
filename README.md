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
│   │   ├── hooks/       # Custom hooks (useHolidays, etc.)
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