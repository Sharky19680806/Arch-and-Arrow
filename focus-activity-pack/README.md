# Focus Quest: 100-activity printable pack (Starter tier)

Generated product. Everything is rebuilt from `build.js` + `config.json`.

## Rebuild / rebrand
1. Edit `config.json` (brand name, product title, subtitle, ages, website, accent colour, seed).
2. `node build.js` (needs Node + Playwright with Chromium).
3. Outputs in `dist/`:
   - `FocusQuest-Starter-US-Letter.pdf`, `FocusQuest-Starter-A4.pdf` (123 pages each)
   - `FocusQuest-Starter-Download.zip` (what the customer receives: both PDFs)
   - `store-images/*.png` (cover and sample pages for product gallery / mock-ups)
Change `seed` to produce a completely different set of puzzles.

## Contents (123 pages)
Cover, parent guide (2), 10-week plan, progress tracker, 100 activities (10 skills x 10 levels), answer key (17), certificate.

| # | Activity | Skill |
|---|---|---|
| 1-10 | Maze Mission | Planning |
| 11-20 | Pattern Parade | Patterns & reasoning |
| 21-30 | Odd One Out | Visual attention |
| 31-40 | Memory Grid | Working memory |
| 41-50 | Colour Code | Following instructions |
| 51-60 | Count Quest | Counting & focus |
| 61-70 | Match-Up | Matching & logic |
| 71-80 | Spot the Difference | Observation |
| 81-90 | Connect the Dots | Number order |
| 91-100 | Symbol Hunt | Sustained attention |

All content is original and procedurally generated. Colours use a colour-blind-safe palette and shapes differ by form, so pages also work in black and white.

## Shopify setup
See `listing.md` for product copy, variant plan and delivery steps.

## Next tiers (not built yet)
Plus: emotional-skills cards + extras. Complete: 600-activity system. Add new generators in `build.js` (`TYPES`).
