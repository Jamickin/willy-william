# Handoff: Resolute Beauty Spa demo

## Where things stand

- The demo site is finished and tested: home page, treatment menu, and the 4-step
  booking that sends to William's WhatsApp (081 357 6861).
- Everything is on the branch **`ccr-a2427f87-e091w0`**. It is **not on Netlify yet**.
- Treatments, prices and opening hours are **samples** (`js/data.js`). The site shows a
  small "sample prices" note until you turn it off.
- Netlify is already set up in the repo: `netlify.toml` runs `node scripts/build.js`,
  which builds the public site into `dist/`.

## 1. Pull it to your PC

```bash
git clone https://github.com/Jamickin/willy-william.git
cd willy-william
git checkout ccr-a2427f87-e091w0
```

Already cloned? `git fetch origin` then `git checkout ccr-a2427f87-e091w0`.

To look at it locally, double-click `index.html`, or run `npx serve .`.

## 2. Put it on Netlify (pick one)

> Always deploy the built **`dist/`** folder, never the whole repo folder. The repo
> contains `docs/requirements.md` (your quote and notes) and the original photos;
> the build leaves those out.

### A. Link the GitHub repo (recommended: Netlify builds it and redeploys on every push)

1. app.netlify.com → **Add new site** → **Import an existing project** → **GitHub**.
2. Authorise Netlify and pick **Jamickin/willy-william**.
3. Branch to deploy: **`ccr-a2427f87-e091w0`** (or `main` if you merge it first).
4. Build settings fill in from `netlify.toml` (command `node scripts/build.js`,
   publish directory `dist`). Leave them and click **Deploy**.
5. **Site configuration → Change site name**, e.g. `resolute-beauty-spa`, which gives
   you `https://resolute-beauty-spa.netlify.app`.
6. **Deploys → Trigger deploy → Deploy site** once more after renaming, so the
   WhatsApp link preview uses the new address.

### B. Netlify CLI

Choose the site name first, then build with that address and deploy:

```powershell
npx netlify-cli login
$env:SITE_URL="https://resolute-beauty-spa.netlify.app"; node scripts/build.js   # PowerShell
# cmd:      set SITE_URL=https://resolute-beauty-spa.netlify.app && node scripts/build.js
# Mac/bash: SITE_URL=https://resolute-beauty-spa.netlify.app node scripts/build.js
npx netlify-cli deploy --dir dist --prod
```

The first deploy asks you to create or link a site. Create one with the same name. If
the name is taken, rebuild with the address you got and deploy again.

### C. Netlify Drop (quickest, no setup)

1. `node scripts/build.js` (add `SITE_URL` as in B if you know the address).
2. Sign in at app.netlify.com/drop first, so the site doesn't expire.
3. Drag the **`dist`** folder onto the page. To update it later, open the site's
   **Deploys** tab and drag a new `dist` folder in.

## 3. Check before you send the link

- [ ] Open it on your phone and click through a booking up to the "Check and send" screen.
- [ ] **Heads-up:** pressing "Send booking on WhatsApp" messages **William's real number**.
      Either tell him it's a test, or skip that last tap.
- [ ] Paste the link into a WhatsApp chat with yourself. The preview should show the
      lounge photo (only if the build had the site address, see step 2).
- [ ] Google won't list it: the build adds a `noindex` header while it's a demo.

### Message to William (edit as you like)

> Hi William, here's the first version of the Resolute Beauty Spa website: LINK
> Open it on your phone and try a booking; it comes through to your WhatsApp.
> Prices and opening hours are placeholders for now.
> To carry on I'll need the 50% deposit (R1 500), your price list with how long each
> treatment takes, and your opening hours. Then I'll finish it, set up the domain and
> hand it over for the remaining R1 500.

## 4. After the deposit: finishing and going live

1. Get the answers in `docs/requirements.md` (real menu, hours, staff, deposit policy).
2. Put the real menu and hours in **`js/data.js`** and set `samplePrices: false`.
3. Domain: in Netlify go to **Domain management → Add a domain**. Buy it there, or point
   DNS from a `.co.za` registrar. HTTPS is automatic. Once it's the primary domain, the
   build uses it for link previews by itself.
4. Let Google in: add an environment variable **`INDEX` = `1`** in Netlify
   (Site configuration → Environment variables), then redeploy.
5. Set up a Google Business Profile that links to the site.
6. Payments, if William wants deposits online: the simplest route is a Yoco or PayFast
   payment link on the confirmation screen. A full checkout is a bigger job; price it
   separately.

## Things to know

- **Booking:** clients send a ready-typed request on WhatsApp and William confirms by
  replying. The times shown follow opening hours, but they aren't checked against
  bookings he already has. Live availability would need a database (option C in
  `docs/requirements.md`) and is beyond this budget.
- **Content** is all in `js/data.js`. The phone number also appears in the links in
  `index.html` and `book.html`; search for `27813576861`.
- **Build:** `node scripts/build.js` needs no packages, just Node 16.7 or newer.
- More detail is in `README.md`.
