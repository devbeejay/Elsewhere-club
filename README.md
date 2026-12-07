# ELSEWHERE CLUB

_There’s more beyond the ordinary._

[Live site](https://elsewhere-club-ten.vercel.app) ·
[Case study](https://elsewhere-club-ten.vercel.app/case-study)

ELSEWHERE CLUB is a boutique travel and experience company that curates unique travel
experiences. This repo is its design as a working web app: landing page, discovery, three trip
pages, a three-step booking and an account area. All trips, prices and people are sample content, and no
payment is ever taken. The photos are openly licensed stand-ins, credited at `/photo-credits`.

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # booking, date, filter and form logic
npm run test:e2e # journeys in a real browser, on a wide screen and a phone
npm run build    # type check, then build to dist/
```

TypeScript, React and Vite, with CSS Modules. React is the only runtime dependency.

## Structure

| Folder        | What it holds                                                           | Depends on       |
| ------------- | ----------------------------------------------------------------------- | ---------------- |
| `data/`       | Trip types and sample content                                           | Nothing          |
| `domain/`     | Prices, dates, refunds, filters and form rules. Plain functions, tested | `data`           |
| `services/`   | The payment stand-in                                                    | Nothing          |
| `state/`      | Saved progress, and the rules for which booking step someone can open   | `domain`         |
| `lib/`        | Router, number formats, media queries                                   | Nothing          |
| `components/` | Reusable interface parts                                                | `lib`, `domain`  |
| `pages/`      | One file per screen                                                     | Everything above |
| `styles/`     | Design tokens, then base and type styles                                | Nothing          |

### Main components

- `Shell`: skip link, header, main area and footer
- `Hero`, `FeatureBand`: the two image layouts
- `Timeline`: the route line. It bends where an item has `detour: true`
- `Checkout`: the frame for all booking steps, with a side panel or a bottom bar
- `Form`: `TextField`, `TextArea`, `SelectField`, `ChoiceGroup`, `Choice`, `Switch`, `Stepper`
- `Button`, `ButtonLink`, `Notice`, `ErrorSummary`, `BottomBar`, `TripCard`, `Icon`

The case study is a plain page in `public/case-study/`. The app doesn’t link to it, so usability
test participants don’t come across it.

## Tests

- `src/domain/domain.test.ts`: prices, dates, refunds, filters and form rules, with Node's test runner.
- `tests/e2e/`: Playwright runs the production build on a wide screen and a phone. It covers
  booking, validation, payment answers (`?payment=`), addresses and Back, responsive layout, and
  axe accessibility checks on every screen. The date is fixed at 6 December 2026, so refunds and
  countdowns don’t change as time passes. The first run needs `npx playwright install chromium`.

Tests find things by role, label and visible text, as people do, so a restyle doesn’t break them
but a changed experience does.

## Common changes

- **Colours and spacing:** edit `styles/tokens.css`. Components use purpose tokens such as
  `--action`, never raw colours.
- **Change a photo:** add `public/photos/<id>-<width>.webp` files and an entry in `data/photos.ts`,
  with its licence. It appears on `/photo-credits` automatically.
- **Add a country:** add one entry to `cards` in `data/cardTrips.ts`, with a country code, one
  region and one city named exactly as in `public/places/<code>.json`, and one or more feelings.
  The id and slug come from the title, and it shows on Discover as a card without a page. Give it
  its own photo (see below), or point `photo` at an existing one until you have one. `npm test`
  checks the place names, ids and apostrophes; the browser tests work their counts out from the
  data, so they don't need changing.
- **Add a trip page:** fill in `details` for a trip in `data/trips.ts`. Its page, dates, prices and
  booking follow. End dates and refund deadlines are calculated from the start date.
- **Connect real payments:** replace `services/payments.ts` and keep the function's signature. Use
  the provider's hosted card fields, and send `key` as the idempotency key.
- **Place lists:** the country, region and city dropdowns on Discover use the
  [Countries States Cities Database](https://github.com/dr5hn/countries-states-cities-database)
  (ODbL 1.0, credited on `/photo-credits`). `node scripts/build-places.mjs` rebuilds
  `data/countries.ts` (bundled) and `public/places/<code>.json` (fetched when a country is picked).
  Each trip's `location` must use names from those files; a unit test checks this.
- **Test payment problems:** open any page with `?payment=declined` or `?payment=sold-out`. It
  affects the next payment only.

## Privacy

Progress is kept in `sessionStorage` until the tab closes or someone signs out. Gender, room-sharing
and health answers are never stored, so a refresh asks for them again.

## Before launch

- A server for trips, places, bookings, sign-in and email. Everything here runs in the browser.
- Privacy notice, terms and legal review
- Places held during checkout, so nobody loses one at payment
- Photography of the actual trips, with permission from the people in it, and checked travel and
  safety information
- Remove the `X-Robots-Tag` header in `vercel.json`, which keeps the site out of search results
