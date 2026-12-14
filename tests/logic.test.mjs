// Tests for the game rules (site/js/logic.js). Run: node --test tests/
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const L = createRequire(import.meta.url)('../site/js/logic.js');

// small seeded random, so a failure can be repeated
function seeded(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

test('levels: normal starts gentle and climbs', () => {
  assert.equal(L.levelFor(0, 'normal'), 1);
  assert.equal(L.levelFor(4, 'normal'), 2);
  assert.equal(L.levelFor(9, 'normal'), 3);
  assert.equal(L.levelFor(82, 'normal'), L.LEVELS.length);
  assert.ok(L.LEVELS.length >= 10);
});
test('levels: easy climbs slower, hard starts at level 3', () => {
  assert.equal(L.levelFor(9, 'easy'), 2);
  assert.equal(L.levelFor(0, 'hard'), 3);
  assert.ok(L.levelFor(40, 'easy') < L.levelFor(40, 'normal'));
});
test('first two levels stay easy: small numbers, + only, 3 blocks', () => {
  for (const lv of [1, 2]) {
    const c = L.cfgFor(lv, 0, 'normal');
    assert.equal(c.neg, 0); assert.equal(c.mul, 0); assert.equal(c.p4, 0); assert.equal(c.p5, 0); assert.ok(c.max <= 7); assert.equal(c.decoy, 0);
  }
});
test('the climb really gets hard: numbers up to 20, 5-block targets, minus and times', () => {
  const top = L.cfgFor(L.LEVELS.length, 82, 'normal');
  assert.equal(top.max, 20); assert.ok(top.p5 > 0); assert.ok(top.neg > 0); assert.ok(top.mul > 0); assert.ok(top.sec <= 8);
  assert.ok(L.cfgFor(4, 15, 'normal').neg > 0, 'minus from level 4');
  assert.ok(L.cfgFor(3, 9, 'normal').decoy > 0, 'decoy coins from level 3');
});
test('timer keeps shrinking after the last level, with a floor', () => {
  const n = L.LEVELS.length;
  const a = L.cfgFor(n, 82, 'normal').sec, b = L.cfgFor(n, 130, 'normal').sec, c = L.cfgFor(n, 5000, 'normal').sec;
  assert.ok(b < a); assert.equal(c, 5);
});
test('difficulty changes time and turns times-targets off on easy', () => {
  assert.ok(L.cfgFor(3, 9, 'easy').sec > L.cfgFor(3, 9, 'normal').sec);
  assert.ok(L.cfgFor(3, 9, 'hard').sec < L.cfgFor(3, 9, 'normal').sec);
  assert.equal(L.cfgFor(L.LEVELS.length, 200, 'easy').mul, 0);
});

test('5000 random rounds: there is always a valid answer on the tray', () => {
  const rand = seeded(42); let muls = 0, fives = 0, negs = 0;
  for (let n = 0; n < 5000; n++) {
    const diff = ['easy', 'normal', 'hard'][n % 3], solved = Math.floor(rand() * 120), lv = L.levelFor(solved, diff), c = L.cfgFor(lv, solved, diff);
    const tray = L.fillTray(c, rand);
    // replace a few blocks, as after a win
    for (let k = 0; k < 3; k++) tray[Math.floor(rand() * 9)] = L.newBlock(c, rand, tray);
    L.capTray(tray, c, rand);
    const r = L.makeTarget(tray, c, rand);
    assert.equal(tray.length, 9);
    assert.equal(new Set(r.solution).size, r.need, 'distinct blocks');
    r.solution.forEach(i => assert.ok(i >= 0 && i < 9));
    assert.equal(L.evalSel(r.solution.map(i => tray[i].v), r.op), r.target);
    assert.ok(r.target > 0, 'target is positive');
    assert.ok(tray.filter(b => b.v < 0).length <= 2, 'at most 2 minus blocks');
    assert.ok(tray.filter(b => b.v === 0).length <= 1, 'at most one zero');
    tray.forEach(b => assert.ok(Math.abs(b.v) <= c.max, 'numbers within the level max'));
    if (r.op === '×') { muls++; assert.equal(r.need, 2); assert.ok(c.mul > 0); r.solution.forEach(i => assert.ok(tray[i].v >= 2 && tray[i].v <= 9)); }
    else assert.ok([3, 4, 5].includes(r.need));
    if (r.need === 5) { fives++; assert.ok(c.p5 > 0); }
    if (tray.some(b => b.v < 0)) { negs++; assert.ok(c.neg > 0); }
  }
  assert.ok(muls > 50 && fives > 50 && negs > 200, `mix seen: × ${muls}, 5-block ${fives}, minus ${negs}`);
});

test('coins: on the answer; decoys only from level 3', () => {
  const rand = seeded(7);
  for (let n = 0; n < 500; n++) {
    const lv = 1 + (n % 2), c = L.cfgFor(lv, 0, 'normal'), tray = L.fillTray(c, rand), r = L.makeTarget(tray, c, rand);
    L.placeCoins(tray, r, c, { level:lv, chance:1 }, rand);
    tray.forEach((b, i) => { if (b.coins) assert.ok(r.solution.includes(i), 'no decoy coins on levels 1-2'); });
    assert.ok(r.solution.some(i => tray[i].coins > 0));
  }
  let decoys = 0;
  for (let n = 0; n < 500; n++) {
    const c = L.cfgFor(6, 30, 'normal'), tray = L.fillTray(c, rand), r = L.makeTarget(tray, c, rand);
    L.placeCoins(tray, r, c, { level:6, chance:1 }, rand);
    if (tray.some((b, i) => b.coins && !r.solution.includes(i))) decoys++;
  }
  assert.ok(decoys > 150, 'decoys appear on later levels: ' + decoys);
});

test('too big: forgiving bounce only when the pick can no longer work', () => {
  assert.equal(L.tooFar([5, 6], 10, '+', false), true);
  assert.equal(L.tooFar([5, 6], 10, '+', true), false, 'a minus block could still fix it');
  assert.equal(L.tooFar([3, 4], 10, '+', false), false);
  assert.equal(L.tooFar([0], 12, '×', false), true);
  assert.equal(L.tooFar([4], 12, '×', false), false);
  assert.equal(L.tooFar([5], 12, '×', false), true);
});
test('text: minus and times read naturally', () => {
  assert.equal(L.fmtExpr([5, -3, 2], '+'), '5 − 3 + 2');
  assert.equal(L.fmtExpr([-2, 5], '+'), '−2 + 5');
  assert.equal(L.fmtExpr([3, 4], '×'), '3 × 4');
  assert.equal(L.fmtVal(-7), '−7');
});
test('score: bigger targets and times pay more', () => {
  assert.ok(L.gainFor(5, '+', 1) > L.gainFor(3, '+', 1));
  assert.ok(L.gainFor(2, '×', 1) >= L.gainFor(4, '+', 1));
  assert.ok(L.gainFor(3, '+', 8) > L.gainFor(3, '+', 1));
});
