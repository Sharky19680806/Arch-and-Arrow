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

## Plus tier: "Focus System + Emotional Intelligence" (built)
`node build-plus.js` builds the **Feelings & Calm add-on** (44 pages, US Letter + A4):
- parent guide; 24 cut-out cards (16 feelings with drawn faces, 8 calm-down ideas)
- daily feelings check-in, weekly mood tracker, calm-down menu, 5-4-3-2-1 senses page
- 30 activities, numbered 101-130: Face Match, Feeling Detective, Calm Breathing, Feelings Thermometer, Kindness & Me
- answer/discussion key, progress tracker, certificate
Outputs: `dist/FocusQuest-Plus-Feelings-*.pdf`, `dist/store-images-plus/`, and `dist/FocusQuest-Plus-Download.zip` (Starter PDFs + Plus add-on PDFs; the Plus customer receives this).

## Complete tier: "Full Learning System" (built)
`node build-complete.js` builds **480 more activities** in four level volumes (142 pages each, US Letter + A4):

| Vol | Level | Ages | Activities |
|---|---|---|---|
| 1 | 1 | 4+ | 131-250 |
| 2 | 2 | 6+ | 251-370 |
| 3 | 3 | 8+ | 371-490 |
| 4 | 4 | 10+ | 491-610 |

12 types x 10 activities per volume: Pencil Control, Count & Write, Letter Hunt, Number Sequences, Math Workout, Word Search, Sudoku Kids (new), plus Maze Pro, Spot the Difference Pro, Connect the Dots Pro, Memory Challenge, Colour Code Pro (extended to level 4). Every page except Pencil Control has an answer key (uniqueness-checked sudoku, placed-word search, computed maths).
Total across tiers: Starter 100 + Plus 30 + Complete 480 = **610 activities**.

Outputs: `dist/FocusQuest-Complete-Vol{1-4}-{US-Letter,A4}.pdf`, `dist/store-images-complete/`.
The Complete customer receives all tiers: `dist/FocusQuest-Complete-Download.zip` (Starter + Plus + 4 volumes, about 52 MB).
Large generated Complete PDFs/zip are git-ignored; rebuild with `node build.js && node build-plus.js && node build-complete.js`.

## Landing page
`landing/index.html` is a static preview of the sales page (real page images, three-tier picker, free sample, FAQ, sticky mobile buy bar). See `landing/README.md` for the `CONFIG` block and go-live steps.

## Website
`node build-site.js` builds the full 18-page static site from `website-src/` into `website/`. See `website-src/README.md` for the config and go-live checklist.


## What makes the packs stand out (v2)
- **Zip the explorer + four quest worlds** (Space, Ocean, Dino, Jungle): `brand-art.js`. Default PDFs use Space; `THEME=ocean node build.js` rebuilds in another theme.
- **Tips and QR hints on every page**: each page has a tip from Zip and a QR code to a hints page with a read-aloud button. The QR codes point to the `domain` in `website-src/site.config.json` (placeholder `yourbrand.com`). **Rebuild the packs after setting your real domain.**
- **Calm & ink-saver editions** of Starter and Plus (`*-Calm-*.pdf`): no decoration, light grays, wider spacing.
- **Bonus kits for every pack**: `build-bonus.js` makes the Quest Rewards Kit (22 pages) and Game Box (15 pages).
- **Free web tools**: Puzzle Maker (same generators, runs in the browser, personalised, calm / easy-read / large-print / ink-saver) and Level Finder. The engine is bundled by `build-engine.js`.
- **Credibility kit** in `docs/`: pilot plan, reviewer outreach, draft curriculum map, claims checklist. These need real people, so they are templates.

## Full build order
`npm install` (QR library), then
`node build.js && node build-plus.js && node build-complete.js && node build-bonus.js && node build-engine.js && node build-site.js && node build-preview.js`
Bundles (`dist/FocusQuest-{Starter,Plus,Complete}-Download.zip`) are git-ignored; recreate with `zip` as in the release notes.

## Ideas for a next version
Illustrated characters (replace geometric art), reading-comprehension pages, handwriting/letter-formation sheets for ages 3-5, more word lists and puzzle types.
