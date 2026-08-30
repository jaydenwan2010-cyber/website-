# BLUO CREATIVE — Digital Universe

A five-page, WebGL-driven marketing site for BLUO CREATIVE, a digital creative studio.
Static HTML/CSS/JS — no build step, no framework. Open `index.html` or serve the folder.

## Pages

| File | Section |
| --- | --- |
| `index.html` | Hero, services preview, digital-universe planet, featured projects, mascot moment |
| `about.html` | Origin story, IDEA → GROW journey, studio principles |
| `services.html` | Nine expandable service worlds |
| `projects.html` | Filterable portfolio with full-screen case studies |
| `contact.html` | Communication portal, transmission form |

## Assets

- `assets/css/style.css` — design system (tokens, glass/holographic components, responsive rules)
- `assets/js/universe.js` — WebGL layer: procedural 3D mascot, starfields, planet, scroll-driven cameras
- `assets/js/main.js` — navigation, scroll reveals, 3D tilt, accordion, filters, case studies, form
- `assets/img/logo.svg` — the BLUO CREATIVE wordmark

## Brand notes

- The **logo** and the **mascot** are separate brand elements. The one-eyed alien never appears inside the wordmark.
- The mascot is built procedurally in Three.js (`createMascot()` in `assets/js/universe.js`) — it idles, blinks,
  tracks the cursor and waves. Adjust scale/placement per scene where each `Stage` is created.
- Palette: `#050816` deep space navy, `#1769ff` electric blue, `#38bdf8` cyan, `#4d8dff` bright blue,
  `#ffffff` text, `#a7b0c0` secondary text.
- Type: Space Grotesk (display) + Inter (body), loaded from Google Fonts.

## Dependencies

Three.js r128 is loaded from cdnjs at runtime. If it fails to load — or the device has no WebGL —
the site detects it, sets `.no-webgl` on `<html>`, and falls back to CSS gradient atmospherics with all
content intact. `prefers-reduced-motion` disables animation everywhere.

## Before launch

- Point the contact form at a real endpoint (see `#transmit-form` handling in `assets/js/main.js`);
  it currently runs the transmission animation client-side only.
- Replace placeholder contact details, project case studies and metrics with real content.
