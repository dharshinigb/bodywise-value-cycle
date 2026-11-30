# Bodywise Value Cycle — submission prototype

## Run locally
1. Extract the ZIP.
2. Open the project folder in VS Code.
3. Run `index.html` using Live Server.

The site uses Google Fonts and GSAP from CDNs when an internet connection is available. Core navigation, calculations and saved plans have a local fallback if GSAP does not load.

## Product configuration
All product settings are centralised in `js/data.js`. Customers cannot edit the pack size, assumed quantity per application, application frequency, estimated bottle duration or planning period.

### Current prototype inputs

| Product | Pack size | Assumed daily usage | Estimated bottle duration | Planning period |
|---|---:|---:|---:|---:|
| Advanced Hair Growth Serum Roll On | 60 ml | 2 ml/day | 30 days | 90 days |
| 4% AHA/BHA Underarm Roll On | 50 ml | 1 ml/day | 50 days | 120 days |
| 10% Niacinamide Body Lotion | 200 ml | 2 ml/day | 100 days | 60 days |
| 5% AHA BHA Exfoliating Body Wash | 250 ml | 5 ml/day | 50 days | 180 days |

The planning periods are project assumptions selected for the prototype, not verified Bodywise treatment recommendations or guaranteed results timelines. Daily usage inputs, bundle prices and bundle offers are also modelling assumptions unless separately verified against official product guidance and current pricing. The body wash's 5 ml/day is a simplifying calculation assumption; its label directions should be checked before using this as customer guidance.

## Calculation rules
- Daily usage (ml) = assumed ml per application × assumed applications per day.
- Estimated bottle duration (days) = pack size (ml) ÷ daily usage (ml), rounded down to a whole day.
- Bottles required = ceiling(planning period ÷ estimated bottle duration).
- For a k-pack: packs to buy = ceiling(bottles required ÷ k); supplied quantity = packs to buy × k; total price = packs to buy × pack price.
- Savings are calculated against buying the exact number of required bottles individually. A bundle may supply extra bottles; the interface shows supplied quantity and extra quantity through the comparison.

## Features
- Home page explaining the Value Cycle.
- Four-product catalogue and product detail pages.
- Value Plan with estimated bottle quantity, total spend, cost per day, bundle comparisons and expandable "Why this plan?" calculation.
- My Journey for saved plans and bottle-use progress.
- Business Insights is not included in the customer-facing experience.

## Product photographs
Place the product photographs in `assets/products/` using these exact filenames:
- `hair-growth-serum.png`
- `underarm-roll-on.png`
- `niacinamide-body-lotion.png`
- `body-wash.png`

The current uploaded project does not include these image files, so the site will show a neutral placeholder until they are added. Do not rename the files unless the corresponding paths in `js/data.js` are also updated.

## Project files
- `index.html` — page structure and navigation.
- `css/styles.css` — styling and responsive layouts.
- `js/data.js` — product settings and assumptions.
- `js/app.js` — calculations, routing, saved plans and rendering.
