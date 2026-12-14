# SNAPZ

A tiny, very satisfying math game. Tap the blocks that add up to the target number.
Squishy 3D clay blocks, juicy sounds, coins, upgrades and 5 styles to unlock (Clay, Wood, Neon, Jelly, Paper).
Easy / Normal / Hard. It keeps getting harder: bigger numbers, minus blocks, times targets.
Hebrew + English. Works offline and installs on a phone like an app.

**Play:** https://eladgl-dot.github.io/snapz/

## Put it on your phone
- **Android (Chrome):** open the link, menu ⋮ → *Add to Home screen* / *Install app*.
- **iPhone (Safari):** open the link, Share → *Add to Home Screen*.

After the first visit it works without internet.

## How it is built
- Plain HTML/JS, no build tools: `site/index.html` (screens, sounds, effects), `site/js/logic.js` (game rules, tested),
  `site/js/view3d.js` (3D blocks with three.js; the 2D game is the automatic fallback on slow phones or without WebGL).
- three.js: `site/vendor/three-lite.js`, a small bundle of only the parts used (MIT, `site/vendor/three-LICENSE.txt`).
- Sounds are made live with the Web Audio API (no sound files).
- Font: [Fredoka](https://github.com/hafontia/Fredoka-One) (SIL Open Font License, `site/fonts/OFL.txt`).
- Offline: `site/sw.js` (service worker) + `site/manifest.webmanifest`.
- Deploy: every push to `main` publishes `site/` to GitHub Pages (`.github/workflows/pages.yml`).

## Tests
`node --test tests/logic.test.mjs` checks the rules (5000 random rounds always have an answer, level climb, minus/times, coins).

## Make a new release
1. Change the game in `site/`.
2. Bump `VERSION` in `tools/build_site.py`, then run `python -I tools/build_site.py` (version label + offline file list).
3. Run the tests, commit and push.
