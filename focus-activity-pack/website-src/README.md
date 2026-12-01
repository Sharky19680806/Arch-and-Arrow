# Website source

Static, dependency-free website (18 pages). Edit here, then run `node build-site.js` to regenerate `../website/`.

- `site.config.json`: brand name, domain, email, prices, Shopify checkout links, form endpoint, guarantee days, optional sale, genuine reviews.
- `styles.css`, `site.js`: shared styles and behaviour.
- Page copy and structure live in `../build-site.js` (home, shop, 3 product pages, free sample, 3 guides, FAQ, about, contact, refund/privacy/terms, thank-you, 404, sitemap, robots).
- Images and the free sample come from `../landing/` (rebuild those after rebranding the packs).

## Go live checklist
1. Set `brandName`, `productName`, `domain`, `email` in `site.config.json`.
2. Paste your Shopify checkout links into `checkout` (e.g. `/cart/<variantId>:1` or full product URLs). Until then the buy buttons show a "preview only" note.
3. Confirm `prices` and `separate` (the "you save" lines are computed from `separate`, so they must be real).
4. Optional: set `formEndpoint` to a form service (Formspree, Netlify Forms, Kit/Mailchimp endpoint) for the free-sample and contact forms. Without it the sample is a direct download and the contact form opens the visitor's email app.
5. Rewrite `about.html` copy, and replace the [bracketed] items in refund/privacy/terms. They are templates, not legal advice. Have them reviewed for where you operate.
6. Add real reviews to `reviews` only when you have them (the section hides while empty).
7. Rebuild (`node build-site.js`) and publish the `website/` folder to any static host (Netlify, Vercel, Cloudflare Pages, GitHub Pages). The sitemap uses `domain`.
8. Point Shopify's post-purchase page at `thank-you.html` if you like.

## Single-file preview
`node build-site.js && node build-preview.js` bundles the whole site into `preview/site-preview.html` (about 2 MB, images, CSS, JS and sample PDF inlined, hash-routed). Open it in any browser, no server or other files needed. Demo-only: buy buttons and forms do not submit.
