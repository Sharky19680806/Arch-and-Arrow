# NeuroKids product page teardown

Source: https://myneurokids.com/products/neurokidsen (fetched 2026-12-01, public HTML and `/products/neurokidsen.json` only).
Raw captures are in `raw/` for reference. They are the site owner's content: do not republish or reuse their copy or images.

## Stack
- Shopify, Dawn 15.2.0 fork (theme "NEW GROKBOT", asset version t/27), product template suffix `neuro-en`
- Poppins (body + headings)
- Custom `ds-*` sections: comparison-table, testimonials, icon-bar, ticker, disclosure, slider
- Kaching Cart (upsell/bundle cart drawer), Klaviyo, promo popup; Loox code present
- No GTM/gtag/fbq inline (pixels likely via Shopify customer events)
- English store plus `fr.myneurokids.com` via hreflang
- Digital product (`requires_shipping: false`), vendor "Restaura"

## Offer ladder (option "Plan")
| Variant | Price | Compare-at | Discount |
|---|---|---|---|
| Focus System | $29.99 | $49.99 | 40% |
| + Emotional Intelligence | $44.99 | $89.99 | 50% |
| + Full Learning System (600 activities) | $69.99 | $174.99 | 60% |

## Section order
1. Announcement ticker (Black Friday)  2. Header  3. Main product (12-image gallery, badges, social-proof pill, H1, benefits, variants, CTA)
4. Rich text: "10 minutes a day" promise  5. Rich text: why it works  6. Image+text
7. Before/After comparison table (5 rows)  8. Testimonials  9. "Everything your child gets"
10. Time-limited offer  11. Icon bar: why choose  12. FAQ (9 Qs)  13. Icon bar: instant access / 10k+ / guarantee
14. Guarantee  15. Footer, policies, promo popup

## Conversion tactics
10-minute effort promise; urgency + strikethrough anchors; guarantee shown twice; objection-handling FAQ; stacked social proof; mobile-first badges/pills.

## Caveats
- Testimonial images are named `Trustpilot_Comments_*` (likely static graphics, not a live widget).
- Health-adjacent claims (ADHD, "visible results in weeks") need your own substantiation if you adapt this.
