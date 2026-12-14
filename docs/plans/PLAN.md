# SNAPZ (satisfying math game) — PLAN

Phase: 1

Status: **design questions** (nothing built yet). Created 2026-12-14.

## Goal
A simple math game in the browser with 3D graphics, very satisfying sounds and effects.
Minimal thinking, but still a challenge (speed, streaks, getting faster).
Online on GitHub Pages, installable as a phone shortcut (PWA), works offline.

## Brain says (past projects)
- Small static game = plain HTML + JS modules, no build step, no CDN, GitHub Pages via Actions, public repo eladgl-dot/<name> (Games, Trip, Cast).
- 3D = three.js copied into the repo, not from a CDN (Tag3D website).
- PWA: manifest + service worker, bump the cache VERSION on every release, show the version on screen (Gambler, Trip, Coupon).
- Sound: one 🔊/🔇 button remembered per phone; phones only allow sound after the first tap (Doll, Games).
- Text bigger than you think on the phone; big tap targets; numbers/equations always LTR (Car, Trip, Games).
- Tests: Node test for the question generator (1000x), headless Chrome with `--mute-audio` (Games).
- Owner decides by seeing: show a real demo page, not words (Cast, Trip).

## Research: what makes a sound satisfying (short)
- Short, crisp start ("transient"), soft ending, no harsh highs. Repetition gets annoying, so each sound plays with a tiny random pitch change (2–5 variations).
- Combos: raise the pitch one semitone per correct answer in a row. The rising pitch makes a streak feel great.
- Sound + visual at the same moment (snap + small bounce + particles) feels much better than either alone.
- Most loved real-world sounds: mechanical key clicks, magnets snapping, wooden blocks, marbles, glass clinks, bubble wrap, lock clicks, ratchet ticks.
- Plan: make all sounds **live in the browser with Web Audio** (no sound files): tiny, offline, no licences, endless variation.
Sources: Game Developer "The power of pitch shifting" (https://gamedeveloper.com/audio/the-power-of-pitch-shifting), Hicks/Rogers/Gerling/Nacke 2024 juicy audio paper (https://eprints.staffs.ac.uk/8527/1/3677084.pdf), bugnet "how to make UI sounds satisfying" (https://bugnet.io/blog/how-to-make-ui-sounds-satisfying).

## Sound list (24)
| # | Sound | Used for |
|---|---|---|
| 1 | Mechanical key click (tactile, "thock") | pressing a number |
| 2 | Magnet snap | answer piece clicks into its slot |
| 3 | Wooden block tap | tile lands / is placed |
| 4 | Lock click (bolt shoots home) | right answer locks |
| 5 | Ratchet / dial tick | turning, timer, scrolling numbers |
| 6 | Marble drop on wood | piece falls |
| 7 | Marble roll into a hole ("plop") | piece reaches the goal |
| 8 | Glass clink (bright ring) | correct answer |
| 9 | Rising chime ladder (+1 semitone per streak) | combo streak |
| 10 | Bubble-wrap pop | clearing items |
| 11 | Soft cork pop | level start |
| 12 | Coin drop into a jar | points added |
| 13 | Kinetic-sand / soft crunch | slicing / squish |
| 14 | Pencil tick on paper | small UI taps |
| 15 | Ball bearing click (Newton's cradle) | chain reaction |
| 16 | Zip-up swoosh | screen change |
| 17 | Spring "boing" (soft, low) | wrong answer (gentle, not harsh) |
| 18 | Stone domino cascade | many items fall in a row |
| 19 | Ice cube clink | bonus |
| 20 | Deep "thunk" (heavy drawer shutting) | level complete |
| 21 | Shimmer sparkle | new best score |
| 22 | Clock tick-tock speeding up | last seconds of the timer |
| 23 | Puzzle piece "click-in" with tiny rattle | perfect round |
| 24 | Wind-chime cascade | end of game summary |

## Game options (pick 1)
- **A. Snap Sum** *(recommended)*: a target number at the top; 3D number blocks on a tray. Tap blocks that add up to the target; they fly up and **snap** together with a magnet click. Gets faster; streak raises the pitch.
- **B. Safe Cracker**: a 3D safe with a dial. Each quick sum gives one digit; turn the dial (ratchet ticks) and each tumbler **clicks** into place. Open the safe = big "thunk".
- **C. True / False Rush**: equations slide toward you on a 3D track. Swipe left (wrong) / right (right). Speed rises; one-thumb, almost no thinking.
- **D. Marble Run**: marbles with numbers roll down; tap the gate that matches the answer so the marble drops into the right hole ("plop"). Chain reactions.
- **E. Bubble Order**: a wall of 3D bubbles with results of short sums; pop them from smallest to biggest. Bubble-wrap pops, rising pitch.

## Graphic style options (pick 1)
- **A. Soft Clay Toy** *(recommended)*: matte pastel 3D, rounded shapes, soft shadows, squishy bounce. Friendly, very "satisfying video".
- **B. Neon Glass**: dark background, glowing glass blocks, bloom light, particles. Arcade feel.
- **C. Wooden Desk Toy**: real wood, brass, felt; heavy and tactile. Matches lock/ratchet sounds best.
- **D. Candy Jelly**: glossy wobbly jelly blocks, bright colours, sparkles.
- **E. Minimal Paper**: flat-shaded low-poly paper cutouts, calm colours, clean.

## Questions (round 1)

1. Which game?
   - A. Snap Sum: tap 3D blocks that add up to the target; they snap together like magnets *(recommended)*
   - B. Safe Cracker: each quick sum gives one digit; turn the dial (ticks), each lock pin clicks in
   - C. True/False Rush: equations slide toward you; swipe right if correct, left if wrong; keeps getting faster
   - D. Marble Run: tap the gate that matches the answer so the marble drops into the right hole
   - E. Bubble Order: pop the bubbles from smallest answer to biggest
   **Me:** A · **Brain:** no past decision (the kids' math games were quizzes)
2. Graphic style?
   - A. Soft Clay Toy: matte pastel, rounded, squishy bounce *(recommended)*
   - B. Neon Glass: dark, glowing blocks, arcade
   - C. Wooden Desk Toy: wood and brass, heavy; best with lock/ratchet sounds
   - D. Candy Jelly: glossy, wobbly, bright
   - E. Minimal Paper: flat paper cut-outs, calm
   **Me:** A · **Brain (weak):** A (light pastel for family apps, Trip, Doll)
3. How to choose for questions 1 and 2?
   - A. First a demo page: hear all 24 sounds and see the 5 styles live in 3D, then pick *(recommended)*
   - B. Pick now from the descriptions
   **Me + Brain:** A (Cast, Trip: decides by seeing)
4. Who plays?
   - A. Everyone, kids and adults, with a difficulty setting *(recommended)*
   - B. The kids
   - C. Me (adult)
   **Me:** A · **Brain:** no past decision
5. Which math?
   - A. Addition and subtraction first; multiplication and division unlock as you go *(recommended)*
   - B. Addition and subtraction only
   - C. All four from the start, chosen in settings
   **Me:** A · **Brain:** no past decision
6. Menu language?
   - A. Hebrew RTL, equations always left-to-right *(recommended)*
   - B. English
   - C. Hebrew + EN toggle
   **Me + Brain:** A (Games, Homework, Doll: family games in Hebrew)
7. How a round works?
   - A. Endless, gets faster, best score saved *(recommended)*
   - B. Levels with 3 stars each
   - C. Both modes
   **Me:** A · **Brain:** no past decision (Games saved best scores in localStorage)
8. Phone vibration on snaps and clicks? (Android only; iPhone browsers can't vibrate)
   - A. Yes, with an on/off switch *(recommended)*
   - B. No
   **Me:** A · **Brain:** no past decision
9. Background music?
   - A. None, only the sound effects *(recommended)*
   - B. Soft music made live in the browser, with a mute button
   **Me:** A · **Brain:** B (Doll: gentle live music). I suggest A: music would hide the snap sounds.
10. Hosting?
   - A. New public repo eladgl-dot/satisfying-math on GitHub Pages *(recommended)*
   - B. Inside the existing eladgl-dot/games site
   **Me + Brain:** A (Trip, Cast: one repo per app)

## Owner answers (round 1)
1. A — Snap Sum (chosen after the mockup)
2. A — Soft Clay Toy. Other styles unlock while playing: Wooden Desk Toy first, then the rest.
3. A — demo page first (sounds + styles)
4. A — everyone, difficulty setting
5. A — + and − first, × ÷ unlock
6. C — Hebrew + EN toggle
7. A — endless, faster, best score
8. A — vibration with on/off switch
9. A — no music
10. A — new repo eladgl-dot/satisfying-math on GitHub Pages
- "No sound" was a disconnected speaker; all sounds work. Kept the v0.2 improvements anyway (phone-safe audio start, iPhone silent-switch fix, sound status pill, louder quiet sounds); they go into the real game.

## Questions (round 2)

1. How do the other styles unlock (Wooden Desk Toy first, then Neon, Jelly, Paper)?
   - A. By total correct answers over all games (e.g. 100, 250, 500, 1000): rewards playing, not only skill *(recommended)*
   - B. By best score in one game
   - C. By reaching a level (speed) in one game
   **Me:** A · **Brain:** no past decision
2. How do you lose in Snap Sum?
   - A. A timer bar that refills a bit with each correct snap; empty = game over *(recommended)*
   - B. Blocks keep rising from the bottom; tray full = game over
   - C. No losing: relaxed mode only
   **Me:** A · **Brain:** no past decision
3. How many blocks make the target?
   - A. 2 at the start, sometimes 3 later as it gets harder *(recommended)*
   - B. Always 2
   - C. Any number of blocks
   **Me:** A · **Brain:** no past decision

## Owner answers (round 2)
1. A — styles unlock by total correct answers (Wood 100, then 250, 500, 1000)
2. A — timer bar refills with each correct snap; empty = game over
3. A, but start from 3 — target made from 3 blocks at the start, later sometimes 4 (my reading; check in the game-screen mockup)

## Owner feedback on game-screen mockup v0.1 (2026-12-14) → done in v0.3
- Click sound good; success sound must be much more satisfying → per-block magnet snaps rising in pitch + marimba chord + bell shimmer + thump, with reverb; key rises with streak.
- Things not aligned (blocks spilled out of the tray in a short window) → root cause: frame shrank but blocks kept fixed size. Fix: block size from the tray's real space (container units) + whole frame scales.
- Add 0 → 0 blocks (about 7%, max one on the tray).
- Much more animation and flare → arc flights, squash/bounce, shockwave rings, clay confetti, floating +points, screen shake, praise words, slot-machine target roll, breathing blocks, level-up banner.
- Much more clickiness → every button presses like a key (down + up sound), blocks squash on finger-down, hover tick on PC.
- Forgiving start, harder later → 6 levels: L1 numbers 0–5, 26 s bar, no time lost on mistakes, idle hint wiggle; later 0–9, faster bar, 4-block targets, time penalty. Live sum line; "too big" bounces only the last block.
- Coins 1–3 on some blocks, always on blocks of the answer → fly to the coin counter; spent between runs on upgrades: more time (+3 s, 5 levels), more coins (+10%, 3 levels), hints (8 coins each).

## Owner feedback on v0.3 (2026-12-14) → done in v0.4
- See selected blocks better → bigger lift, white + gold ring with glow, order badge 1/2/3, other blocks faded, ghost numbers in the slots.
- Pause button → pause screen (Resume / Restart / Home); auto-pause when the tab is hidden.
- Timer changes colour + pulses when low → smooth green→red, pulse under 25%, faster under 12%.
- Opening screen with unlocked / to-be-unlocked → logo, best/coins/answers, Play, 5 style cards (lock + "N more answers" + progress), upgrades shop; banner when a style unlocks.
- Find a short English name + logo → docs/mockups/2026-12-14-name-logo.html (Snapz used in the mockup for now).
- Bug found by test: old win animations could read a cleared selection → each round keeps its own copy and ignores old callbacks.
- Test lesson: headless Edge hides the page after ~5 s (animations freeze) → test keeps the page in front.

## Questions (round 3)

1. Game name?
   - A. Snapz: "snap" is the core feeling; the Z makes it playful *(recommended)*
   - B. Sumo: sum + a cute chunky mascot
   - C. Klik: all about the clicky feel
   - D. Thock: the keyboard fans' word for the satisfying key sound
   **Me:** A · **Brain:** no past decision

## Owner answers (round 3)
1. A — the game is called **SNAPZ** (logo: clay letter blocks, gold Z). Repo name becomes eladgl-dot/snapz (was satisfying-math).

## Owner feedback on v0.4 (2026-12-14) → done in v0.5
- Coin icon at the top was squished → top-bar items no longer shrink; coin stays round.
- Pause button bigger → 56 px dark key. To make room, sound + language moved into the pause screen and the home screen.
- Play button bigger → 34 px text, about 300 px wide, 86 px tall.
- Styles and upgrades fold out, closed by default → fold-out sections with a summary ("3 of 5 unlocked", coin count).
- Between games: first 3 upgrades + "All upgrades →" which opens the home screen with upgrades unfolded.
- 7 more upgrades → owner picks 7 of the 20 below.

## Questions (round 4)

1. Which 7 new upgrades? (pick 7; the 3 we have stay: more time, more coins, hints)
   - A. Freeze: tap to stop the timer for 5 s (charges) *(recommended)*
   - B. Second chance: once per run, when time runs out, the bar refills to 30% *(recommended)*
   - C. Slow start: the bar drains 30% slower for the first 30 s
   - D. Bigger refill: each correct answer refills +4% more time (levels)
   - E. Speed bonus: answer within 2 s and get extra time
   - F. Golden block: sometimes a gold block worth 5 coins appears *(recommended)*
   - G. Double coins: chance that a coin counts twice (levels)
   - H. Coin rain: every 10th answer showers bonus coins
   - I. Daily gift: first game each day gives bonus coins
   - J. Shuffle: swap all 9 blocks for new ones (charges) *(recommended)*
   - K. Wild block: a "?" block that counts as any number you need (charges) *(recommended)*
   - L. Streak shield: one wrong pick does not break your streak (charges) *(recommended)*
   - M. No penalty: wrong picks never cost time
   - N. Auto-hint: a right block wiggles when you are stuck, at every level
   - O. Bigger tray: 12 blocks instead of 9 (more ways to make the number)
   - P. Score multiplier: +10% score per level
   - Q. Streak booster: streak bonus points double
   - R. Sound packs: new success sounds (chimes, coins, bubbles, marimba) *(recommended)*
   - S. Effects pack: fireworks, trails, bigger confetti
   - T. Block faces: blocks get cute faces that react when picked
   **Me:** A, B, F, J, K, L, R (2 time, 1 coins, 3 help, 1 fun) · **Brain:** no past decision

## Built in v0.6 (2026-12-14): the 10 chosen upgrades
- Second chance (40, once) · Bigger refill (4 levels, +4%/level) · Golden block (3 levels, 6/12/18%, worth 5 coins) · Daily gift (30, once, +10 coins first game of the day)
- Streak coins (3 levels): from 5 in a row every target has coins on all answer blocks, +1..+3 extra each; streak counter glows gold; more than 3 coins show as 3 + "×N"
- Shuffle (6 per charge, button next to the live sum) · No penalty (35, once)
- Sound packs: Marimba (free), Chimes, Bubbles, Coins (25 each, "Use" plays a preview) · Effects pack (40, on/off: fireworks, trails, double confetti) · Block faces (30, on/off: blink, squint when picked, wide eyes on bounce)
- Home shop grouped Time / Coins / Help / Fun; hint + shuffle moved to a tools row beside the live sum.

## Owner feedback on v0.6 (2026-12-14) → done in v0.7
- Faces looked wrong (number sat like a nose between eyes and mouth) → each block is a little character: number on top like a badge, eyes + pink cheeks + smile below; squints and opens mouth when picked.
- New upgrade "Numbers only" (35, on/off): no block outline, the chunky clay number itself is the button. Darker, saturated digits for contrast on the beige tray. Overrides faces while on.
- Bug: the small black order badge jumped sideways on select/deselect. Root cause: its pop-in animation replaced the transform that centred it (measured 13–15 px off, then 0). Fix: centred with a margin instead. Re-measured: 0 px every frame.
- Test note: headless Edge sometimes drops to ~2 fps after the test pokes game state from outside; in normal play it holds 120 fps for 10 s with faces on. Check smoothness on a real phone.

## Owner feedback on v0.7 (2026-12-14) → done in v0.8
- Pause showed the numbers (cheating) → pause screen is now opaque. Tested: covers the tray.
- Tagline: "מחברים. מצמידים. מושלם. מספק."
- More encouragements: rotating cheer words, "fast", "clutch", 4-block, gold words, banners at 10/25/50/100 and new best, 5 rotating "try again" words.
- Logo letters react to tap and finger slide (move + sound). Sound changed from piano to a squishy bubble "bloop" + soft clay thock.
- Home scroll makes click ticks; plate, stats, items, hint line, level pill squish on press.
- Cute font: Fredoka (rounded, has Hebrew), stored in docs/mockups/fonts, works offline.
- Play button makeover: coral clay pill, white play icon, shine sweep, idle bounce; hover makes it lift, wiggle and glow (mouse only).
- Play → game transition per style + new start sound per style: clay = coral circle grows from the button; wood = two wooden doors close and open; neon = flicker + ring, then "TV switch-on" line; jelly = wobbly pink blob; paper = 5 coloured paper strips slide in and out.
- Styles really work now: wood, neon, jelly and paper each change table, panels, tray, slots and blocks. Neon: softer number glow and dark shop cards.

## Owner answers (round 4)
1. B, D, F, I, J, M, R, S, T + owner's own idea "Streak coins": 5 or more correct answers in a row (no mistake) put more coins on the tiles. (10 new upgrades, 13 in total.)

## Steps
- [x] 1. Answers to round 1 (Snap Sum + Soft Clay; mockup docs/mockups/2026-12-14-game-and-style.html)
- [x] 1b. Sounds play on the owner's device (confirmed by owner)
- [x] 1c. Answers to round 2 (unlocks, losing, block count)
- [x] 2. Demo page: hear all sounds + see 5 styles (docs/mockups/2026-12-14-game-and-style.html)
- [~] 3. Mockup of game screen, playable (docs/mockups/2026-12-14-snap-sum-screen.html) — v0.3 after feedback; full auto-test passes (wins, coins, too-big, wrong, level-up, hint, game over, shop, EN, pause, home, sections); now v0.8c (5 real styles, transitions, Fredoka font); waiting for owner OK
- [ ] 4. Build core: question generator + tests (test-first)
- [ ] 5. Build 3D scene + sounds + effects
- [ ] 6. PWA offline + GitHub Pages deploy
- [ ] 7. gui-polish, ui-check, code-reviewer
