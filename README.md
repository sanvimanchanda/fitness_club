# Fitness Club

A small React + Vite app for planning your training week and keeping an eye on what
you eat. Pick a recommended weekly split or build a routine yourself, then create a
local account to track food against daily calorie and nutrient targets worked out from
your body weight.

Everything in `src/` is plain JavaScript with `.jsx` extensions plus one handwritten
CSS file. The app code imports only React and React Router — no TypeScript and no
UI or CSS framework.

## Running it

```bash
npm install
npm run dev      # the app
npm test         # Jest + React Testing Library (15 tests)
npm run build    # production build
```

## Folder structure

```text
src/
  main.jsx                      # entry point: HashRouter + the three providers
  App.jsx                       # routes, lazy views, route guard, toast, footer
  App.test.jsx                  # unit, integration and UI tests
  setupTests.jsx                # jest-dom matchers, jsdom polyfill
  index.css                     # all styling, mobile first
  components/
    Navbar.jsx                  # nav + account area, local menu state
    SplitCard.jsx               # one recommended split
    ExerciseCard.jsx            # one exercise (React.memo)
    FormField.jsx               # label + control + error, shared by all forms
    HeightWeightTable.jsx       # height -> healthy weight table (rows memoized)
    Footer.jsx                  # dark site footer: brand, links, disclaimer
  context/
    FitnessContext.jsx          # routine, filters, toasts + useFitness()
    AuthContext.jsx             # local accounts and session + useAuth()
    NutritionContext.jsx        # food log per account and day + useNutrition()
  data/
    fitnessData.jsx             # days, 18 exercises, 3 splits
    nutritionData.jsx           # activity levels, goals, 20 food presets
  pages/
    Home.jsx                    # hero, splits, filterable exercises
    RoutineBuilder.jsx          # lazy-loaded routine editor
    Auth.jsx                    # login and registration (one component)
    Diet.jsx                    # lazy-loaded calorie & nutrient tracker
    NotFound.jsx                # 404 fallback
  utils/
    routineHelpers.jsx          # filtering, routine entries, totals
    nutritionHelpers.jsx        # targets, portions, BMI advice, goal feedback
    authHelpers.jsx             # registration and profile validation
jest.config.cjs                 # jsdom, .jsx transform, CSS/image stubs
babel.config.cjs                # presets Jest needs (Vite builds the app)
```

## What the app does

| Route | What's there |
| --- | --- |
| `/` | Three starter splits — Full Body 3-Day, Upper/Lower 4-Day and Push/Pull/Legs — each saying who it suits, showing its week, and loading into the builder in one click. Below, 18 basic exercises covering chest, back, legs, shoulders, arms, core and cardio, with muscle pills, search, recommended sets/reps and a form cue. No account needed. |
| `/routine` | The builder: day tabs for the whole week, editable sets and reps (seconds for planks, minutes for cardio), move to another day, remove, an exercise picker, weekly totals. No account needed. |
| `/login`, `/register` | One `Auth.jsx` in two modes. Registration asks for the basics: name, email, password + confirm, age, sex, height, weight, activity level and goal. Log in needs only email and password. |
| `/diet` | Protected. Shows daily targets, a goal-completion banner, a BMI / height–weight check, a food log for the chosen day, progress bars with a plain verdict for each nutrient, a preset food picker with servings, and a custom-food form. |
| `*` | A simple 404 with a way back. |

### Goal feedback and the height/weight check

Two extra pieces make the diet tracker feel less like a spreadsheet:

- **"You're doing great" banner.** When every nutrient is at least 90% of its target,
  the page celebrates: *"You're doing great. Protein goal completed, carbs, fat and
  calories all on target today."* If only some are done it names them instead
  (*"Protein goal completed."*) and says what is left. If every goal is hit but some
  are more than 105%, it still celebrates and adds a gentle "a little over" note.
  Each nutrient row gets its own tick ("✓ Goal completed" / "✓ On target").
- **Height–weight check.** BMI is worked out from the saved height and weight and
  labelled Underweight, Healthy weight, Overweight or Obese. Underweight advice says
  the person may be undernourished; overweight and obese advice suggests losing fat
  with a gentle deficit. Each band comes with a suggested goal — in the register form
  the suggestion appears live under the Goal field with a "Use suggested goal" button;
  in the diet tracker it sits in a panel with a one-click "Set my goal to …" button.
  The healthy range for their height is shown beside it, and the full table is
  available there and on the home page.
