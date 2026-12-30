# Chedi website

Astro, in Estonian and English, on Cloudflare. The pages are plain files; a small Worker only adds up daily totals.

## Changing a price, a dish or the hours

Everything a manager changes is in two files. On GitHub open the file, press the pencil, change it and press **Commit changes**. The website is rebuilt by itself in a few minutes. If something is written wrongly, the build stops and the website stays as it was.

- `content/menu.json`: one line per dish. The price is a plain number without a euro sign. Both languages, the turning table and the page addresses use this one line.
- `content/restaurant.json`: address, phone, email, the address for groups, booking links, weekly hours and holidays.

A holiday goes into `"holidays"`:

```json
{ "from": "2027-02-24", "closed": true, "note": { "et": "Eesti Vabariigi aastapäev", "en": "Independence Day" } }
{ "from": "2027-12-23", "to": "2027-12-23", "open": "12:00", "close": "18:00" }
```

`"askByPhone"` lists days whose hours are not confirmed. The sign then asks guests to call.

## Where things are

- `src/data/copy.ts`: all texts in both languages, and descriptions of the photographs
- `src/components/`: Opening (the walk through the blossoms to the table), Table (the turntable), Kitchen (the wok film), Chef (Kok Mang Lee), Room (through the real doorway into the dining room), Drape and Feast (the long table behind the curtain), Place (map and contacts), Ending, Foot, Bar (navigation and music), Act (the button with the petal), Book (the booking button), Occasions (the three prepared emails), Photo and Art (pictures), and one file per page
- `src/data/plates.ts`: how large each plate is on the table and how it is turned
- `src/styles/global.css`: colours, sizes and spacing
- `src/assets/scene/`, `src/assets/table/` and `src/assets/dishes/`: the layers and cut-outs, made from Chedi's own photographs
- `src/assets/photos/`: whole photographs. The sizes for phones and computers are made during the build
- `src/scripts/`: what moves. Every page reads and works without it
  - `begin.ts` switches movement on, `orbit.ts` moves the petal on the buttons, `router.ts` changes pages
- `src/styles/petal.css`: the drawings of the petal and the thread, used by every button and link
- `docs/V8.md`: what was wrong in V7 and why, new pictures, tests, and what is still missing
- `docs/V7.md`: what was wrong in V6 and why, the button, and the test results
- `docs/V6.md`: the version before
- `docs/V5.md`: where every picture and sound comes from, which older version is which, and what the kitchen still has to confirm

`npm install`, `npm run dev`, `npm test`, `npm run build`.

## Addresses

Cloudflare builds `main` to the test address and every other branch to a preview of its own. Search engines are told to skip both. Canonical addresses always point to chedi.ee.

chedi.ee is not connected. On the day it moves, after the owner has said yes: add the domain in `wrangler.jsonc` and set the variable `SHARE` to `https://chedi.ee`.

## Statistics

`src/worker/index.ts` counts page openings and button presses per day in the D1 database `chedi-website`. There are no cookies, no addresses and no identifiers.

Map data © OpenStreetMap contributors (ODbL). Fonts: Philosopher, Montserrat, Noto Serif (OFL). Photographs by R. Kooskora and from Chedi's October 2026 shoot. Music: see `docs/V5.md`.
