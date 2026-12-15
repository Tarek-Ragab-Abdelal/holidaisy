# Holidaisy

Turns a few leave days into long breaks, for 211 countries, in English and Arabic. A static Next.js site: every country and year is its own pre-rendered page, and the planner runs in the browser.

## Commands

- `npm run data`: rebuild holidays, school holidays, flags and the subscribable holiday calendars in `public/`
- `npm test`: planner, model and link-format tests
- `SITE_URL=https://your.address npm run build`: static site in `out/` (the build stops if `SITE_URL` is missing)
- `SITE_URL=http://localhost:4321 npm run build && node tests/app.mjs`: plays the built site in Chrome (screenshots in `tests/shots/`)

Pushing to `main` builds and deploys to GitHub Pages at https://holidaisy.tarekragab.com (`.github/workflows/deploy.yml`). Set `BASE_PATH` only when serving from a github.io project path instead of a domain.

## Where things live

- `src/planner.ts`: the exact search for the best breaks
- `src/model.ts`: settings and data in, everything the screen shows out
- `src/app/Holidaisy.tsx` and `src/app/View.tsx`: the app, ported from the approved canvas design in `design/`
- `src/app/page-parts.tsx`: page titles, language links and the text below the app
- `src/locales/`: one file per language

## Data

Holidays: date-holidays (CC BY-SA 4.0), with Egypt and the Gulf checked by hand. School holidays: OpenHolidays. Flags: circle-flags (MIT). Fonts: Baloo Bhaijaan 2 and Rubik (SIL OFL).
