# Public Holiday Planner

A React web app for checking official public holidays by country and year, tracking personal leave days, and finding longer breaks and bridge-day options.

## Features

- **Public Holiday Explorer (`/`):**
  - Select any supported country and year using live data from the [Nager.Date Public Holiday API](https://date.nager.at/).
  - View holidays grouped cleanly by month, with weekday vs. weekend highlights.
  - Automatic deduplication of overlapping holidays on the same calendar date (e.g., June 1 in Romania) so day-off statistics remain accurate.
  - Responsive layout with loading, error (with retry), and empty states.
- **Personal Leave Management (`/leave`):**
  - Controlled form with validation (required date, duplicate prevention, 120-character note limit).
  - Shows an alert when a selected date already falls on a weekend or public holiday.
  - Persistent storage via `localStorage` so planned leave days remain saved across page reloads.
- **Long Breaks & Smart Bridge Suggestions (`/breaks`):**
  - Automatically combines weekends, public holidays, and personal leave days to detect stretches of **3 or more consecutive days off**.
  - Identifies single working days between days off (**Smart Bridge Suggestions**) where taking 1 leave day unlocks a 4+ day break, with one-click addition to the leave list.

## Tech Stack

- **Framework:** React (Vite)
- **Routing:** React Router (`react-router-dom`)
- **UI Library:** Material UI (`@mui/material`, `@mui/icons-material`) with a custom burgundy and beige theme and `DM Sans` font
- **State Management:** React Context (`PlannerContext`) + `localStorage`
- **External API:** Nager.Date API v3 (`AvailableCountries`, `PublicHolidays`)

## Project Structure

```text
public-holiday-planner/
├── docs/
│   ├── design/          # Canva UI mockups (PNG)
│   └── plan.md          # Project plan, design specs, and development log
├── src/
│   ├── components/      # Navbar, MonthHolidayCard, BreakCard, LeaveForm, LeaveList, StatusFeedback
│   ├── context/         # PlannerContext (shared country, year, holidays, and leave state)
│   ├── pages/           # PlannerPage, LeavePage, BreaksPage, NotFoundPage
│   ├── theme/           # Custom MUI theme (theme.js)
│   ├── utils/           # Pure date and break-calculation utilities (dateUtils.js, breaksUtils.js)
│   └── ...              # API module (holidayApi.js), custom hooks, App.jsx, main.jsx
├── index.html
└── package.json
```

## Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```

2. Run the development server:
   ```bash
   npm run dev
   ```

3. Build for production:
   ```bash
   npm run build
   ```

4. Preview the production build:
   ```bash
   npm run preview
   ```

## Documentation

The project plan, UI mockups, and notes on changes made during development are in [`docs/plan.md`](./docs/plan.md).