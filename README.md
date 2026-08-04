# RaqVictory Badminton Academy — Website

A static, black-and-red themed website for the academy. No build step, no
dependencies — open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
# then visit http://localhost:8000
```

## Pages

| File | Purpose |
| --- | --- |
| `index.html` | Home — hero video, programs preview, why us, highlight reel, coaches, testimonials |
| `about.html` | Story, coaching philosophy, facility, player pathway |
| `programs.html` | All six programs, weekly schedule table, membership pricing, FAQ |
| `coaches.html` | Head coach feature, full coaching team, coaching standards |
| `gallery.html` | Highlight video, filterable photo/clip grid with lightbox |
| `contact.html` | Trial booking form, academy details, map slot, FAQ |

## Structure

```
assets/
  css/style.css   all styling + design tokens (:root)
  js/main.js      nav, scroll reveal, count-up stats, FAQ, gallery filter, lightbox, forms
  img/            your photos (plus ph-*.svg placeholders)
  video/          your videos
```

## Adding your own photos and videos

Every image and video slot already points at a real filename and falls back to
a placeholder graphic when that file is missing. **You do not need to edit any
HTML — just drop files in with the right names.**

See `assets/img/README.md` and `assets/video/README.md` for the full filename
list.

## Changing the colours

All colours live in the `:root` block at the top of `assets/css/style.css`:

```css
--red:        #e11226;   /* primary red */
--red-bright: #ff2d3f;   /* hover / highlight red */
--bg:         #08080a;   /* page black */
--bg-panel:   #101014;   /* card + alternating section black */
```

## Before going live

Placeholder content that needs replacing is listed in `CONTENT-TODO.md`.

The contact and newsletter forms are front-end only — they validate input and
show a success message, but do not send anything. Connect them to a form
service (Formspree, Netlify Forms, Google Forms) or your own endpoint before
launch.
