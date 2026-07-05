# Sakshi & Hardik — Wedding website

A private, traditional wedding invitation built with semantic HTML, layered CSS and small progressive JavaScript enhancements. Its visual language is temple-inspired, using only deep purple, red and gold. No build step or package installation is required.

## Preview it

Open `index.html` directly, or run a local server from this folder:

```bash
python3 -m http.server 4173
```

Then visit `http://localhost:4173`.

Add `?preview=1` to bypass the invitation cover while editing:

`http://localhost:4173/?preview=1`

## Personalise it

All guest-facing words and details are in `index.html`. Search for `to be announced`, `Winter 2026`, and `India` to replace placeholders.

The colour and type system is at the top of `styles.css` under `:root`. Celebration placeholders use the phrase `To be announced`; replace each with the final date, time and venue.

## Architecture

- JavaScript is progressive enhancement: all mythology, story and celebration content remains available without it.
- CSS is organised into cascade layers: reset, tokens, base, layout, components, motion and responsive.
- Motion respects `prefers-reduced-motion`; scroll work is batched through `requestAnimationFrame`.
- Components use `data-*` hooks in JavaScript so styling classes can evolve independently.
- The top reading line and section-aware navigation communicate progress without adding interface chrome.
- The narrative is intentionally ordered as mythology, the couple's story, then four celebrations.
- Sacred motifs are built in CSS, avoiding heavy image assets and preserving performance.

## Files

- `index.html` — content and page structure
- `styles.css` — design tokens, component system, responsive layout and motion
- `script.js` — isolated interaction modules for the cover, navigation, scene reveals and scroll progress
