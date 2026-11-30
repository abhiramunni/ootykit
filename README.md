# OotyKit — Kovoor to Ooty, 19–20 Dec 2026, Sorted

**Live:** https://abhiramunni.github.io/ootykit/

Two days in the clouds. One plan, ten people, zero surprises. OotyKit plans the locked Ooty run from Kovoor, Kozhikode — Saturday 19 to Sunday 20 December 2026, ten people in two cars (Verna 2012 + i10 2011) — with the route, the day plan, the convoy seats, the fuel maths, the ₹3,290-a-head budget, packing and places. All on your device, no account, no server.

## What it does

- **Live countdown** — ticking down to the 04:30 Saturday departure (and to the 5 PM Sunday exit once the trip is underway).
- **The forest rule, up front** — the road through Mudumalai closes to private cars 9 PM–6 AM. The whole plan is timed backwards from leaving Ooty by 5:00 PM on Sunday.
- **The route, stop by stop** — Kovoor → Mukkam → Nilambur → Nadukani Ghat → Gudalur → Ooty, 185 km each way, with times, distances and a note per stop. Tap any stop for the full note. Separate Up (Sat) and Down (Sun) views.
- **Two days, hour by hour** — a checkable timeline for Saturday and Sunday with a progress ring per day, including the 06:30 Doddabetta sunrise and the 17:00 hard deadline.
- **The convoy** — ten seat slots across the two cars. Tap a seat, type a name, it saves. The Verna leads, the i10 follows.
- **Fuel maths, worked out live** — round-trip distance and petrol price are editable; litres and rupees per car update instantly (Verna 16 km/l, i10 18 km/l). At 370 km and ₹113.79/litre: Verna ₹2,631, i10 ₹2,339, ₹4,970 total, ₹497 a head — ₹13 a head under the ₹510 fuel budget.
- **Money** — the locked ₹3,290-a-head budget (fuel ₹510, stay ₹600, food ₹1,600, tolls & parking ₹80, tickets ₹500; ₹32,900 for the group), with editable lines and a who-has-paid tracker.
- **Packing** — 16 items in four groups (warm clothes, food & snacks, car kit, papers & money) with a progress ring, plus your own extras.
- **Places** — eight places worth the stop (Botanical Gardens, Doddabetta Peak at 2,637 m, Rose Garden, Ooty Lake, Tea Factory & Museum, Pykara Lake & Falls, Pine Forest, the toy train — running again since 19 Nov 2026). Add any place straight into Day 1 or Day 2.
- **December weather, honestly** — days 15–20°C, nights 5–8°C, mostly dry, frost possible at dawn.
- **Six guides** — the 9 PM forest rule, the Nilgiris e-pass, ghat driving in convoy, what to wear, where to eat, and the toy train.
- **Settings** — copy a plain-text trip summary for the group, reset the roster and payments, or erase everything (two taps).

## Design

Warm editorial palette (ivory paper, espresso ink, bronze, amber, terracotta), Fraunces + Inter, a full-screen cinematic intro with an animated mountain mark and staggered title (quick version on return visits), Ken Burns drift on the two AI-generated photos, a 3-step onboarding tour, and a "journey atlas" layout built around the route spine — structurally different from the shelf and clipboard layouts of the last two apps.

## Facts, checked 30 Nov 2026

- Route: Kovoor → Mukkam → Nilambur → Nadukani Ghat → Gudalur → Ooty, ~185 km, ~5½ hours of driving plus stops.
- Forest closure: the Bandipur–Mudumalai highway closes to private cars 9 PM–6 AM (Supreme Court-backed). Tourist vehicles entering the Nilgiris need a free e-pass.
- December in Ooty: days 15–20°C, nights 5–8°C, ~50 mm rain for the month (IMD long-term averages).
- Doddabetta Peak: 2,637 m, the highest point in Tamil Nadu. Botanical Gardens: laid out 1848, 55 acres, fossil tree.
- Nilgiri Mountain Railway: running again since 19 Nov 2026 after landslides stopped it 24 Oct–18 Nov.
- Budget and fuel numbers are the trip's own plan figures (29 Nov 2026). Re-check the e-pass and the toy train the day before you leave — both rules have changed more than once this year.

## QA

- 67/67 headless jsdom assertions pass (`qa-test.js`), `node --check` clean on both `index.html` and `index-publish.html`, zero uncaught JS errors, no pictographic emoji, `esc()` regex verified exactly once in both files.
- Hand-verified numbers: budget ₹3,290 pp / ₹32,900 group; fuel Verna 23.13 L ₹2,631, i10 20.56 L ₹2,339, total ₹4,970, ₹497 pp; fuel at 400 km totals ₹5,373.
- Publish chunks reassemble byte-identically to `index-publish.html`.

## Files

- `index.html` — the app, self-contained (photos embedded as base64)
- `index-publish.html` — the published file (same app, photos as repo-root `.webp` files)
- `ootykit-hero.webp`, `ootykit-flatlay.webp` — the two photos
- `qa-test.js`, `inject.py`, `make-publish.py`, `split-publish.py`, `pubchunks/` — QA and publish tooling
- `LICENSE` (MIT), `MANIFEST.txt`
Live verified 30 Nov 2026: https://abhiramunni.github.io/ootykit/ renders (intro → hero → countdown → route, both photos). 67/67 jsdom QA assertions pass.
