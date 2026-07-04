# Sakshi & Hardik — Wedding website

A private, cinematic wedding invitation built with semantic HTML, layered CSS and small progressive JavaScript enhancements. No build step or package installation is required.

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

The colour and type system is at the top of `styles.css` under `:root`.

The RSVP form currently saves only to the guest's browser. Before sharing the website, replace the local preview handler in `createRsvp()` with your chosen form service or database.

## Architecture

- JavaScript is progressive enhancement: content and native Guest Guide accordions remain available without it.
- CSS is organised into cascade layers: reset, tokens, base, layout, components, motion and responsive.
- Motion respects `prefers-reduced-motion`; scroll work is batched through `requestAnimationFrame`.
- Components use `data-*` hooks in JavaScript so styling classes can evolve independently.
- The top reading line and section-aware navigation communicate progress without adding interface chrome.
- The family section is an editorial album: two home spreads, optional portrait notes and a household register designed to scale by duplicating `.household` groups.
- Portrait notes use one native accessible dialog. The visible portrait captions and extended-family register remain readable without JavaScript.

## Files

- `index.html` — content and page structure
- `styles.css` — design tokens, component system, responsive layout and motion
- `script.js` — isolated interaction modules for the cover, navigation, scenes, family album notes and RSVP
