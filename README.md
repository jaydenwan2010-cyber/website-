# Hefesto Sdn. Bhd. — Company Website

A static, dependency-free website for Hefesto Sdn. Bhd., built from the company
profile deck. Five pages, one stylesheet, one script. No build step — open
`index.html` or serve the folder from any static host (GitHub Pages, Netlify,
cPanel, Nginx).

```
index.html      Home — hero, our story, services, sectors, why us, process, contact
about.html      Company story, vision/mission/quality, registrations
services.html   All five divisions with their full scope lists + FAQ
projects.html   Sectors served, filterable
contact.html    Enquiry form, contact details, FAQ
assets/css/style.css
assets/js/main.js
assets/img/     Photography — see assets/img/README.md
```

## Brand

| Token | Value | Use |
| --- | --- | --- |
| Hefesto Orange | `#F97316` | Primary CTAs, accents, the **FE** in the logo |
| Hefesto Green | `#0F4A28` | Top bar, footer, dark bands, secondary buttons |
| White | `#FFFFFF` | Page background |
| Ink | `#0F172A` | Headings and body text |

Headings use **Sora**, body text uses **Inter**, both from Google Fonts. Every
colour, radius, shadow and spacing value is a CSS custom property at the top of
`assets/css/style.css` — change it there and the whole site follows.

The logo renders as **HE·FE·STO** with `FE` in orange, matching the company
profile.

## Content taken from the company profile

All of the following is your real data, transcribed from the deck:

- Company story, vision, mission, and quality & safety statements — verbatim
- 25+ years experience, 300+ projects completed
- CIDB, Tenaga Nasional and Suruhanjaya Tenaga registrations
- The five divisions (Power, Process, ICT, ELV, Energy) and the **complete
  scope list under each service** — all 12 electrical items, all 18 mechanical
  items, all 9 ELV items, EPCC energy scope, and all 7 fit-out items
- Phone `011-6264 3833`, email `hefestosdnbhd@gmail.com`, `www.hefesto.my`
- The tagline "Engineering Your Future", used as the hero headline

## Still to supply

**1. Photography** — every image slot points at a local file under
`assets/img/`. Drop your photos in with the filenames listed in
`assets/img/README.md` and they appear immediately. Until then each slot shows
a designed blueprint panel rather than a broken image, so the site looks
finished either way.

**2. Registered office address** — the deck doesn't include one, so no address
is shown and there is no map section. Send the address and both can be added
(the map is a keyless Google Maps embed, so it needs no API key).

**3. Enquiry form delivery** — the form validates and shows a success message
but **does not send anything yet**. Point it at a form service (Formspree,
Web3Forms, Basin) or your own endpoint, and remove the `e.preventDefault()` in
the submit handler in `assets/js/main.js`.

**4. Social media links** — the Facebook, LinkedIn and Instagram icons in the
top bar and footer are `href="#"`. WhatsApp is already wired to
`011-6264 3833`.

**5. Named projects and client references** — the Sectors page describes the
*types* of work Hefesto does rather than naming specific projects or clients,
because none were listed in the deck. Send real project names, locations and
scopes and they can replace or supplement the sector cards. There are
deliberately no invented client testimonials on the site.

**6. Privacy Policy / Terms** — footer links point at `#`.

**7. Registration numbers** — CIDB grade and registration numbers aren't shown.
Adding them (e.g. "CIDB Grade G7") strengthens the credentials strip.

## Features

- Responsive from 320px up; verified with no horizontal overflow at
  320 / 390 / 834 / 1440px
- Sticky header with a slide-down mobile menu (closes on link click and `Esc`)
- Scroll-reveal animations and count-up statistics, both disabled under
  `prefers-reduced-motion`
- Statistics show their real values in the markup, so they stay correct with
  JavaScript disabled
- Sector filtering, accordion FAQ with `aria-expanded` / `aria-controls`
- Client-side form validation with per-field error messages
- Floating WhatsApp button (pre-filled message) and back-to-top button
- SEO: per-page title, meta description, canonical, Open Graph and Twitter
  tags, one `<h1>` per page, alt text on every image, and `GeneralContractor`
  JSON-LD on the home page
- Performance: no frameworks, no external JS, inline SVG icons, lazy-loaded
  images below the fold. Google Fonts is the only third-party request

## Local preview

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

## Editing notes

The five pages share an identical header, footer and CTA band. If you change
one of those, apply the same change to all five files — there is no templating
layer.
