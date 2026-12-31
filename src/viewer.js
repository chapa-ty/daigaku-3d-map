// 3Dマップのビューア。<div class="viewer" data-map="ID" data-model="model.glbのURL"> を見つけて動かす。
// 建物の情報は <script type="application/json" id="map-ID">。モデル内の建物は、名前(id)を map.json と揃える。
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';

const ACCENT = new T.Color('#e4472f'), RELATED = new T.Color('#5fb0dc');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, fine = matchMedia('(hover:hover) and (pointer:fine)').matches;

function start(el) {
  const map = JSON.parse(document.getElementById('map-' + el.dataset.map).textContent);
  const root = el.closest('[data-tour]') || el;
  const msg = el.querySelector('.load');
  let renderer;
  try { renderer = new T.WebGLRenderer({antialias: true, alpha: true}); }
  catch { msg.textContent = 'このブラウザでは3Dを表示できません。建物の説明は下の一覧で読めます。'; return; }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  const cv = renderer.domElement;
  cv.setAttribute('role', 'img');
  cv.setAttribute('aria-label', map.name + 'の3Dマップ');
  el.prepend(cv);

  const scene = new T.Scene(), cam = new T.PerspectiveCamera(28, 1, 1, 5000);
  scene.add(new T.HemisphereLight('#ffffff', '#9fc3d6', 1.5));
  const sun = new T.DirectionalLight('#fffaf2', 2.4);
  sun.castShadow = true; scene.add(sun, sun.target);
  const parts = new Map(), pins = new Map(), tip = el.querySelector('.tip');
  let radius = 100, center = new T.Vector3(), picked = null, use = '', dirty = true;

  // 操作は、キャンパスのマップ(campus.js)と同じ割り当て。視点は、画面中央の地点 at と、向き th・見下ろす角度 ph・距離 d で決める
  const at = new T.Vector3(), clamp = T.MathUtils.clamp;
  let th = .555, ph = .485, d = 100, fit = 100, push = 0, fly = null;
  const aim = () => {
    const x = at.x - center.x, z = at.z - center.z, l = Math.hypot(x, z), m = radius * .8;
    if (l > m) { at.x = center.x + x / l * m; at.z = center.z + z / l * m; }
    cam.position.set(at.x + Math.sin(th) * Math.cos(ph) * d, at.y + Math.sin(ph) * d, at.z + Math.cos(th) * Math.cos(ph) * d);
    cam.lookAt(at); cam.updateMatrixWorld(); dirty = true;
  };
  const go = (p, to, turn = th, down = ph) => { push = 0; fly = {t: calm ? 1 : 0, a: [at.x, at.y, at.z, d, th, ph], b: [p.x, p.y, p.z, to, turn, down]}; };
  const frame = now => {
    const half = T.MathUtils.degToRad(cam.fov / 2);
    fit = radius * .94 / Math.sin(Math.min(half, Math.atan(Math.tan(half) * cam.aspect)));
    cam.far = fit * 4; cam.near = fit / 100; cam.updateProjectionMatrix();
    go(center, fit, th + Math.atan2(Math.sin(.555 - th), Math.cos(.555 - th)), .485); if (now) { fly.t = 1; tick(0); }
  };
  const zoom = k => { d = clamp(d * k, fit * .15, fit * 1.4); };
  const orbit = a => { th += a; }, tilt = a => { ph = clamp(ph - a, .06, 1.55); };
  const swing = (s, x, y) => { s.X = s.X * .9 + Math.abs(x); s.Y = s.Y * .9 + Math.abs(y); if (x && s.X > s.Y * .4) orbit(x); if (y && s.Y > s.X * .4) tilt(y); };
  const tick = dt => {
    if (fly) { fly.t = Math.min(1, fly.t + dt); const e = fly.t * fly.t * (3 - 2 * fly.t), v = fly.a.map((a, i) => a + (fly.b[i] - a) * e); at.set(v[0], v[1], v[2]); [, , , d, th, ph] = v; if (fly.t === 1) fly = null; aim(); }
    else if (push) { const w = push * (1 - Math.exp(-dt * 14)); push -= w; if (Math.abs(push) < .002) push = 0; zoom(Math.exp(w)); aim(); }
  };
  const size = () => {
    const w = el.clientWidth, h = el.clientHeight; if (!w || !h) return;
    const was = cam.aspect; renderer.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix();
    if (Math.abs(was - cam.aspect) > .01) frame(true); dirty = true;
  };
  const paint = () => {
    for (const [id, p] of parts) {
      const b = p.info, on = id === picked, rel = use && b.for?.includes(use);
      for (const {m, base} of p.mats) { m.color.copy(base); if (on) m.color.lerp(ACCENT, .85); else if (rel) m.color.lerp(RELATED, .6); }
      pins.get(id).classList.toggle('on', on); pins.get(id).hidden = !!use && !rel && !on;
    }
    root.querySelectorAll('[data-b]').forEach(x => {
      const b = map.buildings.find(b => b.id === x.dataset.b);
      x.setAttribute('aria-expanded', b.id === picked);
      x.closest('li').hidden = !!use && !b.for?.includes(use);
    });
    tip.hidden = !parts.has(picked); if (!tip.hidden) tip.textContent = parts.get(picked).info.name;
    dirty = true;
  };
  // 選んだ建物に近づく
  const pick = id => { picked = id === picked ? null : id; if (parts.has(picked)) { const p = parts.get(picked); go(p.mid, clamp(p.size * 4.2, fit * .3, fit), th, .5); } paint(); };

  root.addEventListener('click', e => {
    const b = e.target.closest('[data-b]'), u = e.target.closest('[data-use]'), z = e.target.closest('[data-zoom]');
    if (b) pick(b.dataset.b);
    if (u) { use = u.dataset.use; if (picked && use && !map.buildings.find(b => b.id === picked).for?.includes(use)) picked = null;
      root.querySelectorAll('[data-use]').forEach(x => x.setAttribute('aria-pressed', x === u)); paint(); }
    if (z) frame();
  });

  // ページの途中にあるので、模型を一度押すまでは、2本指の上下(スマホは1本指の上下)をページのスクロールに残す
  const hint = document.createElement('span'); hint.className = 'hint'; hint.hidden = true; hint.textContent = fine ? '模型をクリックすると、2本指で操作できます' : '模型をタップすると、指で操作できます'; el.append(hint);
  let on = false, hid = 0;
  const turn = v => { on = v; cv.style.touchAction = v ? 'none' : 'pan-y'; if (v) hint.hidden = true; };
  const tell = () => { if (on) return; hint.hidden = false; clearTimeout(hid); hid = setTimeout(() => { hint.hidden = true; }, 1800); };
  turn(false);
  addEventListener('pointerdown', e => { if (!el.contains(e.target)) turn(false); }, true);
  el.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && !PT.size) turn(false); });

  // タッチパッド: 滑らせると回り込み、つまむ・広げる(ctrlKeyつきで届く)で拡大縮小。マウスのホイールは1目盛りが120の倍数
  const notch = e => e.deltaMode === 1 || !e.deltaX && e.wheelDeltaY && e.wheelDeltaY % 120 === 0;
  let pad = null, padT = 0;
  el.addEventListener('wheel', e => {
    if (!on && !e.ctrlKey) { tell(); return; }
    e.preventDefault(); const n = performance.now(), u = e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? 400 : 1; fly = null;
    if (!pad || n - padT > 300) pad = {X: 0, Y: 0, mouse: notch(e)}; padT = n; if (pad.mouse && !notch(e)) pad.mouse = false;
    if (e.ctrlKey || pad.mouse) push = clamp(push + clamp(e.deltaY * u, -120, 120) * (e.ctrlKey ? .01 : .0018), -1.5, 1.5);
    else { push = 0; swing(pad, clamp(e.deltaX * u * .004, -.3, .3), clamp(e.deltaY * u * .004, -.3, .3)); aim(); }
  }, {passive: false});

  // ドラッグ(1本指)は地面をつかんで移動、右ドラッグは回り込み、2本指はつまむ・広げる・ひねる・滑らせる
  const ray = new T.Raycaster(), PT = new Map(); let down = null, two = null, spin = false;
  const shoot = (x, y) => { const r = cv.getBoundingClientRect(); ray.setFromCamera(new T.Vector2((x - r.left) / r.width * 2 - 1, 1 - (y - r.top) / r.height * 2), cam); return ray.ray; };
  const ground = (x, y) => { const q = shoot(x, y); return q.direction.y < -.05 ? q.origin.clone().addScaledVector(q.direction, (at.y - q.origin.y) / q.direction.y) : null; };
  const pan = (x0, y0, x1, y1) => { const a = ground(x0, y0), b = ground(x1, y1); if (!a || !b) return; a.sub(b).clampLength(0, radius * .3); at.add(a); };
  const pinch = () => {
    const [a, b] = [...PT.values()], g = Math.max(20, Math.hypot(a[0] - b[0], a[1] - b[1])), an = Math.atan2(b[1] - a[1], b[0] - a[0]), mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
    if (!two) { two = {g, an, mx, my, g0: g, mx0: mx, my0: my, turn: 0, t0: 0, mode: '', X: 0, Y: 0, z: 1}; return; }
    let r = Math.atan2(Math.sin(an - two.an), Math.cos(an - two.an)); const dx = mx - two.mx, dy = my - two.my, k = two.g / g;
    Object.assign(two, {an, mx, my, g}); two.turn += r;
    if (!two.mode) {
      const D = Math.hypot(mx - two.mx0, my - two.my0), A = Math.abs(two.turn - two.t0) * g / 2, G = Math.abs(g - two.g0);
      if (D > 10 && A < D * .5 && G < D) { two.mode = 'slide'; two.g0 = g; if (two.z) zoom(1 / two.z); }
      else if (Math.abs(two.turn) > .12 && A >= D * .5) two.mode = 'twist';
      else if (G > 24) Object.assign(two, {g0: g, mx0: mx, my0: my, t0: two.turn, z: 0});
      r = 0;
    }
    if (two.mode === 'slide') { if (!two.zoom && Math.abs(Math.log(g / two.g0)) > .18) two.zoom = 1; else if (two.zoom) zoom(k); swing(two, -dx / Math.min(el.clientWidth, 700) * Math.PI, -dy * .006); }
    else { two.z *= k; zoom(k); if (r) orbit(r); }
    aim();
  };
  cv.addEventListener('contextmenu', e => e.preventDefault());
  cv.addEventListener('pointerdown', e => {
    try { cv.setPointerCapture(e.pointerId); } catch {}
    PT.set(e.pointerId, [e.clientX, e.clientY]); fly = null; push = 0; two = null; pad = null;
    spin = e.pointerType === 'mouse' && (e.button === 2 || e.ctrlKey); down = PT.size === 1 && !spin ? [e.clientX, e.clientY] : null;
    if (e.pointerType === 'mouse') turn(true);
  });
  cv.addEventListener('pointermove', e => {
    const o = PT.get(e.pointerId); if (!o) return;
    if (PT.size === 1) {
      if (down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) <= 6) return;
      down = null; if (spin) { orbit(-(e.clientX - o[0]) / 700 * Math.PI); tilt(-(e.clientY - o[1]) * .005); } else pan(o[0], o[1], e.clientX, e.clientY);
      aim();
    }
    PT.set(e.pointerId, [e.clientX, e.clientY]); if (PT.size === 2) pinch();
  });
  const lost = e => { PT.delete(e.pointerId); two = null; };
  cv.addEventListener('pointercancel', e => { lost(e); down = null; tell(); });
  cv.addEventListener('pointerup', e => {
    const tap = down; lost(e); down = null; turn(true); if (!tap) return;
    shoot(e.clientX, e.clientY);
    let o = ray.intersectObjects([...parts.values()].map(p => p.obj), true)[0]?.object;
    while (o && !parts.has(o.name)) o = o.parent;
    if (o) pick(o.name);
  });

  const ready = ({scene: model}) => {
    scene.add(model);
    model.traverse(o => { if (o.isMesh) { o.castShadow = o.name !== 'base'; o.receiveShadow = true; } });
    const box = new T.Box3().setFromObject(model), s = box.getSize(new T.Vector3());
    box.getCenter(center); radius = s.length() / 2; center.y = box.min.y + s.y * .3;
    sun.position.copy(center).add(new T.Vector3(-.9, 1.3, .7).multiplyScalar(radius)); sun.target.position.copy(center);
    const c = sun.shadow.camera; c.left = c.bottom = -radius; c.right = c.top = radius; c.near = 1; c.far = radius * 4; c.updateProjectionMatrix();
    sun.shadow.mapSize.set(2048, 2048); sun.shadow.normalBias = radius / 400; sun.shadow.radius = 3;
    for (const b of map.buildings) {
      const obj = model.getObjectByName(b.id); if (!obj) { console.warn('モデルに建物がありません:', b.id); continue; }
      const own = new Map();
      obj.traverse(o => { if (o.isMesh) { if (!own.has(o.material)) own.set(o.material, o.material.clone()); o.material = own.get(o.material); } });
      const bb = new T.Box3().setFromObject(obj), top = bb.getCenter(new T.Vector3()); top.y = bb.max.y + s.y * .05;
      parts.set(b.id, {obj, info: b, top, mid: bb.getCenter(new T.Vector3()).setY(center.y), size: bb.getSize(new T.Vector3()).length(), mats: [...own.values()].map(m => ({m, base: m.color.clone()}))});
      const pin = document.createElement('button'); pin.className = 'pin'; pin.type = 'button'; pin.title = b.name; pin.setAttribute('aria-label', b.name);
      pin.onclick = () => { turn(true); pick(b.id); }; el.append(pin); pins.set(b.id, pin);
    }
    msg.hidden = true; el.classList.add('ready'); size(); frame(true); paint();
  };
  const fail = e => { console.error(e); msg.textContent = '3Dマップを読み込めませんでした。ページを開き直してください。'; };
  const src = el.dataset.model ? el.dataset.model : null, inline = document.getElementById('glb-' + el.dataset.map);
  const loader = new GLTFLoader();
  if (inline) loader.parse(Uint8Array.from(atob(inline.textContent), c => c.charCodeAt(0)).buffer, '', ready, fail);
  else loader.load(src, ready, e => { msg.textContent = `3Dマップを読み込み中 ${(e.loaded / 1e6).toFixed(1)} MB`; }, fail);

  const sizer = new ResizeObserver(size); sizer.observe(el);
  if (/[?&]dbg/.test(location.search)) (window.VW ||= {})[el.dataset.map] = () => ({at: at.toArray().map(v => +v.toFixed(1)), th: +th.toFixed(2), ph: +ph.toFixed(2), d: +d.toFixed(1), on, picked});
  let seen = true; new IntersectionObserver(([e]) => { seen = e.isIntersecting; dirty = true; }).observe(el);
  const v = new T.Vector3();
  const place = (n, p) => { v.copy(p).project(cam); n.style.transform = `translate(${(v.x + 1) / 2 * el.clientWidth}px,${(1 - v.y) / 2 * el.clientHeight}px)`; };
  let last = 0;
  renderer.setAnimationLoop(n => {
    const dt = Math.min(.1, (n - last) / 1000 || 0); last = n;
    if (!seen) return; tick(dt); if (!dirty) return; dirty = false;
    renderer.render(scene, cam);
    for (const [id, p] of parts) place(pins.get(id), p.top);
    if (!tip.hidden) place(tip, parts.get(picked).top);
  });
}

// 画面に出たときに初めて読み込む
const io = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) { io.unobserve(e.target); start(e.target); } }, {rootMargin: '200px'});
document.querySelectorAll('.viewer').forEach(v => io.observe(v));
