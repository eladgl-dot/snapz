/* SNAPZ 3D view (three.js). The game itself stays in index.html: its invisible block buttons
   still take the taps, and this file draws a real 3D block under each one, every frame.
   If WebGL is missing or the phone is too slow, the game simply stays 2D. */
import * as T from '../vendor/three-lite.js';

const frame = document.getElementById('frame');
const LS = 'ssm-3d';
const TILT = 35 * Math.PI / 180;              // camera tilt from straight down
const DIST = 40;
let renderer, scene, cam, ray, board, catcher, sun, hemi, canvas;
let on = false, ready = false, lost = false, styleNow = '', W = 0, H = 0, last = 0, t = 0;
let fpsWatch = null;                          // { start, frames } during the first seconds of a run
const blocks = [];                            // one entry per tray slot (0..8)
const parts = [];                             // little cubes for bursts
const sway = { x:0, y:0, tx:0, ty:0 };
const V = new T.Vector3(), V2 = new T.Vector3(), NDC = new T.Vector2(), PL = new T.Plane(new T.Vector3(0, 1, 0), 0);

/* ---------- per-style look ---------- */
const LOOK = {
  clay:  { h:.62, r:.22, seg:5, ink:'#4d3f52', mat:c => new T.MeshStandardMaterial({ color:c, roughness:.92, metalness:0 }) },
  wood:  { h:.5,  r:.07, seg:3, ink:'#4a2e14', mat:c => new T.MeshStandardMaterial({ color:'#ffffff', map:woodTex(c), roughness:.62 }) },
  neon:  { h:.34, r:.14, seg:4, ink:null,      mat:c => new T.MeshStandardMaterial({ color:'#111330', emissive:c, emissiveIntensity:.22, roughness:.35, metalness:.3 }) },
  jelly: { h:.62, r:.3,  seg:6, ink:'#ffffff', mat:c => new T.MeshPhysicalMaterial({ color:c, roughness:.12, clearcoat:.8, clearcoatRoughness:.3, sheen:.6, sheenColor:new T.Color('#ffffff'), transparent:true, opacity:.9 }) },
  paper: { h:.07, r:.012, seg:1, ink:'#333333', mat:c => new T.MeshLambertMaterial({ color:c }) },
};
const geoCache = {}, matCache = {}, texCache = {};
const geo = id => geoCache[id] || (geoCache[id] = new T.RoundedBoxGeometry(1, LOOK[id].h, 1, LOOK[id].seg, LOOK[id].r));
const css = name => getComputedStyle(frame).getPropertyValue(name).trim() || '#cccccc';
function bodyMat(id, fill, gold) {
  const k = id + '|' + fill + '|' + gold;
  if (!matCache[k]) matCache[k] = gold ? new T.MeshStandardMaterial({ color:'#f4c542', metalness:.85, roughness:.28, emissive:'#7a5410', emissiveIntensity:.25 }) : LOOK[id].mat(fill);
  return matCache[k];
}
function woodTex(c) {
  const cv = document.createElement('canvas'); cv.width = cv.height = 128; const g = cv.getContext('2d');
  g.fillStyle = c; g.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 26; i++) { g.strokeStyle = `rgba(80,45,15,${.05 + Math.random() * .09})`; g.lineWidth = 1 + Math.random() * 3; g.beginPath(); const y = Math.random() * 128; g.moveTo(0, y); g.bezierCurveTo(40, y + 6, 80, y - 6, 128, y + Math.random() * 6 - 3); g.stroke(); }
  const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; return t;
}
function glowTex() {
  if (texCache.glow) return texCache.glow;
  const cv = document.createElement('canvas'); cv.width = cv.height = 128; const g = cv.getContext('2d');
  const gr = g.createRadialGradient(64, 64, 10, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,.9)'); gr.addColorStop(.45, 'rgba(255,255,255,.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return (texCache.glow = new T.CanvasTexture(cv));
}
// the number (and the little face) drawn on the block's top
function topTex(id, v, fill, variant) {
  const k = [id, v, fill, variant].join('|'); if (texCache[k]) return texCache[k];
  const cv = document.createElement('canvas'); cv.width = cv.height = 256; const g = cv.getContext('2d');
  const txt = window.SnapLogic ? SnapLogic.fmtVal(v) : String(v), neg = v < 0;
  let ink = LOOK[id].ink || fill;
  if (neg && id !== 'neon') ink = '#ffffff';
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  const big = variant === 'bare' ? 1.35 : variant === 'char' ? .72 : 1;
  const fs = (txt.length >= 3 ? 112 : 150) * big, y = variant === 'char' ? 92 : 134;
  g.font = `700 ${fs}px Fredoka, Rubik, sans-serif`;
  if (id === 'neon') { g.shadowColor = fill; g.shadowBlur = 18; }
  if (variant === 'bare') { g.lineWidth = 22; g.strokeStyle = shade(fill, -.62); g.strokeText(txt, 128, y); g.fillStyle = shade(fill, -.22); g.shadowColor = 'rgba(0,0,0,.25)'; g.shadowOffsetY = 8; }
  else if (id === 'jelly' || neg) { g.lineWidth = 10; g.strokeStyle = shade(fill, -.5); g.strokeText(txt, 128, y); g.fillStyle = ink; }
  else g.fillStyle = ink;
  g.fillText(txt, 128, y);
  if (variant === 'char') {                                   // eyes, cheeks, smile
    g.shadowBlur = 0; const e = id === 'neon' ? fill : '#4d3f52';
    g.fillStyle = e; [96, 160].forEach(x => { g.beginPath(); g.ellipse(x, 172, 10, 13, 0, 0, Math.PI * 2); g.fill(); });
    g.fillStyle = '#ffffffcc'; [92, 156].forEach(x => { g.beginPath(); g.arc(x, 167, 4, 0, Math.PI * 2); g.fill(); });
    g.fillStyle = '#ff8fa877'; [70, 186].forEach(x => { g.beginPath(); g.ellipse(x, 192, 15, 9, 0, 0, Math.PI * 2); g.fill(); });
    g.strokeStyle = e; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.arc(128, 188, 16, .15 * Math.PI, .85 * Math.PI); g.stroke();
  }
  const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; texCache[k] = t;
  const keys = Object.keys(texCache).filter(x => x !== 'glow');
  if (keys.length > 60) { const used = new Set(blocks.map(b => b.top.material.map)); for (const old of keys) { if (keys.length-- <= 45) break; if (old !== k && !used.has(texCache[old])) { texCache[old].dispose(); delete texCache[old]; } } }
  return t;
}
function shade(hex, amt) { const c = new T.Color(hex); const o = new T.Color(amt < 0 ? '#000000' : '#ffffff'); c.lerp(o, Math.abs(amt)); return '#' + c.getHexString(); }

/* ---------- set up ---------- */
function init() {
  if (ready) return true;
  try {
    canvas = document.createElement('canvas'); canvas.id = 'c3d';
    renderer = new T.WebGLRenderer({ canvas, antialias:true, alpha:true, powerPreference:'high-performance' });
  } catch (e) { console.warn('3D off: no WebGL', e); canvas = null; return false; }
  if (!renderer.getContext()) return false;
  try {
  frame.appendChild(canvas);
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); console.warn('3D lost, using 2D'); lost = true; enable(false); window.dispatchEvent(new Event('snapz3d')); });
  canvas.addEventListener('webglcontextrestored', () => { lost = false; if (localStorage.getItem(LS) !== 'false') { blocks.forEach(b => b.key = ''); enable(true); window.dispatchEvent(new Event('snapz3d')); } });
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = T.NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  scene = new T.Scene();
  const pm = new T.PMREMGenerator(renderer); scene.environment = pm.fromScene(new T.RoomEnvironment(), .04).texture; scene.environmentIntensity = .55;
  cam = new T.PerspectiveCamera(24, 1, 1, 200); ray = new T.Raycaster();
  hemi = new T.HemisphereLight('#ffffff', '#c8b0a0', .9); scene.add(hemi);
  sun = new T.DirectionalLight('#fff4e8', 1.9); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.bias = -.0006; sun.shadow.normalBias = .02; sun.shadow.radius = 5;
  scene.add(sun, sun.target);
  board = new T.Mesh(new T.RoundedBoxGeometry(1, 1, 1, 3, .06), new T.MeshStandardMaterial({ color:'#e9d7ca', roughness:.95 })); board.receiveShadow = true; scene.add(board);
  catcher = new T.Mesh(new T.PlaneGeometry(400, 400), new T.ShadowMaterial({ opacity:.16 })); catcher.rotation.x = -Math.PI / 2; catcher.receiveShadow = true; scene.add(catcher);
  for (let i = 0; i < 9; i++) blocks.push(makeBlock());
  const pg = new T.BoxGeometry(1, 1, 1);
  for (let i = 0; i < 48; i++) { const m = new T.Mesh(pg, new T.MeshStandardMaterial({ color:'#ffffff', roughness:.8 })); m.visible = false; m.castShadow = true; scene.add(m); parts.push({ m, life:0, v:new T.Vector3() }); }
  addEventListener('deviceorientation', e => { if (e.gamma == null) return; sway.tx = Math.max(-1, Math.min(1, e.gamma / 35)); sway.ty = Math.max(-1, Math.min(1, ((e.beta || 45) - 45) / 35)); });
  frame.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const r = frame.getBoundingClientRect(); sway.tx = ((e.clientX - r.left) / r.width - .5) * 1.4; sway.ty = ((e.clientY - r.top) / r.height - .5) * 1.4; });
  document.fonts && document.fonts.load('700 100px Fredoka').then(() => { for (const k in texCache) if (k !== 'glow') { texCache[k].dispose(); delete texCache[k]; } blocks.forEach(b => b.key = ''); }).catch(() => {});
  } catch (e) { console.warn('3D off: setup failed', e); if (canvas) canvas.remove(); canvas = null; return false; }
  ready = true; return true;
}
function makeBlock() {
  const g = new T.Group();
  const body = new T.Mesh(geo('clay'), bodyMat('clay', '#cccccc', false)); body.castShadow = true; body.receiveShadow = true;
  const top = new T.Mesh(new T.PlaneGeometry(.9, .9), new T.MeshStandardMaterial({ transparent:true, roughness:.85, depthWrite:false })); top.rotation.x = -Math.PI / 2;
  const glow = new T.Mesh(new T.PlaneGeometry(2.1, 2.1), new T.MeshBasicMaterial({ map:glowTex(), transparent:true, blending:T.AdditiveBlending, depthWrite:false })); glow.rotation.x = -Math.PI / 2; glow.position.y = .01;
  const ring = new T.Mesh(new T.TorusGeometry(.64, .06, 10, 56), new T.MeshBasicMaterial({ color:'#ffd54a' })); ring.rotation.x = Math.PI / 2; ring.position.y = .03;
  const coins = [0, 1, 2].map(() => { const c = new T.Mesh(coinGeo(), coinMat()); c.castShadow = true; c.visible = false; g.add(c); return c; });
  const inner = new T.Group(); inner.add(body, top); g.add(inner, glow, ring); g.visible = false; scene.add(g);
  return { g, inner, body, top, glow, ring, coins, key:'', bid:null, shown:false,
           y:0, vy:0, sy:1, vsy:0, rot:0, kickT:0, kick:'', dropDelay:0, px:0, pz:0, ws:1, wasGone:false, tilt:(Math.random() - .5) * .12 };
}
let _cg, _cm;
const coinGeo = () => _cg || (_cg = new T.CylinderGeometry(.18, .18, .08, 28));
const coinMat = () => _cm || (_cm = [new T.MeshStandardMaterial({ color:'#c98a00', metalness:.3, roughness:.4 }), new T.MeshStandardMaterial({ color:'#ffc21a', metalness:.25, roughness:.35, emissive:'#a86b00', emissiveIntensity:.3 }), new T.MeshStandardMaterial({ color:'#ffc21a', metalness:.25, roughness:.35 })]);

