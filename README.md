# Maths in 28 Days: sales page

Static, framework-free sales page: `index.html` + `styles.css` + `app.js`, plus `terms.html`, `privacy.html`, `refund.html` and `thank-you.html`. English, prices in euro.

## Run locally
Open `index.html` in a browser, or serve the folder (recommended, so `localStorage` and fonts behave like production):

```
npx serve .
# or
python -m http.server 8080
```

## Edit the settings
Everything configurable is at the top of `app.js`:

| Constant | What it does |
|---|---|
| `BRAND`, `SUPPORT_EMAIL` | Brand name and contact email (shown in header, footer, contact link) |
| `CHECKOUT.starter/booster/complete` | Checkout URL for each package. Until replaced, the buttons show a "not configured" notice |
| `PRICES`, `BUMP_PRICES` | All prices on the page are rendered from these |
| `META_PIXEL_ID` | Your pixel ID. While it is `YOUR_PIXEL_ID_HERE`, nothing loads and a console warning is logged |
| `EXAM_DATE_UTC` | Countdown target. **Verify against the official exam timetable and update every year.** After it passes, the bar and countdowns hide automatically |
| `PAYMENT_METHODS`, `VAT_LINE` | Payment chips and VAT line. Only list what your checkout supports |
| `SHOW_PLACEHOLDERS` | `true` reveals the testimonial and author placeholder blocks (dashed outline). Keep `false` in production |

Text in the static HTML (e.g. the prices in the page's `<noscript>`-safe fallback text, JSON-LD offers, meta description) also contains prices. If you change `PRICES`, search `index.html` for the old values.

## Testimonials
Edit `testimonials.js` (array of `{name, stars, headline, text, verified}`). Only entries with `verified: true` render; the section hides itself if none do. No ratings, scores, review counts or review structured data are used. Do not alter customers' wording.

## Images
The final artwork is in `assets/` (same filenames as the brief; no images of people are used). To change one, overwrite it with the same filename and pixel size.

- `engine-diagram.png` is shown from 640px up; on phones the four step cards carry the same content at readable size.
- `main-guide-flat-cover.png` is available but not used on the page.
- WebP is not wired in, to avoid broken `<picture>` fallbacks. Compress the PNGs, or add WebP sources once every file exists.
- `hero-mockup.png` and `guarantee-badge.png` fall back to a CSS/SVG graphic if the file is missing.
- Cover count: 1 main guide + 5 bonuses + 5 add-ons = 11 covers. Re-check the "11 PDFs" claim against your final files if you use it in ads.

## Deploy
**Vercel:** push the folder to a Git repo, import it in Vercel, framework preset "Other", no build command, output directory `.`.
**GitHub Pages:** push to a repo, Settings → Pages → deploy from branch `main` / root.
Then set the real URL in `<link rel="canonical">`, the Open Graph/Twitter tags and the JSON-LD in `index.html`.

## Tracking and consent
- A cookie banner shows on first visit with three equal buttons: Accept all, Reject all, Settings. The choice is stored in `localStorage` (`me_consent_v1`). "Cookie settings" in the footer reopens it.
- `fbevents.js` is not requested and `fbq` is not called until marketing consent is granted. Withdrawing consent stops all events and calls `fbq('consent','revoke')`.
- Events on this page: `PageView` (on load, post-consent), `ViewContent` once when the offer section is first seen, `InitiateCheckout` on each package button with `value` and `currency: 'EUR'`.
- **`Purchase` is NOT fired on this page.** Fire it on `thank-you.html` (see the comment in that file) or from your checkout.
- `utm_source`, `utm_medium`, `utm_campaign`, `utm_content` are passed through to the checkout links when present.

## Launch checklist
- [ ] Real checkout URLs in `CHECKOUT` (and each checkout's success URL points to `thank-you.html`, where `Purchase` fires)
- [ ] Real `META_PIXEL_ID`; verify in Meta Events Manager that nothing fires before consent
- [ ] `terms.html`, `privacy.html`, `refund.html` completed and reviewed by a qualified person
- [ ] `SUPPORT_EMAIL` and every `support@YOURDOMAIN.com` replaced (also in the legal pages)
- [ ] `EXAM_DATE_UTC` verified against the official timetable
- [ ] Keep proof of permission for each testimonial. Add new testimonials only from real customers of the current guide, with their permission.
- [ ] Author bio only with real details
- [ ] Prices in `PRICES`/`BUMP_PRICES` match checkout; VAT line matches checkout
- [ ] Final product counts verified (58 pages, 152 questions, 28 lessons, 60 questions, 40 flashcards)
- [ ] Real images replace placeholders; canonical/OG URLs updated
- [ ] Consent banner tested (accept, reject, settings, withdraw)
- [ ] Tested on a real phone, including the sticky CTA and 320px width
- [ ] Lighthouse mobile run after real images are in

## Compliance notes (from the brief)
- No fabricated proof: no invented testimonials, counts, ratings, logos or awards. Placeholders are hidden by default.
- No fake scarcity: the only countdown is the real exam date.
- No grade guarantees: the guarantee is conditional on doing the work and is not a promise of any grade.
- No "was" prices; bonuses are labelled "Included" with no value price.
- Exam boards are named only to describe compatibility; the footer carries the non-affiliation disclaimer.
- The buyer is the parent; copy does not address minors as buyers.
- Digital-content and withdrawal wording must match your checkout's own consent text.
