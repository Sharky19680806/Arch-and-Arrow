# Landing page (preview, static)

Open `index.html` in a browser. No build step, no external dependencies (about 430 KB of images + a 0.5 MB free-sample PDF).

## Make it live
1. Edit the `CONFIG` block at the bottom of `index.html`:
   - `prices`: match your Shopify variant prices (also update the three static prices in the HTML and the JSON-LD in `<head>`).
   - `separate`: what each add-on would cost on its own. Used only for the honest "You save" lines. Confirm these are real, or the savings text will be misleading.
   - `checkout`: paste Shopify links, e.g. `/cart/<variantId>:1`.
   - `guaranteeDays`: must match your actual refund policy (digital goods have special rules in some regions, so check yours).
   - `sale`: leave `null` unless you run a real time-limited sale. A banner only appears before the end date.
   - `reviews`: add genuine parent reviews. The section stays hidden while the list is empty.
2. Replace "YourBrand" (header, footer, JSON-LD) and the footer links.
3. Port to Shopify: copy sections into a Dawn custom section/template, or host this folder and link to it.

## Images and sample
`img/*.webp` are renders of the real pages in `../dist`. `free-sample.pdf` is 5 pages of the Starter PDF (maze, memory, colour code, spot-the-difference, one answer key page). Regenerate both after rebranding the packs.