/* ---------- screen <-> world ---------- */
function toWorld(px, py, y, out) {
  NDC.set(px / W * 2 - 1, -(py / H * 2 - 1)); ray.setFromCamera(NDC, cam);
  PL.constant = -y; return ray.ray.intersectPlane(PL, out) || out.set(0, y, 0);
}
function layoutCenter(el) {                              // where the button sits, ignoring its animations
  let x = el.offsetWidth / 2, y = el.offsetHeight / 2, e = el;
  while (e && e !== frame) { x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent; }
  return [x, y, el.offsetWidth];
}
function liveCenter(el) {                                // where it is right now (flying to the slot)
  const f = frame.getBoundingClientRect(), r = el.getBoundingClientRect(), k = f.width / frame.offsetWidth || 1;
  return [(r.left + r.width / 2 - f.left) / k, (r.top + r.height / 2 - f.top) / k];
}

/* ---------- style ---------- */
function applyLook(id) {
  styleNow = id; blocks.forEach(b => b.key = '');
  const trayc = css('--trayc');
  if (board.material.map) board.material.map.dispose(); board.material.dispose();
  board.material = id === 'wood' ? new T.MeshStandardMaterial({ color:'#ffffff', map:woodTex('#7a5236'), roughness:.7 })
    : id === 'neon' ? new T.MeshStandardMaterial({ color:'#0d0f22', emissive:'#ff4fd8', emissiveIntensity:.05, roughness:.4, metalness:.4 })
    : id === 'paper' ? new T.MeshLambertMaterial({ color:trayc }) : new T.MeshStandardMaterial({ color:trayc, roughness:.95 });
  hemi.intensity = id === 'neon' ? .35 : .9; sun.intensity = id === 'neon' ? .9 : 1.9; scene.environmentIntensity = id === 'neon' ? .25 : .55;
  catcher.material.opacity = id === 'neon' ? .35 : id === 'paper' ? .22 : .16;
}

