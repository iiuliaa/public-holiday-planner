# Public Holiday Planner — Project Plan

## 1. Initial Idea
- **Problem:** It is hard to quickly see how public holidays align with weekends across a year when planning time off.
- **Intended Users:** Anyone planning personal breaks within a supported country.
- **Goals:** Combine public holidays from the Nager.Date API with locally saved personal leave days to highlight connected multi-day breaks.
- **Why selected:** Clear scope, free no-auth public API, and good practice with dates, `localStorage`, and responsive Material UI layouts.

## 2. Scope
- **Must-have:**
  - Select a supported country and year.
  - Display public holidays grouped by month with the day of the week.
  - Add and delete personal leave days with optional notes (saved in `localStorage`).
  - Highlight continuous break sequences connecting weekends, public holidays, and personal leave.
  - Responsive Material UI interface with a custom theme, accessible labels, and loading/empty/error states.
- **Deliberately left out:**
  - Authentication, backend database, employee scheduling, editing existing leave items, and calendar export.

## 3. User Journey
1. User opens `/` (Planner) and selects a country (default: Romania) and year.
2. App fetches public holidays and displays them grouped by month with each weekday.
3. User goes to `/leave` (My Leave), enters a date and optional note, and saves personal leave days.
4. User goes to `/breaks` (Long Breaks) to view detected break sequences combining weekends, holidays, and leave days.
5. Refreshing the page preserves all saved leave days via `localStorage`.

## 4. Application Structure
- **Routes (3 main routes + 404):**
  - `/` — `PlannerPage`: Country/year selectors and holidays grouped by month.
  - `/leave` — `LeavePage`: Controlled form with validation and list of saved leave days (add & delete).
  - `/breaks` — `BreaksPage`: Highlighted sequences connecting weekends, holidays, and leave.
  - `*` — `NotFoundPage`: 404 page with a button back to `/`.
- **Reusable Components:** `Navbar`, `MonthHolidayCard`, `LeaveForm`, `LeaveList`, `BreakCard`, `StatusFeedback`.
- **Utilities:** `dateUtils.js` (timezone-safe ISO date parsing, holiday deduplication, month grouping) and `breaksUtils.js` (consecutive long-break detection and bridge-day suggestions).
- **Shared State:** `PlannerContext` (selected country, year, fetched holidays, loading/error state, and leave days).
- **Custom Hooks:** `useLocalStorage` and `useHolidays` (with `AbortController`).

## 5. Data Model
- **Holiday (Nager.Date API):**
  ```json
  {
    "date": "2026-05-01",
    "localName": "Ziua Muncii",
    "name": "Labour Day",
    "countryCode": "RO"
  }
  ```
- **Personal Leave Day (`localStorage`):**
  ```json
  {
    "id": "1730000000000",
    "date": "2026-05-04",
    "note": "Extended May Day weekend"
  }
  ```
- **Validation Rules:** Date is required (`YYYY-MM-DD`) and cannot duplicate an existing leave date; note is optional (max 120 characters).

