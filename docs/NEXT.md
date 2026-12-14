# SNAPZ — next session

- Live: https://eladgl-dot.github.io/snapz/ (v2.0.0, 3D + harder rules). Repo: eladgl-dot/snapz. Source is `site/` (the mockups in docs/mockups are history).
- Waiting for the owner: try v2.0 on a real phone (smoothness, 3D look, difficulty). Plan: docs/plans/phase4-3d.md.
- Release: edit site/ → bump VERSION in tools/build_site.py → `python -I tools/build_site.py` → `node --test tests/logic.test.mjs` → commit + push.
- Browser tests (headless Edge over CDP) live in the session scratchpad only; serve site/ with `python -I -m http.server 8765` and test against http (ES modules do not load from file://).
- Open ideas: iPhone tilt sway (needs permission prompt), tests for the index.html glue, phase 6 polish (gui-polish + ui-check).
