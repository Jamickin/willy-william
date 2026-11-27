# Requirements

## What we know

- **Name:** Resolute Beauty Spa (owner: William)
- **Services:** Massage, Nails, Eyelashes, Makeup
- **Tagline:** "Your beauty. Our passion." / "Unwind. Refresh. Glow."
- **Address:** 69 Selma Avenue, Newlands, Pretoria
- **Phone / WhatsApp:** 081 357 6861
- **Opens:** 9am (closing times and days not confirmed)
- **Brand:** taken from the poster in `assets/brand/`: marble cream, soft blush pinks,
  deep wine for the wordmark, gold details, swash "R" serif wordmark
- **Audience:** mostly on phones, often on prepaid data, so mobile first, light pages and
  WhatsApp as the main channel
- **Budget:** R3 000 total. 50% deposit after the demo, 50% on handover.

## Questions for William

Business
- [ ] Opening hours for each day, including Sunday and public holidays
- [ ] Email address and social links (Instagram, Facebook, TikTok)
- [ ] Domain: does he have one? If not, which one to register (e.g. resolutebeautyspa.co.za)

Menu
- [ ] Full list of treatments with **real prices** and how long each takes
- [ ] Any packages or specials (e.g. mani + pedi, matric dance or bridal packages)
- [ ] Payment methods at the spa (cash, card, EFT, SnapScan)

Bookings
- [ ] How many people work at the same time? (two nail stations and one massage bed in the photos)
- [ ] Should clients choose a specific person?
- [ ] Deposit to secure a booking? Cancellation or late policy?
- [ ] How much notice he needs (the demo allows bookings from 1 hour ahead, up to 3 weeks out)
- [ ] Is WhatsApp-first booking OK, or does he want automatic confirmations?

Photos
- [ ] More photos: the team, finished nails, lashes and makeup work, the outside and entrance

## Phase 2: after the deposit

Finish the demo into the live site:

1. Real menu, hours and photos
2. Domain and hosting, link previews, Google Business Profile
3. Test bookings with William on his phone
4. Handover: short guide on changing prices in `js/data.js`

### Booking options (to agree with William)

| Option | How it works | Running cost |
| --- | --- | --- |
| **A. WhatsApp booking** (what the demo does) | Client sends a ready-typed booking on WhatsApp; William confirms by reply | None |
| **B. A + booking log** | Same as A, plus each booking request is saved to a Google Sheet William can see | None (free Google account) |
| **C. Live availability** | Booked times disappear for other clients; small admin page to see and block times | Needs a database and more build time; more than the current budget |

Option A or B fits the R3 000 budget. C could be a later upgrade.