## 6. Data Source
- **Public API:** [Nager.Date API](https://date.nager.at/)
  - `GET https://date.nager.at/api/v3/AvailableCountries`
  - `GET https://date.nager.at/api/v3/PublicHolidays/{year}/{countryCode}`
- **Local Persistence:** `localStorage` key `holiday_planner_leave_days`.
- **States:** Loading spinner while fetching, error alert with retry on failure, empty state when no leave days or breaks exist.

## 7. Interface Plan
- **Library:** Material UI (MUI) with a custom theme (`src/theme/theme.js`).
- **Components:** `AppBar`, `Drawer` (mobile menu), `Container`, `Box` (CSS Grid), `Paper`, `Stack`, `Card`, `Chip`, `TextField`, `Select`, `Button`, `Alert`, `CircularProgress`.
- **Responsive Design:** Single column on mobile (`xs`), 2 columns on tablet (`sm`), and 2–3 column card grids on desktop (`md`).
- **Visual Style:** Minimalist layout with `1px` borders, flat outlined surfaces, and clean typography.
- **Color Palette:** Deep Burgundy (`#5E1D28`), Soft Burgundy Tint (`#F0E4E6`), Warm Beige Background (`#F4EFE6`), Cream Surface (`#FAF7F2`), Sand Borders (`#E2D9CC`), Espresso Text (`#241A1C`), Muted Taupe (`#756865`).
- **Typography:** `DM Sans` (loaded via Google Fonts in `index.html`).

### UI Mockups (Canva)

#### Planner Page (`/`)
![Public Holiday Planner Mockup](./design/planner-page.png)

#### My Leave Page (`/leave`)
![My Leave Mockup](./design/leave-page.png)

#### Long Breaks Page (`/breaks`)
![Long Breaks Mockup](./design/breaks-page.png)


## 8. Accessibility Plan
- Semantic landmarks (`<header>`, `<nav>`, `<main>`).
- Explicit labels on all inputs (`InputLabel`, `TextField label`).
- Keyboard navigation (`Tab`, `Enter`, `Escape` on mobile menu).
- Clear validation feedback via `error` and `helperText`.
- Screen-reader attributes: `role="status"` / `aria-live="polite"` on loading feedback and descriptive `aria-label` attributes on icon buttons (mobile menu toggle and delete leave button).

## 9. Testing Plan
- Switch countries/years quickly and verify `AbortController` prevents stale data.
- Submit empty or duplicate leave dates and verify validation blocks submission.
- Refresh page and verify `localStorage` restores saved leave days.
- Verify break detection across month boundaries and check invalid routes render the 404 page.
- Verify `npm run build` succeeds with no console errors.

## 10. Task Breakdown
1. Project setup, folder structure, and `docs/plan.md`.
2. Theme configuration, React Router setup, and responsive `Navbar`.
3. Nager.Date API service and `useLocalStorage` + `useHolidays` hooks.
4. `PlannerContext` for shared state.
5. `PlannerPage` (country/year selection + holidays grouped by month).
6. `LeavePage` (controlled form, validation, add/delete).
7. Break-detection utility and `BreaksPage`.
8. `NotFoundPage`, accessibility check, and `README.md`.
9. Final testing, screenshots, and `npm run build` check.

## 11. Changes During Development
- **Component consolidation:** Combined the initially planned `MonthHolidayGroup` and `HolidayCard` into a single `MonthHolidayCard` component for a cleaner, more minimalist layout.
- **Step 5 – Deduplicating overlapping public holidays:** While testing real 2026 data for Romania, June 1 appeared twice in the Nager.Date API response (*Children's Day* and *Whit Monday*), which inflated the total and weekday day-off counts. Added `mergeHolidaysByDate` in `src/utils/dateUtils.js` so overlapping holidays on the same calendar date are grouped under a single day entry and counted once in summary statistics.
- **Step 5 – Forward-looking year range:** Adjusted the year selector to start from the current year (`2026+`) rather than including past years, matching the forward-planning purpose of the app.
- **Step 7 – Smart Bridge Suggestions:** Extended `BreaksPage` with `findBridgeOpportunities` (`src/utils/breaksUtils.js`) to detect single working days between days off and let users add them as personal leave with one click.
- **UI Redesign:** Replaced the default Material UI look with a custom minimalist Deep Burgundy (`#5E1D28`) and Warm Beige (`#F4EFE6`) theme, flat `1px` outlined surfaces, and unified `DM Sans` typography across all pages.

## 12. Completion Evidence
### Short Reflection
- Building the planner with real API data highlighted practical edge cases early—most notably overlapping holidays on the same calendar date and timezone shifts when parsing `YYYY-MM-DD` strings in JavaScript.
- Separating pure date/break algorithms (`src/utils/`) from React components and centralizing state in `PlannerContext` kept each page concise and easy to test.
- Moving from the default Material UI theme to a restrained burgundy-and-beige palette with `DM Sans` significantly improved readability and visual cohesion.
- Verified with `npm run build` (clean production bundle) and manual checks across desktop and mobile viewports.