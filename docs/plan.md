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
![Public Holiday Planner Mockup](./design/Planner%20page.png)

#### My Leave Page (`/leave`)
![My Leave Mockup](./design/Leave%20Page.png)

#### Long Breaks Page (`/breaks`)
![Long Breaks Mockup](./design/Breaks%20Page.png)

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

---

## Full-Stack Extension Plan

### 1. Scope and User Journey

For the second part of the project, I am keeping the same React pages (`/`, `/leave`, `/breaks`, and `*`), MUI styling, and long-weekend logic, but moving the data to a local Express API and PostgreSQL database instead of `localStorage`.

What will be included:
- Creating and managing holiday plans (linked to a country and year), with basic search, filtering, sorting, and pagination.
- Adding, editing, and deleting personal leave days inside a plan.
- Fetching countries and public holidays from Nager.Date through the Express backend instead of directly from React, and caching holiday years in PostgreSQL.
- Proper UI feedback for loading, empty states, validation errors, duplicates, missing items, and server errors.

Out of scope: login/accounts, roles, deployment, or extra APIs. `localStorage` will no longer store leave days or holiday data.

Main flow: open the app -> pick an existing plan or create a new one (for example "Romania 2026") -> load holidays from the local API -> add/edit/remove leave days on `/leave` -> check the resulting long weekends on `/breaks`.

---

### 2. Database Design (PostgreSQL + Prisma)

Calendar dates (`date`) will use the PostgreSQL `DATE` type instead of timestamps so time zones don't shift days by one.

**`plans`**
- `id` (serial, primary key)
- `title` (varchar 120, not null)
- `country_code` (char 2, not null, uppercase ISO code)
- `year` (integer, not null)
- `notes` (text, nullable)
- `created_at`, `updated_at` (timestamps)
- Unique constraint on `(title, country_code, year)` and index on `(country_code, year)`.
- Deleting a plan also deletes its leave days (`ON DELETE CASCADE`).

**`leave_days`**
- `id` (serial, primary key)
- `plan_id` (integer, foreign key -> `plans.id`, on delete cascade)
- `date` (date, not null)
- `note` (varchar 200, not null, default `""`)
- `created_at`, `updated_at` (timestamps)
- Unique constraint on `(plan_id, date)` so the same day cannot be added twice in a plan. Indexes on `plan_id` and `date`.

**`public_holidays`**
- `id` (serial, primary key)
- `country_code` (char 2, not null)
- `year` (integer, not null)
- `date` (date, not null)
- `local_name` (varchar 160, not null)
- `name` (varchar 160, not null)
- `is_global` (boolean, default `true`)
- `types` (text array)
- `fetched_at` (timestamp)
- Unique constraint on `(country_code, date, local_name)` so different holidays on the same date are allowed, while exact duplicates are blocked. Index on `(country_code, year)`.

---

### 3. API Endpoints

All endpoints return JSON. Errors use a consistent format (`{ error: { message, details? } }`).

| Method | Endpoint | Input | Success | Errors |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | - | `200` server and DB status | `500` |
| `GET` | `/api/countries` | - | `200` list of countries | `502`, `500` |
| `GET` | `/api/holidays` | query: `country`, `year`, optional `refresh` | `200` holidays list + source (`cache` / `api`) | `400`, `404`, `502`, `500` |
| `GET` | `/api/plans` | query: `country`, `year`, `search`, `sortBy`, `sortOrder`, `page`, `limit` | `200` paginated plans list | `400`, `500` |
| `POST` | `/api/plans` | body: `title`, `countryCode`, `year`, `notes?` | `201` created plan | `400`, `409`, `500` |
| `GET` | `/api/plans/:planId` | path: `planId` | `200` plan with its leave days | `400`, `404`, `500` |
| `PATCH` | `/api/plans/:planId` | path: `planId`, body: `title?`, `notes?` | `200` updated plan | `400`, `404`, `409`, `500` |
| `DELETE` | `/api/plans/:planId` | path: `planId` | `204` | `400`, `404`, `500` |
| `GET` | `/api/plans/:planId/leave-days` | path: `planId`, query: `month?`, `search?` | `200` leave days list | `400`, `404`, `500` |
| `POST` | `/api/plans/:planId/leave-days` | path: `planId`, body: `date`, `note?` | `201` created leave day | `400`, `404`, `409`, `500` |
| `PATCH` | `/api/plans/:planId/leave-days/:leaveDayId` | path: `planId`, `leaveDayId`, body: `date?`, `note?` | `200` updated leave day | `400`, `404`, `409`, `500` |
| `DELETE` | `/api/plans/:planId/leave-days/:leaveDayId` | path: `planId`, `leaveDayId` | `204` | `400`, `404`, `500` |

---

### 4. External API Flow (Nager.Date)

1. React calls `/api/holidays?country=RO&year=2026` through the Vite proxy.
2. Express checks if `public_holidays` already has rows for that country and year.
3. If cached (and `refresh=true` is not requested), Express returns the rows from PostgreSQL.
4. Otherwise, a separate helper calls Nager.Date, removes duplicate entries with the same date and local name, and writes the full year into `public_holidays` inside a Prisma transaction so we don't end up with half-saved data.
5. If Nager.Date fails or times out, Express returns a `502` error and leaves existing database records untouched.

---

### 5. Validation and Error Cases

- **Frontend:** basic form checks before sending requests (required fields, date format, note length) and clear error messages shown in MUI alerts/inputs.
- **Backend:** validate IDs (positive integers), query parameters (`country`, `year`, pagination), and request bodies before querying PostgreSQL. Also check that a leave day date belongs to the same year as its plan.
- **Error handling:** one central Express error middleware to handle invalid input (`400`), missing plans/leave days (`404`), duplicate plans or leave dates (`409`), Nager.Date failures (`502`), and unexpected DB/server errors (`500`).

---

### 6. UI Changes

- Keep the existing layout, theme, and 3 routes.
- Add a simple plan selector/manager so I can switch between plans, create a new one, rename it, or delete it.
- Add an edit option for existing leave days on the `/leave` page.
- Keep keyboard navigation, clear labels, and feedback alerts for loading and errors.

---

### 7. Implementation and Testing Plan

Order of work:
1. Move the existing React app into `client/`, create `server/`, and add `compose.yaml` + root scripts.
2. Set up Prisma schema, initial migration, and seed script with a sample plan.
3. Build the Express API (Nager.Date helper, validation, routes, error middleware).
4. Connect React to `/api` and remove `localStorage` data persistence.
5. Add backend tests against a separate test database (`course_project_test`) and update `README.md`.

Planned backend tests:
- Create, read, update, and delete a plan and its leave days.
- Error responses: `400` on bad input, `404` on missing ID, `409` on duplicate leave date.
- Filtering and pagination on `GET /api/plans`.
- Holiday fetch with mocked Nager.Date responses (both normal response and provider error).

---

### 8. Final Implementation Notes

- Added a `GET /api/health` endpoint to check Express and PostgreSQL connectivity directly.
- Used `sortOrder` for sorting on `GET /api/plans` and kept `GET /api/plans/:planId/leave-days` ordered chronologically by date.
- On `/leave`, adding a leave day for a country/year without an existing plan automatically creates a default plan so the user does not have to create one manually first.
- Tested the backend with 10 integration tests via `npm test` against `course_project_test` (all passing) and checked that `npm run build` finishes without errors.