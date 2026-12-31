// 3Dマップのビューア。<div class="viewer" data-map="ID" data-model="model.glbのURL"> を見つけて動かす。
// 建物の情報は <script type="application/json" id="map-ID">。モデル内の建物は、名前(id)を map.json と揃える。
import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';

const ACCENT = new T.Color('#e4472f'), RELATED = new T.Color('#5fb0dc');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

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
  const ctl = new OrbitControls(cam, cv);
  ctl.enableDamping = !calm; ctl.enablePan = false; ctl.maxPolarAngle = 1.45;
  cv.style.touchAction = 'pan-y'; // 縦スワイプはページのスクロールに残す
  // ホイールは Ctrl/⌘ を押しているときだけ拡大。ふだんはページをスクロール
  el.addEventListener('wheel', e => { if (!e.ctrlKey && !e.metaKey) e.stopImmediatePropagation(); }, {capture: true});

  const parts = new Map(), pins = new Map(), tip = el.querySelector('.tip');
  let radius = 100, center = new T.Vector3(), picked = null, use = '', dirty = true;
  const home = new T.Vector3(.62, .62, 1).normalize();

  const frame = () => {
    const half = T.MathUtils.degToRad(cam.fov / 2);
    const fit = Math.min(half, Math.atan(Math.tan(half) * cam.aspect));
    const d = radius * .94 / Math.sin(fit);
    ctl.minDistance = d * .3; ctl.maxDistance = d * 1.4;
    ctl.target.copy(center); cam.position.copy(center).addScaledVector(home, d);
    cam.far = d * 4; cam.near = d / 100; cam.updateProjectionMatrix(); ctl.update(); dirty = true;
  };
  const size = () => {
    const w = el.clientWidth, h = el.clientHeight; if (!w || !h) return;
    const was = cam.aspect; renderer.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix();
    if (Math.abs(was - cam.aspect) > .01) frame(); dirty = true;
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
  const pick = id => { picked = id === picked ? null : id; paint(); };

  root.addEventListener('click', e => {
    const b = e.target.closest('[data-b]'), u = e.target.closest('[data-use]'), z = e.target.closest('[data-zoom]');
    if (b) pick(b.dataset.b);
    if (u) { use = u.dataset.use; if (picked && use && !map.buildings.find(b => b.id === picked).for?.includes(use)) picked = null;
      root.querySelectorAll('[data-use]').forEach(x => x.setAttribute('aria-pressed', x === u)); paint(); }
    if (z) { if (z.dataset.zoom === '0') frame(); else {
      const v = cam.position.clone().sub(ctl.target), k = z.dataset.zoom === '+' ? .8 : 1.25;
      v.setLength(T.MathUtils.clamp(v.length() * k, ctl.minDistance, ctl.maxDistance));
      cam.position.copy(ctl.target).add(v); dirty = true; } }
  });

  // ドラッグではなくタップのときだけ、3Dの建物を選ぶ
  let down = null; const ray = new T.Raycaster();
  cv.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; });
  cv.addEventListener('pointerup', e => {
    if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return;
    const r = cv.getBoundingClientRect();
    ray.setFromCamera(new T.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), cam);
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
      parts.set(b.id, {obj, info: b, top, mats: [...own.values()].map(m => ({m, base: m.color.clone()}))});
      const pin = document.createElement('button'); pin.className = 'pin'; pin.type = 'button'; pin.title = b.name; pin.setAttribute('aria-label', b.name);
      pin.onclick = () => pick(b.id); el.append(pin); pins.set(b.id, pin);
    }
    msg.hidden = true; el.classList.add('ready'); size(); frame(); paint();
  };
  const fail = e => { console.error(e); msg.textContent = '3Dマップを読み込めませんでした。ページを開き直してください。'; };
  const src = el.dataset.model ? el.dataset.model : null, inline = document.getElementById('glb-' + el.dataset.map);
  const loader = new GLTFLoader();
  if (inline) loader.parse(Uint8Array.from(atob(inline.textContent), c => c.charCodeAt(0)).buffer, '', ready, fail);
  else loader.load(src, ready, e => { msg.textContent = `3Dマップを読み込み中 ${(e.loaded / 1e6).toFixed(1)} MB`; }, fail);

  ctl.addEventListener('change', () => { dirty = true; });
  const sizer = new ResizeObserver(size); sizer.observe(el);
  let seen = true; new IntersectionObserver(([e]) => { seen = e.isIntersecting; dirty = true; }).observe(el);
  const v = new T.Vector3();
  const place = (n, p) => { v.copy(p).project(cam); n.style.transform = `translate(${(v.x + 1) / 2 * el.clientWidth}px,${(1 - v.y) / 2 * el.clientHeight}px)`; };
  renderer.setAnimationLoop(() => {
    if (!seen) return; ctl.update(); if (!dirty) return; dirty = false;
    renderer.render(scene, cam);
    for (const [id, p] of parts) place(pins.get(id), p.top);
    if (!tip.hidden) place(tip, parts.get(picked).top);
  });
}

// 画面に出たときに初めて読み込む
const io = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) { io.unobserve(e.target); start(e.target); } }, {rootMargin: '200px'});
document.querySelectorAll('.viewer').forEach(v => io.observe(v));
