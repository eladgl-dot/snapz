# SNAPZ — Phase 4: harder game + real 3D

Phase: 4

## Goal
1. The game is too easy (owner, after v1.0). Make it harder, and keep the gentle first minute.
2. Real 3D with three.js: blocks, coins and effects become real 3D objects. Every 5 styles keep working, sounds stay the same.
3. v1.0 stays live until the 3D version is approved.

## Why it is easy now (from the code)
- After 45 answers the difficulty stops rising: numbers stay at most 9, the timer at 10 s, and a 4-block target appears only half the time.
- Only "+" exists. The planned "−" and "×/÷" unlocks were never built.
- There is no difficulty setting, although round 1 asked for one.
- The tray always holds the answer plus only 6 other blocks, and coins show which blocks are in the answer.

## Questions (round 5)
1. **How should it get harder?**
   - A. All of these: faster ramp, numbers up to 20, 4–5 block targets, the timer keeps shrinking, a difficulty picker (Easy / Normal / Hard) on the home screen *(recommended)*
   - B. Only add the difficulty picker; keep the current ramp for Normal
   - C. Only make the ramp steeper; no picker
   **Me:** A · **Brain:** A (Satisfying: "forgiving start that ramps up"; round 1 asked for a difficulty setting)
2. **New math to make it harder?**
   - A. "−" blocks (negative blocks, red) from level 4, and "×" targets later (pick 2 blocks whose product is the target) *(recommended)*
   - B. Only bigger numbers; keep "+" only
   - C. "−" only
   **Me:** A · **Brain:** A (round 1: "+ and − first, × ÷ unlock later")
3. **Coins show the answer. Keep that?**
   - A. From level 3, coins also sit on a few blocks that are not in the answer *(recommended)*
   - B. Keep it: coins always mark the answer
   - C. Coins only after the answer is solved
   **Me:** A · **Brain:** no past decision
4. **Harder first, or 3D first?**
   - A. Harder first, in the current 2D game. Small, quick and live this week as v1.1, then 3D *(recommended)*
   - B. Both together in the 3D version
   **Me:** A · **Brain:** A (owner decides by seeing; ship small steps)
5. **How much 3D?**
   - A. Real 3D table + blocks + coins + effects. Score, timer and target stay flat HTML on top, which keeps them sharp and Hebrew-safe *(recommended)*
   - B. Everything in 3D, including the target plate and buttons
   - C. Keep the CSS look, add only 3D effects (coin spin, confetti, light)
   **Me:** A · **Brain (weak):** A (Tag3D: three.js copied locally; RTL text stays HTML)
6. **Camera?**
   - A. Tilted view (about 35°) on a toy table, with a small sway when the phone tilts *(recommended)*
   - B. Straight from above (like now, but 3D lighting and shadows)
   - C. Lower, more dramatic angle
   **Me:** A · **Brain:** no past decision
7. **Block movement?**
   - A. Hand-made springy animations (drop, squish, bounce, fly to the slots): smooth on every phone *(recommended)*
   - B. Real physics engine: blocks tumble and collide (heavier, less control)
   **Me:** A · **Brain:** A (few moving parts, no extra libraries)
8. **Slow phone or no WebGL?**
   - A. Switch by itself to the current 2D game *(recommended)*
   - B. 3D only, with a lower-quality mode
   **Me:** A · **Brain:** A (family devices; real-device truth wins)

## Steps
### 4a. Harder game (built into v2.0, per answer 4B)
- [x] Tests first: tests/logic.test.mjs, 11 tests, 5000 random rounds always solvable (node --test)
- [x] Rules in site/js/logic.js: 10 levels, numbers to 20, 4–5 block targets, timer shrinks to 5 s, Easy/Normal/Hard (Hard starts at level 3, Easy +35% time, no ×)
- [x] Red minus blocks from level 4, "×" targets from level 6, decoy coins from level 3, forgiving bounce aware of minus/×
- [x] Regression (game8 25/25, upgrades, v0.8 features 6/6) + picker test pass

### 4b/4c. 3D (one go, no separate mockup round: owner asleep, asked to publish when done)
- [x] three.js bundled locally (site/vendor/three-lite.js, 545 KB, MIT)
- [x] site/js/view3d.js: 3D board + blocks under the real buttons, tilted 35° camera, sway on tilt/mouse, springy drop/squash/lift, coins, gold, selection ring, bursts, fly-to-slot
- [x] All 5 styles in 3D; faces and numbers-only upgrades in 3D; 3D/2D button
- [x] Auto fallback to 2D (no WebGL or under 40 fps for 4 s): tested with a forced 25 fps
- [x] Offline cache includes the 3D files; offline test passes with 3D on
- [x] code-reviewer agent before publishing: no rule bugs; fixed 9 findings (fair slow-phone check: 26 fps, ignores background, 2D saved only after 2 slow visits · 2D on WebGL context loss/errors · texture cap · service-worker clone + fresh install fetch · best per difficulty · cached cfg · ×5/coin count visible in 3D · no ring on flying blocks). Not fixed: iPhone tilt sway (needs a permission prompt), glue tests.
- [x] Published v2.0.0 (2026-12-14); live tests pass: offline + 3D offline, × round, 3D/2D button
- [ ] Owner checks on a real phone: smoothness, 3D look, difficulty

## Owner answers (round 5)
1. A — faster climb, numbers up to 20, 4–5 block targets, timer keeps shrinking, Easy/Normal/Hard picker
2. A — red "−" blocks from level 4, "×" targets later
3. A — from level 3 some coins sit on wrong blocks too
4. B — both together in the 3D version (v2.0); the 2D game stays as fallback and gets the same harder rules
5. A — 3D table + blocks + coins + effects; HUD stays HTML
6. A — tilted ~35°, small sway on phone tilt
7. A — hand-made springy animations
8. A — auto switch to 2D on slow phones / no WebGL
Owner: "start working, I'm going to bed — update the site when done."

**Tools I'll use:** second-brain for these questions (low) · headless Edge tests that are already written (low) · three.js copied locally (low) · `gui-polish` + `ui-check` agent after the 3D mockup (med) · `code-reviewer` agent before v2.0 (med) · GitHub Actions deploy that already exists (low). No server job is needed: nothing here is heavy.
