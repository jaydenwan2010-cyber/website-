# Content to replace before launch

Instagram blocks automated access to [@raqvictory_ba](https://www.instagram.com/raqvictory_ba/),
so none of the account's real photos, videos, bio or contact details could be
pulled in automatically. Everything below is realistic placeholder content —
the layout and design are final, the words and numbers are not.

## 1. Media — highest impact

Just drop files in with the right names; no HTML edits needed.

- [ ] Photos → `assets/img/` (filename list in `assets/img/README.md`)
- [ ] Videos → `assets/video/` (filename list in `assets/video/README.md`)

## 2. Academy identity

- [ ] Confirm the academy name. Currently **RaqVictory Badminton Academy**,
      derived from the Instagram handle. Appears in every page's `<title>`,
      header logo and footer.
- [ ] Tagline: "Train hard, play smart, win big" (footer, all pages)

## 3. Contact details — `contact.html`

- [ ] Address (currently `Unit 4, 128 Baseline Road, Your Suburb, Your City`)
- [ ] Email (currently `hello@raqvictory.com`)
- [ ] Phone (currently `+1 (555) 012-3456` — a reserved fictional number)
- [ ] Opening hours
- [ ] Google Maps embed — paste your embed `<iframe>` into the `.map-embed` div
- [ ] Remove the "Contact details above are placeholders" note once updated
- [ ] Facebook and YouTube links in the footer are `href="#"` — set them or
      delete those two `.social-btn` links (they appear in every page's footer)

## 4. Numbers used as social proof

Appear in the hero on `index.html` and the stat band on `index.html` +
`about.html`:

- [ ] 350+ players coached
- [ ] 8 certified coaches
- [ ] 60+ tournament medals
- [ ] 6 courts

## 5. Coaches — `coaches.html` and `index.html`

- [ ] Every coach card says "Coach Name" — replace with real names
- [ ] Coach bios and specialty tags
- [ ] Roles: Head Coach, Junior Program Lead, Doubles Specialist, Performance
      Coach, Strength & Conditioning, Adult Program Coach

## 6. Programs, schedule and pricing — `programs.html`

- [ ] Six program descriptions and age ranges
- [ ] All prices: $25 / $32 / $40 / $30 / $75 / $20 per session
- [ ] Membership tiers: Casual, Term Pass ($220 / 10 weeks), Unlimited ($160 / month)
- [ ] The full weekly schedule table (days, times, courts)
- [ ] Remove the "Schedule shown is a template" note once real times are in

## 7. Testimonials — `index.html`

- [ ] Three quotes are written as generic examples and attributed to "Parent",
      "Adult Player" and "Squad Player". Replace with real, permitted quotes and
      names — or delete the section.

## 8. Forms

The trial-booking form (`contact.html`) and the newsletter form (footer,
every page) validate input and show a success message but **do not send
anything**. Wire them up before launch:

- Formspree: set `action="https://formspree.io/f/YOUR_ID"` and `method="post"`
  on the `<form>`, and remove the `e.preventDefault()` handling in
  `assets/js/main.js`
- Netlify Forms: add `netlify` and `name="contact"` to the `<form>` tag
- Or point them at your own backend endpoint
