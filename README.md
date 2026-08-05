# VOLTMEC — M&E Engineering Company Website

A static, dependency-free website for a Malaysian Mechanical & Electrical (M&E)
engineering contractor. Five pages, one stylesheet, one script. No build step —
open `index.html` or serve the folder with any static host (GitHub Pages,
Netlify, cPanel, Nginx).

```
index.html      Home — hero, about, services, projects, why us, process,
                testimonials, contact
about.html      Company story, mission/vision/values, safety & quality
services.html   The four service disciplines in detail + FAQ
projects.html   Filterable portfolio (8 projects, 4 sectors)
contact.html    Enquiry form, contact details, map, FAQ
assets/css/style.css
assets/js/main.js
```

## Brand

| Token | Value | Use |
| --- | --- | --- |
| White | `#FFFFFF` | Page background |
| Engineering Orange | `#F97316` | Primary CTAs, accents, icons |
| Professional Blue | `#0066FF` | Secondary CTAs, technical accents |
| Dark Navy | `#0F172A` | Headings, footer, dark bands |

Headings use **Sora** (falls back to Poppins/Montserrat), body uses **Inter**
(falls back to Roboto). Both load from Google Fonts. All colours, radii,
shadows and spacing live as CSS custom properties at the top of
`assets/css/style.css` — change them there and the whole site follows.

## ⚠️ Placeholders you must replace before going live

Everything below is realistic sample content, not real data.

**1. Company identity** — the name *Voltmec Engineering Sdn Bhd*, the logo
lockup, phone `+603-8080 1288`, WhatsApp `+6012-345 6789`, email
`enquiry@voltmec.com.my`, and the Puchong address are all invented. They appear
in the top bar, header, contact section, footer and (on the home page) the
JSON-LD block. Search and replace across all five `.html` files.

**2. Photography** — image slots point at Unsplash URLs that I could not verify
from the build environment (outbound image requests are blocked there). Each
photo sits on a `.media` frame that renders a designed blueprint panel with a
technical icon underneath. If a photo fails to load, `assets/js/main.js` hides
the broken `<img>` and the blueprint panel shows through, so the page never
displays a broken-image icon — but **you should swap in your own project
photography**. Replace the `src` on each `<img>` inside a `.media` element; the
frame, aspect ratio and hover behaviour stay as they are.

**3. Credentials strip** — the home page shows *CIDB Registered, Suruhanjaya
Tenaga, BOMBA Compliance, ISO 9001 Practices, DOSH Safety, MS IEC Standards*.
These are the badges a Malaysian M&E contractor typically carries. **Only keep
the ones you actually hold**, with your real registration grade and numbers.

**4. Projects, testimonials and statistics** — the eight portfolio entries,
three client quotes, and the `10+ / 100+ / 50+` figures are illustrative.
Replace them with your own before publishing.

**5. Map** — both maps embed a Google Maps search for the placeholder address
(`https://www.google.com/maps?q=...&output=embed`, no API key needed). Update
the `q=` parameter, or paste the embed code from *Google Maps → Share → Embed a
map*.

**6. Enquiry form** — the form validates on the client side and shows a success
message, but **does not send anything anywhere**. Wire it to a backend before
launch: point the `<form>` at a form service (Formspree, Web3Forms, Basin) or
your own endpoint, and remove the `e.preventDefault()` submit handler in
`assets/js/main.js`.

**7. Social links and legal pages** — footer and top-bar social icons are
`href="#"`. Privacy Policy and Terms link to `#`.

## Features

- Responsive from 320px up; verified with no horizontal overflow at 320/390/834/1440
- Sticky header with a slide-down mobile menu (closes on link click and on `Esc`)
- Scroll-reveal animations and count-up statistics, both fully disabled under
  `prefers-reduced-motion`
- Statistics show their real values in the markup, so they stay correct with
  JavaScript disabled
- Project filtering by sector
- Accordion FAQ with `aria-expanded` / `aria-controls`
- Client-side form validation with per-field error messages
- Floating WhatsApp button (pre-filled message) and back-to-top button
- SEO: per-page title, meta description, canonical, Open Graph and Twitter
  tags, one `<h1>` per page, alt text on every image, and `GeneralContractor`
  JSON-LD structured data on the home page
- Performance: no frameworks, no external JS, inline SVG icons, lazy-loaded
  images below the fold, an SVG data-URI favicon. Google Fonts is the only
  third-party request

## Local preview

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

## Editing notes

The five pages share an identical header, footer, CTA band and contact block.
If you change one of those, apply the same change to all five files — there is
no templating layer.
