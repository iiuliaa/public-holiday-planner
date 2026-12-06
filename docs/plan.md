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
2. Browse the public holidays grouped by month and check how many fall on weekdays vs. weekends.
3. User goes to `/leave` (My Leave), enters a date and optional note, and saves personal leave days.
4. User goes to `/breaks` (Long Breaks) to view detected break sequences combining weekends, holidays, and leave days.
5. Reload the page and keep all previously saved leave days via `localStorage`.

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
- **Visual Style:** Simple layout with thin `1px` borders and no heavy drop shadows.
- **Color Palette:** Dark burgundy (`#5E1D28`), light burgundy (`#F0E4E6`), light beige background (`#F4EFE6`), off-white cards (`#FAF7F2`), borders (`#E2D9CC`), dark text (`#241A1C`), secondary text (`#756865`).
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
9. Final testing, and `npm run build` check.

## 11. Changes During Development
- **Merged holiday card components:** Combined `MonthHolidayGroup` and `HolidayCard` into a single `MonthHolidayCard` component because it made the layout simpler.
- **Step 5 - Duplicate holiday dates:** While testing 2026 data for Romania, June 1 appeared twice in the API response (*Children's Day* and *Whit Monday*), which made the total and weekday counts wrong. I added `mergeHolidaysByDate` in `src/utils/dateUtils.js` so holidays on the same day are grouped together and counted once.
- **Step 5 - Year selector range:** Limited the year dropdown to start from 2026 instead of showing past years, since the app is meant for planning upcoming time off.
- **Step 7 - Bridge day suggestions:** Added `findBridgeOpportunities` in `src/utils/breaksUtils.js` and a suggestions box on `BreaksPage` to show single working days between days off and let the user add them with one click.
- **Theme and font changes:** Replaced the default Material UI colors with a burgundy and beige theme and switched to `DM Sans` across the whole app.

## 12. Completion Evidence
### Short Reflection
Testing with real API data showed a few issues I didn't expect at first, mainly duplicate dates like June 1 in Romania and timezone bugs when parsing `YYYY-MM-DD` strings directly with `new Date()`. Moving the date and break logic into `src/utils/` and keeping shared state in `PlannerContext` made the pages much easier to manage and debug. Customizing the MUI theme (colors, borders, and font) also made the app look much cleaner than the default setup. I tested the app on desktop and mobile views and checked that `npm run build` finishes without errors.