/* ---------- one frame ---------- */
function frameTick(now) {
  requestAnimationFrame(frameTick);
  try { draw(now); } catch (e) { console.warn('3D error, using 2D', e); enable(false); window.dispatchEvent(new Event('snapz3d')); }
}
function draw(now) {
  const dt = Math.min(.05, (now - (last || now)) / 1000); last = now; t += dt;
  if (!on) return;
  const home = document.getElementById('home');
  if (home && home.classList.contains('show')) { fpsWatch = null; return; }
  if (typeof chosenStyle !== 'undefined' && chosenStyle !== styleNow) applyLook(chosenStyle);
  // size
  const w = frame.offsetWidth, h = frame.offsetHeight;
  if (w !== W || h !== H) { W = w; H = h; renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1)); renderer.setSize(W, H, false); }
  const trayEl = document.getElementById('tray'); if (!trayEl) return;
  const [cx, cy] = layoutCenter(trayEl);
  // camera: looks at the tray centre, tilted, with a small sway
  sway.x += (sway.tx - sway.x) * Math.min(1, dt * 4); sway.y += (sway.ty - sway.y) * Math.min(1, dt * 4);
  const tilt = TILT + sway.y * .05, yaw = sway.x * .07;
  cam.aspect = W / H; cam.setViewOffset(W, H, W / 2 - cx, H / 2 - cy, W, H);
  cam.position.set(DIST * Math.sin(tilt) * Math.sin(yaw), DIST * Math.cos(tilt), DIST * Math.sin(tilt) * Math.cos(yaw)); cam.lookAt(0, 0, 0);
  cam.updateMatrixWorld(); cam.updateProjectionMatrix();
  // block size: from the middle button, a bit smaller so perspective never makes neighbours touch
  const els = trayEl.querySelectorAll('.blk');
  const mid = els[4] || els[0]; if (!mid) { renderer.render(scene, cam); return; }
  const [mx, my, mw] = layoutCenter(mid);
  const a = toWorld(mx - mw / 2, my, 0, V), ax = a.x, bx = toWorld(mx + mw / 2, my, 0, V2).x;
  const s = Math.abs(bx - ax) * .9, look = LOOK[styleNow] || LOOK.clay, hs = look.h * s;
  let minX = 1e9, maxX = -1e9, minZ = 1e9, maxZ = -1e9, newCount = 0;
  const bareV = typeof bareOn === 'function' && bareOn(), charV = !bareV && typeof facesOn === 'function' && facesOn();
  for (let i = 0; i < 9; i++) {
    const B = blocks[i], el = trayEl.querySelector(`.blk[data-i="${i}"]`), b = typeof tray !== 'undefined' ? tray[i] : null;
    if (!el || !b) { B.g.visible = false; continue; }
    // looks
    const fill = b.v === 0 ? css('--c0') : b.v < 0 ? css('--neg') : css(b.c), variant = bareV ? 'bare' : charV ? 'char' : 'num';
    const key = [styleNow, b.v, fill, !!b.gold, variant].join('|');
    if (key !== B.key) {
      B.key = key; B.body.geometry = geo(styleNow); B.body.material = bodyMat(styleNow, fill, !!b.gold);
      B.body.position.y = look.h / 2; B.top.position.y = look.h + .004;
      B.top.material.map = topTex(styleNow, b.v, b.gold ? '#f4c542' : fill, variant); B.top.material.needsUpdate = true;
      B.top.material.emissive = new T.Color(styleNow === 'neon' ? '#ffffff' : '#000000'); B.top.material.emissiveMap = styleNow === 'neon' ? B.top.material.map : null; B.top.material.emissiveIntensity = styleNow === 'neon' ? .9 : 0;
      B.body.visible = variant !== 'bare'; B.glow.visible = styleNow === 'neon' || !!b.gold; B.glow.material.color.set(b.gold ? '#ffd54a' : fill); B.glow.material.opacity = b.gold ? .45 : .5; B.glow.scale.setScalar(b.gold ? .8 : 1);
      B.inner.rotation.y = styleNow === 'paper' ? B.tilt : 0;
    }
    if (b.id !== B.bid) { B.bid = b.id; B.y = 3.2 + newCount * .25; B.vy = 0; B.dropDelay = newCount * .07; newCount++; B.wasGone = false; }
    // where
    const gone = el.classList.contains('gone'), flying = el.style.zIndex === '10';
    if (gone) { if (!B.wasGone) burst(B.g.position, fill, s); B.wasGone = true; B.g.visible = false; continue; }
    B.g.visible = true; B.body.castShadow = !flying;
    let px, pz, lift = 0;
    if (flying) { const [lx, ly] = liveCenter(el); const p = toWorld(lx, ly, hs / 2 + s * .9, V); px = p.x; pz = p.z; lift = s * .9; B.y = 0; B.vy = 0; }
    else { const [lx, ly] = layoutCenter(el); const p = toWorld(lx, ly, hs / 2, V); px = p.x; pz = p.z; }
    if (!flying) { const [lx, ly] = layoutCenter(el), q = toWorld(lx, ly, hs / 2, V2); minX = Math.min(minX, q.x); maxX = Math.max(maxX, q.x); minZ = Math.min(minZ, q.z); maxZ = Math.max(maxZ, q.z); }
    // springs: drop-in, lift when picked, squash when pressed
    const selOn = !flying && (el.classList.contains('sel') || (typeof sel !== 'undefined' && sel.includes(b)));
    if (B.dropDelay > 0) B.dropDelay -= dt;
    else if (B.y > 0 || B.vy !== 0) { B.vy -= 70 * dt; B.y += B.vy * dt; if (B.y <= 0) { B.y = 0; B.vy = Math.abs(B.vy) > 4 ? -B.vy * .28 : 0; if (B.vy) B.sy = .7; } }
    const liftT = selOn ? .55 : 0;
    B.lift = (B.lift || 0) + (liftT - (B.lift || 0)) * Math.min(1, dt * 14);
    const syT = el.classList.contains('down') ? .72 : 1;
    B.vsy += ((syT - B.sy) * 260 - B.vsy * 14) * dt; B.sy += B.vsy * dt;
    let rz = selOn ? Math.sin(t * 9) * .05 : 0, rx = 0;
    if (B.kickT > 0) { B.kickT -= dt; const k = B.kickT;
      if (B.kick === 'bounce') { rz += Math.sin(k * 40) * .18 * k * 2.5; }
      if (B.kick === 'hint') { rz += Math.sin(k * 14) * .22; B.lift += Math.max(0, Math.sin(k * 7)) * .02; } }
    const idle = styleNow === 'jelly' ? Math.sin(t * 2.6 + i) * .035 : styleNow === 'clay' ? Math.sin(t * 2 + i) * .012 : 0;
    const sxz = (1 + (1 - B.sy) * .5) * (1 + idle);
    B.g.position.set(px, B.y * s + B.lift * s + lift, pz);
    B.g.scale.set(s * sxz, s * B.sy * (1 - idle), s * sxz);
    B.g.rotation.set(rx, 0, rz);
    B.ring.visible = selOn; if (selOn) { const p = 1 + Math.sin(t * 8) * .05; B.ring.scale.set(p, p, p); }
    // coins on top
    const n = Math.min(3, b.coins || 0);
    B.coins.forEach((c, k) => { c.visible = k < n && !flying; if (!c.visible) return; c.position.set(.36 - k * .16, look.h + .28 + k * .05 + Math.sin(t * 3 + k) * .04, -.34 + k * .05); c.rotation.set(Math.PI / 2 - .5, t * 3 + k, 0); });
  }
  // board under the blocks
  if (minX < 1e8) {
    const pad = s * .66; board.scale.set(maxX - minX + 2 * pad, s * .3, maxZ - minZ + 2 * pad); board.position.set((minX + maxX) / 2, -s * .15, (minZ + maxZ) / 2);
    catcher.position.y = -s * .3;
    const R = Math.max(board.scale.x, board.scale.z);
    sun.position.set(board.position.x - R * .7, R * 1.7, board.position.z - R * .45); sun.target.position.copy(board.position);
    const sc = sun.shadow.camera; sc.left = sc.bottom = -R; sc.right = sc.top = R; sc.near = .1; sc.far = R * 5; sc.updateProjectionMatrix();
  }
  // bursts
  parts.forEach(p => { if (p.life <= 0) return; p.life -= dt; p.v.y -= 30 * dt; p.m.position.addScaledVector(p.v, dt); p.m.rotation.x += dt * 8; p.m.rotation.y += dt * 6;
    const k = Math.max(0, p.life / .8); p.m.scale.setScalar(p.size * k); if (p.life <= 0) p.m.visible = false; });
  renderer.render(scene, cam);
  watchFps(now);
}
function burst(pos, color, s) {
  let n = 0;
  for (const p of parts) { if (p.life > 0) continue; p.life = .8; p.size = s * (.1 + Math.random() * .1); p.m.material.color.set(color); p.m.position.copy(pos); p.m.position.y += s * .5;
    p.v.set((Math.random() - .5) * 10 * s, (5 + Math.random() * 6) * s, (Math.random() - .5) * 10 * s); p.m.visible = true; if (++n >= 10) break; }
}
// too slow: measured over 3 s of real play (starts 1 s in, ignores time in the background or paused).
// Under 26 fps -> 2D for this visit; after 2 slow visits 2D is remembered (the 3D button turns it back on).
function watchFps(now) {
  if (window.__no3dFallback || !fpsWatch || fpsWatch.done) { if (!fpsWatch) fpsWatch = { first:now, prev:now, time:0, frames:0 }; return; }
  const gap = now - fpsWatch.prev; fpsWatch.prev = now;
  if (now - fpsWatch.first < 1000 || gap > 250 || document.hidden || (typeof paused !== 'undefined' && paused)) return;
  fpsWatch.time += gap; fpsWatch.frames++;
  if (fpsWatch.time >= 3000) {
    const fps = fpsWatch.frames / (fpsWatch.time / 1000); fpsWatch.done = true;
    if (fps < 26) {
      const n = (+localStorage.getItem('ssm-3dslow') || 0) + 1; localStorage.setItem('ssm-3dslow', n);
      if (n >= 2) localStorage.setItem(LS, 'false');
      console.warn('3D too slow (' + fps.toFixed(0) + ' fps), using 2D'); enable(false); window.dispatchEvent(new Event('snapz3d'));
    } else localStorage.setItem('ssm-3dslow', 0);
  }
}
document.addEventListener('visibilitychange', () => { fpsWatch = null; });

/* ---------- public ---------- */
function enable(want) {
  if (want && (lost || !init())) want = false;
  on = !!want; frame.classList.toggle('three', on);
  if (canvas) canvas.style.display = on ? 'block' : 'none';
  fpsWatch = null; return on;
}
const view3d = {
  enable, get on() { return on; },
  set(want) { localStorage.setItem(LS, want ? 'true' : 'false'); if (want) localStorage.setItem('ssm-3dslow', 0); return enable(want); },
  kick(i, kind) { const B = blocks[i]; if (!B) return; B.kick = kind; B.kickT = kind === 'hint' ? 1.8 : .45; if (kind === 'squish') { B.sy = .78; B.vsy = 0; } },
  onStart() { fpsWatch = null; },
  stats() { return { on, W, H, style:styleNow, visible:blocks.filter(b => b.g.visible).length }; },
};
window.view3d = view3d;
enable(localStorage.getItem(LS) !== 'false');
requestAnimationFrame(frameTick);
window.dispatchEvent(new Event('snapz3d'));