- **Navigation and footer.** The footer is now a three-part dark band: brand line,
  explore links and a plain "not medical advice" note, with a copyright strip.

### The diet tracker, briefly

Targets are **estimates**, not medical advice:

- Resting energy uses the Mifflin-St Jeor equation with age, sex, height and weight.
- That is multiplied by an activity factor (1.2 to 1.725) for maintenance calories.
- The goal moves the number: −500 kcal to lose fat, +300 kcal to build muscle, with a
  1200 kcal floor.
- Protein follows body weight: **2 g/kg while cutting, 1.6 g/kg otherwise**. Fat takes
  25% of the calories; carbs get the rest.
- Daily water is estimated at 35 ml per kg.

For each of calories, protein, carbs and fat the log adds up what has been eaten today
and shows a bar plus a verdict: under 90% is "still to go", 90–105% counts as met, and
above that is over. Food entries are filed per account and per date, so the date field
can look back at yesterday. Portions are clamped to 0.25–10 servings.

## How the requirements map to the code

**Context API** — three small providers, each holding only what several screens share:

- `FitnessContext` — routine, selected split, muscle filter, day being edited, toasts.
- `AuthContext` — registered accounts, the session email, and the signed-in user
  (without the password hash).
- `NutritionContext` — the food log, grouped by account email and date.

Everything else stays local: the mobile menu, the register form, which diet day is on
screen, and the half-filled food forms are all plain `useState` inside their component.
The `RequireAuth` guard in `App.jsx` sends logged-out visitors from `/diet` to `/login`
and remembers where they were going.

**Performance** — each optimization carries a comment explaining why it is there:

- `React.memo` on `ExerciseCard`, because the list re-filters on every search keystroke.
- `useCallback` on the Context actions and Home's add handler, since stable handlers
  are what let that memo actually skip work.
- `useMemo` for filtered lists, day counts, routine totals, diet targets and daily
  nutrient totals — plus the provider `value` objects, so consumers only re-render when
  something they use changes.
- `React.lazy` + `<Suspense>` for the two secondary views, the routine builder and the
  diet tracker. Home, login and registration stay in the first bundle.

**Testing** — all twelve tests live in `App.test.jsx` and render the real app with a
`MemoryRouter`. `localStorage` is cleared before each one.

- *Unit:* `filterExercises`, `routineSummary`, an `ExerciseCard` render, `calculateTargets`
  for a maintaining and a cutting profile, `scaleFood` / `totalsForEntries` /
  `nutrientStatus`, `weightAdvice` across all four BMI bands, `healthyWeightRange` /
  `heightGuideRows`, and `goalFeedback` for partial, complete and over-target days.
- *Integration:* adding, editing and removing an exercise through `FitnessContext`;
  loading a split into the builder; registering from a protected route (validation
  first), logging food, checking totals, the rendered list and `localStorage`, then
  removing it; logging out, being blocked from `/diet`, failing a login and succeeding
  on the second try.
- *UI:* the muscle filter, search and empty state on Home; editing weight in the diet
  tracker and watching the protein and calorie targets and BMI label change; a custom
  food that exactly meets all four targets and brings up the "You're doing great"
  banner; the 404 route.

**Responsive CSS** — `index.css` starts from a phone layout and widens at 560px, 640px,
900px and 1020px. Grid handles the card lists, the auth split and the builder's two
columns; Flexbox handles nav, rows and toolbars. The full nav collapses behind a menu
button below 900px. It also respects `prefers-reduced-motion` and keeps visible focus
outlines.

## Design notes

**BMI is a screening number, not a diagnosis.** `bmiCategory()` uses the usual WHO
bands, but the wording everywhere says it cannot tell muscle from fat and that
athletes often read high. The suggestion never changes the profile on its own — the
person has to click "Use suggested goal" or "Set my goal to …". Nothing here replaces
a doctor, and the footer and page copy say so.


