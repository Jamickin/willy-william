# Resolute Beauty Spa

Website for **Resolute Beauty Spa**, 69 Selma Avenue, Newlands, Pretoria (owner: William).
Massage, nails, eyelashes and makeup.

The main job of the site is **bookings**. Most clients will visit on a phone, often on
prepaid data, so the site is built mobile first, loads fast, and books through WhatsApp,
which every client already has.

> **Status: demo.** It works from start to finish, but the treatments, prices and opening
> hours in `js/data.js` are **samples** until William sends the real ones.

## What's in the demo

- **Home page** (`index.html`): the brand look from the poster (cream, blush and wine with
  gold details), the treatment menu with prices, "how booking works", photos of the space,
  address, opening hours with a live "Open now" badge, and a sticky **Book** bar on phones.
- **Booking page** (`book.html`) in 4 steps:
  1. Choose one or more treatments (running total and time)
  2. Pick a day and time (only times that fit inside opening hours and the treatment length)
  3. Name, cellphone and an optional note (remembered on that phone for next time)
  4. Review, then **Send booking on WhatsApp**, which opens WhatsApp with the booking
     already typed out to 081 357 6861. SMS and phone are offered as fallbacks.

  After sending, the client sees a confirmation with a reference number and an
  "Add to my calendar" button.
- Every "Book" button on the menu links straight to that treatment
  (`book.html?s=gel-overlay`), so William can share direct links on WhatsApp and Instagram.

### Built for cheap phones and expensive data

- No frameworks and no build step: plain HTML, CSS and JavaScript.
- First visit to the home page is about 230 KB (photos as WebP, self-hosted fonts). The
  booking page adds about 85 KB.
- The phone's **back button** steps back through the booking instead of leaving the page.
- If the phone reloads the page while the client is in WhatsApp, their progress is still there.
- Works on screens down to 320 px wide. It can also be added to the home screen like an app.

## Editing content

Everything that changes lives in **`js/data.js`**:

- `phoneDisplay`, `phoneIntl`, `address`, `mapsUrl`
- `hours`: opening hours per day (`null` = closed)
- `booking`: time between slots, minimum notice, how many days ahead people can book
- `categories`: treatments with name, description, minutes and price
- `samplePrices`: set to `false` once the real menu is in (hides the "sample prices" note)

The phone number is also written into the links in `index.html` and `book.html`. Search
for `27813576861` if it ever changes.

## Running it locally

Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

## Hosting

It's a static site, hosted on Netlify (step by step in **[HANDOFF.md](HANDOFF.md)**).

`node scripts/build.js` copies only the public files into `dist/`, which is what gets
published. `docs/`, `assets/` and this README stay private. While it's a demo the build
also adds a `noindex` header, and on Netlify it turns the link-preview image into a full
URL. `netlify.toml` runs this build automatically when the GitHub repo is linked.

## Before going live

- [ ] Real treatments, prices and durations in `js/data.js`, then `samplePrices: false`
- [ ] Confirm opening hours (the demo assumes Mon to Fri 9 to 6, Sat 9 to 4, Sun closed)
- [ ] Domain added in Netlify (link previews pick it up automatically)
- [ ] Set `INDEX=1` in Netlify's environment variables so Google can list the site
- [ ] Test a real booking on William's phone
- [ ] Optional: Google Business Profile pointing to the site

## Project layout

```
index.html            Home page
book.html             Booking flow
css/styles.css        All styles (mobile first)
js/data.js            Business details, hours and treatment menu  <- edit this
js/common.js          Shared helpers (formatting, hours, links)
js/main.js            Home page behaviour
js/book.js            Booking flow
fonts/                Cormorant Garamond, Jost, Pinyon Script "R" (SIL Open Font License)
img/                  Web-optimised photos (WebP + JPEG) and app icons
assets/images/        Original photos from William
assets/brand/         Original poster (source of the colours and logo style)
scripts/build.js      Builds the public site into dist/ (used by Netlify)
netlify.toml          Netlify build and cache settings
HANDOFF.md            How to deploy, what to send William, next steps
docs/requirements.md  What we know, open questions, phase 2 options
```

Credits: fonts from Google Fonts (SIL Open Font License). WhatsApp icon from Simple Icons (CC0).
