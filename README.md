# SNAPZ

A tiny, very satisfying math game. Tap the blocks that add up to the target number.
Squishy clay blocks, juicy sounds, coins, upgrades and 5 styles to unlock (Clay, Wood, Neon, Jelly, Paper).
Hebrew + English. Works offline and installs on a phone like an app.

**Play:** https://eladgl-dot.github.io/snapz/

## Put it on your phone
- **Android (Chrome):** open the link, menu ⋮ → *Add to Home screen* / *Install app*.
- **iPhone (Safari):** open the link, Share → *Add to Home Screen*.

After the first visit it works without internet.

## How it is built
- One plain HTML file (no libraries, no build tools): `site/index.html`.
- Sounds are made live with the Web Audio API (no sound files).
- Font: [Fredoka](https://github.com/hafontia/Fredoka-One) (SIL Open Font License, see `site/fonts/OFL.txt`).
- Offline: `site/sw.js` (service worker) + `site/manifest.webmanifest`.
- Deploy: every push to `main` publishes `site/` to GitHub Pages (`.github/workflows/pages.yml`).

## Make a new release
1. Change the game in `docs/mockups/2026-12-14-snap-sum-screen.html`.
2. Bump `VERSION` in `tools/build_site.py`.
3. Run `python -I tools/build_site.py` (writes `site/`).
4. Commit and push.