**Accounts are local to the browser.** There is no server, so users live in
`localStorage` under `fitness-club-users-v1` and the session is an email under
`fitness-club-session-v1`. The password is scrambled with a small djb2-style hash
(`scramble()` in `AuthContext.jsx`) and the form says plainly not to reuse a real
password. A real product would post credentials to a server and store a proper salted
hash plus an http-only session cookie. Validation rules live in `authHelpers.jsx`, so
the same profile checks serve registration and the "Your details" form.

**What belongs to whom.** The diet log is per account (`fitness-club-diet-v1` holds
`{ email: { 'YYYY-MM-DD': [entries] } }`). The routine is deliberately device-level: it
works without logging in, so it stays under `fitness-club-routine-v1` and is shared by
whoever uses that browser. That keeps the original routine feature usable for people
who never make an account, and it keeps the routine tests free of auth setup.

**Two routers on purpose.** `main.jsx` uses `HashRouter`, so deep links and the 404
keep working when the built file is opened without server rewrites. `App.jsx` does not
know which router wraps it, which is exactly why tests substitute a `MemoryRouter`.

**Ids over copies.** A routine entry stores the exercise id and a food entry stores the
scaled numbers. `fitnessData.jsx` stays the single source of truth for names and cues,
and the builder joins the two together when it renders.


---

# Project notes (for explaining the project)

## Run, test, build, deploy
```bash
npm install
cp .env.example .env     # optional: club phone, social links, quote API address
npm run dev              # development server
npm test                 # Jest + React Testing Library (22 tests)
npm run build            # production build -> dist/ (single index.html)
```
**Deploy:** run `npm run build`, then upload `dist/` to Netlify, Vercel or GitHub Pages
(drag-and-drop on Netlify is the simplest). The app uses `HashRouter`, so deep links work
without server rewrites. **Environment variables:** only names starting with `VITE_` reach the
browser, they are read in one file (`src/utils/env.jsx`), and `.env` is never committed.

## Where each topic from the syllabus lives
| Topic | Where |
| --- | --- |
| Navigation layout, multi-page SPA | `Navbar.jsx`, routes in `App.jsx` (Splits, Exercises, Routine, Diet, Login) |
| Context API, global vs local state | Global: `context/*` (routine, toast, theme, trial modal, auth). Local: search box, menu, modal form |
| Redux Toolkit / Zustand (intro) | Not installed on purpose. The context + `useMemo`/`useCallback` setup is the same idea; Redux/Zustand would replace `FitnessContext` with one store when state grows |
| Async state, loading / error / retry | `hooks/useFetch.jsx`, used by `QuoteCard.jsx` |
| REST API with fetch, third-party API | `QuoteCard.jsx` calls dummyjson.com (address from `VITE_QUOTE_API_URL`) |
| Forms, validation, reusable inputs | `Auth.jsx`, `TrialModal.jsx` (`validateTrial`), `FormField.jsx` |
| Modal, tabs, dropdowns, toasts | Modal: `TrialModal.jsx`. Tabs: day tabs in the routine builder. Dropdowns: sort / day selects. Toasts: `App.jsx` (success, info, error) |
| Search, filter, sort, pagination, debounce | `pages/Exercises.jsx`, `hooks/useDebounce.jsx`, `sortExercises` in `routineHelpers.jsx` |
| CRUD workflow | Routine builder: add, edit sets/reps, move, remove exercises |
| Testing (unit, integration, UI) | `src/App.test.jsx` |
| Performance: memo, lazy loading, code splitting | `React.memo` on `ExerciseCard`, `useMemo`/`useCallback`, `lazy()` for Routine and Diet pages |
| Dark / light theme | `data-theme` on `<html>`, CSS variables in `index.css`, saved in localStorage |

## Things to edit before presenting
Gym phone, email and social links are placeholders in `src/data/clubInfo.jsx` (or set them in `.env`).

## Photos
- Home slider photos and the few exercise photos are Pexels links in `src/data/exercisePhotos.jsx`.
- To add a photo for any exercise, save it as `public/exercises/<exercise-id>.jpg` (ids are in
  `src/data/fitnessData.jsx`, e.g. `push-up.jpg`). It is picked up automatically; exercises without a
  photo show a clean illustration.
- Fonts (Bebas Neue, Plus Jakarta Sans, Fraunces, IBM Plex Mono) are bundled via `@fontsource`, so the
  app needs no Google Fonts request.
