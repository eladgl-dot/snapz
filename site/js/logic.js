/* SNAPZ game rules: no screen code here, so they can be tested (tests/logic.test.mjs).
   Used by index.html as window.SnapLogic. rand() is Math.random or a seeded one in tests. */
(function (root) {
  'use strict';
  const COLORS = ['--c1', '--c2', '--c3', '--c4', '--c5', '--c6'];

  // from = correct answers needed · max = biggest number · sec = full timer · refill per answer
  // p4/p5 = chance of a 4/5-block target · neg = minus blocks · mul = chance of a "×" target
  // coin = chance of coins · decoy = chance of coins on a wrong block · penalty on a wrong pick · idle hint
  const LEVELS = [
    { from:0,  max:5,  sec:26, refill:.40, p4:0,   p5:0,   neg:0,   mul:0,   coin:.9,  decoy:0,   penalty:0,   idle:true },
    { from:4,  max:7,  sec:21, refill:.34, p4:0,   p5:0,   neg:0,   mul:0,   coin:.65, decoy:0,   penalty:.02, idle:true },
    { from:9,  max:9,  sec:17, refill:.30, p4:.2,  p5:0,   neg:0,   mul:0,   coin:.5,  decoy:.4,  penalty:.04, idle:false },
    { from:15, max:10, sec:15, refill:.27, p4:.3,  p5:0,   neg:.25, mul:0,   coin:.45, decoy:.5,  penalty:.05, idle:false },
    { from:22, max:12, sec:13, refill:.25, p4:.35, p5:.1,  neg:.3,  mul:0,   coin:.4,  decoy:.6,  penalty:.06, idle:false },
    { from:30, max:12, sec:12, refill:.24, p4:.4,  p5:.15, neg:.3,  mul:.15, coin:.35, decoy:.7,  penalty:.07, idle:false },
    { from:40, max:15, sec:11, refill:.23, p4:.4,  p5:.2,  neg:.35, mul:.2,  coin:.35, decoy:.8,  penalty:.08, idle:false },
    { from:52, max:15, sec:10, refill:.22, p4:.45, p5:.25, neg:.35, mul:.25, coin:.3,  decoy:.8,  penalty:.09, idle:false },
    { from:66, max:20, sec:9,  refill:.21, p4:.45, p5:.3,  neg:.4,  mul:.25, coin:.3,  decoy:.9,  penalty:.1,  idle:false },
    { from:82, max:20, sec:8,  refill:.20, p4:.5,  p5:.35, neg:.4,  mul:.3,  coin:.3,  decoy:.9,  penalty:.1,  idle:false },
  ];
  // pace = how fast levels come · off = head start · sec = timer factor · pen = penalty factor · mul = times-targets allowed
  const DIFFS = {
    easy:   { pace:1 / 1.6, off:0, sec:1.35, pen:.6,  mul:false },
    normal: { pace:1,       off:0, sec:1,    pen:1,   mul:true },
    hard:   { pace:1,       off:9, sec:.85,  pen:1.5, mul:true },
  };
  const D = diff => DIFFS[diff] || DIFFS.normal;
  const progress = (solved, diff) => solved * D(diff).pace + D(diff).off;

  function levelFor(solved, diff) { const x = progress(solved, diff); return LEVELS.filter(l => x >= l.from).length; }
  function cfgFor(level, solved, diff) {
    const d = D(diff), L = LEVELS[Math.max(1, Math.min(LEVELS.length, level)) - 1], c = Object.assign({}, L);
    let sec = L.sec;
    if (level >= LEVELS.length) sec = L.sec - Math.max(0, progress(solved, diff) - L.from) * .04;   // keeps shrinking
    c.sec = Math.max(5, sec * d.sec);
    c.penalty = L.penalty * d.pen;
    if (!d.mul) c.mul = 0;
    return c;
  }

  const ri = (rand, a, b) => a + Math.floor(rand() * (b - a + 1));
  function newBlock(c, rand, tray) {
    const negs = tray ? tray.filter(b => b && b.v < 0).length : 0;
    let v;
    if (c.neg && negs < 2 && rand() < c.neg * .5) v = -ri(rand, 1, Math.min(9, c.max));
    else v = rand() < .07 ? 0 : ri(rand, 1, c.max);
    return { v, c: COLORS[ri(rand, 0, 5)], id: rand(), coins: 0 };
  }
  function fillTray(c, rand) { const t = []; for (let i = 0; i < 9; i++) t.push(newBlock(c, rand, t)); capTray(t, c, rand); return t; }
  // at most one 0 and at most two minus blocks; numbers inside the level's range
  function capTray(tray, c, rand) {
    let z = 0, n = 0;
    tray.forEach(b => {
      if (b.v === 0 && ++z > 1) b.v = ri(rand, 1, c.max);
      if (b.v < 0 && (!c.neg || ++n > 2)) b.v = ri(rand, 1, c.max);
      if (Math.abs(b.v) > c.max) b.v = Math.sign(b.v) * ri(rand, 1, c.max);
    });
    return tray;
  }

  const evalSel = (vals, op) => op === '×' ? vals.reduce((p, v) => p * v, 1) : vals.reduce((s, v) => s + v, 0);
  function shuffled(a, rand) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

  // pick blocks that ARE on the tray, so there is always an answer
  function makeTarget(tray, c, rand) {
    const idx = [...tray.keys()];
    if (c.mul && rand() < c.mul) {
      const ok = i => tray[i].v >= 2 && tray[i].v <= 9;
      let cand = idx.filter(ok);
      while (cand.length < 2) { const others = idx.filter(i => !ok(i)); const i = others[Math.floor(rand() * others.length)]; tray[i].v = ri(rand, 2, Math.min(9, c.max)); cand = idx.filter(ok); }
      const solution = shuffled(cand, rand).slice(0, 2);
      return { need:2, op:'×', solution, target: evalSel(solution.map(i => tray[i].v), '×') };
    }
    const need = rand() < c.p5 ? 5 : rand() < c.p4 ? 4 : 3;
    for (let tries = 0; ; tries++) {
      const solution = shuffled(idx, rand).slice(0, need), target = evalSel(solution.map(i => tray[i].v), '+');
      if (target > 0) return { need, op:'+', solution, target };
      if (tries > 50) tray[solution[0]].v = ri(rand, 1, c.max);      // (almost never) all picks were minus/zero
    }
  }

  // o: { level, chance (0..1 chance of coins), hot (streak coins on), streakc, golden }
  function placeCoins(tray, r, c, o, rand) {
    tray.forEach(b => { b.coins = 0; b.gold = false; });
    const need = r.need, sol = shuffled(r.solution, rand);
    if (o.hot || rand() < Math.min(1, o.chance)) {
      const k = o.hot ? need : o.level === 1 ? ri(rand, Math.min(2, need), need) : ri(rand, 1, Math.min(2, need));
      sol.slice(0, k).forEach(i => tray[i].coins = Math.min(5, (rand() < .55 ? 1 : rand() < .7 ? 2 : 3) + (o.hot ? (o.streakc || 0) : 0)));
      if (c.decoy && rand() < c.decoy) {                                  // coins on a wrong block too, so coins are no free hint
        const wrong = shuffled([...tray.keys()].filter(i => !r.solution.includes(i)), rand);
        wrong.slice(0, ri(rand, 1, 2)).forEach(i => tray[i].coins = rand() < .7 ? 1 : 2);
      }
    }
    if (o.golden && rand() < o.golden * .06) { const b = tray[sol[need - 1]]; b.gold = true; b.coins = 0; }
  }

  // forgiving bounce: true only when this pick can no longer lead to the target
  function tooFar(vals, target, op, minusLeft) {
    if (op === '×') { const p = evalSel(vals, '×'); return p === 0 || target % p !== 0; }
    return !minusLeft && evalSel(vals, '+') > target;
  }

  const fmtVal = v => v < 0 ? '−' + (-v) : String(v);
  const fmtExpr = (vals, op) => vals.map((v, i) => i === 0 ? fmtVal(v) : op === '×' ? ' × ' + fmtVal(v) : v < 0 ? ' − ' + (-v) : ' + ' + v).join('');
  const gainFor = (need, op, streak) => (op === '×' ? 45 : 10 * need + (need >= 5 ? 10 : 0)) + 5 * Math.min(Math.max(0, streak - 1), 10);

  const api = { COLORS, LEVELS, DIFFS, levelFor, cfgFor, newBlock, fillTray, capTray, makeTarget, placeCoins, evalSel, tooFar, fmtVal, fmtExpr, gainFor };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.SnapLogic = api;
})(typeof window !== 'undefined' ? window : globalThis);
