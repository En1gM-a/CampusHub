// map3d.js: the interactive 3D campus map inside the Maps page (three.js + Motion, both already loaded by the shell).
// Shapes come from campus-geo.js (map units, campus-up; 1 unit ≈ 0.41 m; true north is 25.6° clockwise from up).
// It talks to pages/map.js with DOM events on the page root:
//   in:  map:select {id, floor} · map:floor {id, floor} · map:route {id} · map:filter {kind} · map:clear
//   out: map:pick {id, minutes}
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { CSS2DRenderer, CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';
import GEO from './campus-geo.js';

const M_PER_UNIT = 0.41, WALK_M_PER_MIN = 75, STOREY = 8.5, NORTH_DEG = 25.6, CX = 330, CZ = 440;
const ROOF = { Offices: '#e3a008', Colleges: '#8c1515', Classrooms: '#b4433f', Library: '#3f7f95', Labs: '#e8661c', Sports: '#2f9e5a',
  Food: '#d7263d', 'Basic Ed': '#f0935a', Study: '#c9a227', Landmark: '#5fae6b' };
const FILTER = { classrooms: ['Classrooms', 'Colleges', 'Basic Ed'], offices: ['Offices'], labs: ['Labs', 'Library', 'Study'], food: ['Food'], sports: ['Sports'], landmarks: ['Landmark'] };
const MAJOR = new Set(['rtl', 'nge', 'gle', 'acad', 'lrac', 'sal', 'link', 'allied', 'gym', 'elem']);
const COLLEGE_AT = { cnahs: [344, 818], ccs: [344, 792], cmba: [240, 636], case: [462, 360], cea: [487, 383], ccj: [512, 407] };
const THEME = {
  light: { ground: '#eadfd9', campus: '#f8f3ef', wall: '#f6efe9', core: '#6f5a56', floor: '#eadfd8', road: '#cdbfba', walk: '#b39893', court: '#d98b4f', parking: '#dcd3cf', green: '#bfdcb6', post: '#9c8682' },
  dark: { ground: '#160f0f', campus: '#221717', wall: '#4b3a38', core: '#0e0909', floor: '#3a2b2a', road: '#2d2121', walk: '#6f514d', court: '#8a4f2a', parking: '#2f2526', green: '#2c4630', post: '#5c4744' }
};
const v2 = ([x, y]) => new THREE.Vector2(x - CX, CZ - y);
const toShape = (outer, holes = []) => { const s = new THREE.Shape(outer.map(v2)); for (const h of holes) s.holes.push(new THREE.Path(h.map(v2))); return s; };
const world = ([x, y], h = 0) => new THREE.Vector3(x - CX, h, y - CZ);
const bbox = pts => pts.reduce((b, [x, y]) => [Math.min(b[0], x), Math.min(b[1], y), Math.max(b[2], x), Math.max(b[3], y)], [1e9, 1e9, -1e9, -1e9]);
const flatGeo = shapes => new THREE.ShapeGeometry(shapes).rotateX(-Math.PI / 2);
const slabGeo = (shapes, depth) => new THREE.ExtrudeGeometry(shapes, { depth, bevelEnabled: false }).rotateX(-Math.PI / 2);
const pathOf = (pts, y) => { const p = new THREE.CurvePath(); for (let i = 1; i < pts.length; i++) p.add(new THREE.LineCurve3(world(pts[i - 1], y), world(pts[i], y))); return p; };
const lengthOf = pts => pts.slice(1).reduce((L, p, i) => L + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export function mountMap(stage, root, ch) {
  const { animate, EASE, EASE_IO, reduced } = ch;
  const D = ch.D, byId = Object.fromEntries(D.buildings.map(b => [b.id, b]));
  let T = THEME[document.body.dataset.mode === 'dark' ? 'dark' : 'light'];
  let raf = 0, disposed = false, selected = null, hovered = null, filterKinds = null, flyAnim = null, routeObj = null;
  const offs = [], mats = [], extra = [], pickables = [], B = {};

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.domElement.className = 'm3-canvas';
  renderer.domElement.setAttribute('aria-hidden', 'true');
  const labels = new CSS2DRenderer();
  labels.domElement.className = 'm3-labels';
  const ui = document.createElement('div');
  ui.className = 'm3-ui';
  const order = Object.keys(GEO.buildings).filter(id => byId[id]).sort((a, b) => byId[a].short.localeCompare(byId[b].short));
  ui.innerHTML = `<div class="m3-ctrls"><button type="button" data-m3="in" aria-label="Zoom in">+</button><button type="button" data-m3="out" aria-label="Zoom out">−</button><button type="button" data-m3="reset" aria-label="Reset view"><svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 10a6.5 6.5 0 1 0 2-4.7"/><path d="M3.5 3.5v3.3h3.3"/></svg></button></div>
<div class="m3-compass" title="True north"><svg viewBox="0 0 30 30" aria-hidden="true"><path d="M15 2.5 19.5 15h-9z" fill="#8c1515"/><path d="M15 27.5 10.5 15h9z" fill="#cdbfb9"/><circle cx="15" cy="15" r="2" fill="#fff"/></svg><span class="sr-only">Compass: true north</span></div>
<p class="m3-hint">${matchMedia('(pointer: coarse)').matches ? 'Drag to orbit · pinch to zoom · tap a building' : 'Drag to orbit · scroll to zoom · click a building'}</p>
<div class="m3-list" role="group" aria-label="Buildings on the map">${order.map(id => `<button type="button" data-b="${id}">${esc(byId[id].short)}</button>`).join('')}</div>`;
  stage.append(renderer.domElement, labels.domElement, ui);
  const needle = ui.querySelector('.m3-compass svg'), hint = ui.querySelector('.m3-hint');

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 5, 6000);
  const controls = new OrbitControls(camera, renderer.domElement);
  Object.assign(controls, { enableDamping: true, dampingFactor: 0.08, minDistance: 110, maxDistance: 1500, maxPolarAngle: 1.22, minPolarAngle: 0.12, screenSpacePanning: false, rotateSpeed: 0.6, zoomSpeed: 0.9 });
  const sun = new THREE.DirectionalLight('#fff1e2', 2.2);
  sun.position.set(-280, 560, 300);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -560, right: 560, top: 560, bottom: -560, near: 50, far: 1700 });
  sun.shadow.bias = -0.0008;
  scene.add(new THREE.HemisphereLight('#fff8f2', '#c9b4ab', 1.6), sun);

  const mat = (key, opts = {}) => { const m = new THREE.MeshLambertMaterial({ color: T[key] || key, ...opts }); mats.push([m, key]); return m; };
  const label = (html, cls, pos) => { const el = document.createElement('div'); el.className = 'm3-l'; el.innerHTML = `<span class="${cls}">${html}</span>`; const o = new CSS2DObject(el); o.position.copy(pos); return o; };

  // Ground: surroundings, campus lot, roads, walkway, courts, parking, greens
  const ground = (pts, key, y) => { const m = new THREE.Mesh(flatGeo([toShape(pts)]), mat(key)); m.position.y = y; m.receiveShadow = true; scene.add(m); return m; };
  ground([[-1200, -1100], [1900, -1100], [1900, 2000], [-1200, 2000]], 'ground', -0.4);
  ground(GEO.ground, 'campus', 0);
  ground(GEO.road, 'road', 0.1);
  ground(GEO.northRoad, 'road', 0.1);
  for (const f of GEO.flats) ground(f.poly, f.kind === 'court' ? 'court' : f.kind, 0.35);
  const walk = new THREE.Mesh(new THREE.TubeGeometry(pathOf(GEO.walk, 0.6), 160, 4.2, 6, false), mat('walk'));
  walk.scale.y = 0.12;
  walk.receiveShadow = true;
  scene.add(walk);
  scene.add(label('N. Bacalso Avenue', 'm3-label t1 m3-road', world([330, 880], 1)));
  scene.add(label('Tres de Abril St.', 'm3-label t2 m3-road', world([398, -30], 1)));

  // Buildings: one slab per floor over a dark core, so the gaps read as floor lines and floors can peel apart
  for (const [id, g] of Object.entries(GEO.buildings)) {
    const info = byId[id] || { short: id.toUpperCase(), name: id, kind: 'Classrooms', floors: [['G', []]] };
    const shapes = g.shapes.map(s => toShape(s.outer, s.holes));
    const all = g.shapes.flatMap(s => s.outer), [x0, y0, x1, y1] = bbox(all);
    const group = new THREE.Group();
    group.userData.id = id;
    const roofColor = ROOF[info.kind] || '#b4433f';
    const m = { wall: mat('wall', { transparent: true }), roof: mat(roofColor, { transparent: true }), floor: mat('floor', { transparent: true }), core: mat('core', { transparent: true }) };
    const n = g.flat || g.roofOnly ? 0 : info.floors.length, storey = id === 'gym' ? 13 : STOREY;
    const slabs = [];
    let core = null, height = 1;
    if (g.flat) {
      const f = new THREE.Mesh(flatGeo(shapes), m.roof);
      f.position.y = 0.7;
      f.receiveShadow = true;
      group.add(f);
      pickables.push(f);
    } else if (g.roofOnly) {
      const r = new THREE.Mesh(slabGeo(shapes, 1.6), [m.roof, m.roof]);
      r.position.y = 13;
      r.castShadow = r.receiveShadow = true;
      group.add(r);
      pickables.push(r);
      const post = new THREE.CylinderGeometry(1.3, 1.3, 13, 8);
      extra.push(post);
      for (const p of g.shapes[0].outer) { const c = new THREE.Mesh(post, m.core); c.position.copy(world(p, 6.5)); c.castShadow = true; group.add(c); pickables.push(c); }
      height = 15;
    } else {
      const geo = slabGeo(shapes, storey - 1.1);
      for (let i = 0; i < n; i++) {
        const s = new THREE.Mesh(geo, [i === n - 1 ? m.roof : m.floor, m.wall]);
        s.position.y = i * storey;
        s.castShadow = s.receiveShadow = true;
        group.add(s);
        slabs.push(s);
        pickables.push(s);
      }
      // the core sits slightly inside the walls; scaling about the footprint centre keeps it centred
      const k = Math.max(0.9, 1 - 3 / Math.min(x1 - x0, y1 - y0)), cx = (x0 + x1) / 2 - CX, cz = (y0 + y1) / 2 - CZ;
      core = new THREE.Mesh(slabGeo(shapes, n * storey - 1.6), m.core);
      core.scale.set(k, 1, k);
      core.position.set(cx * (1 - k), 0, cz * (1 - k));
      group.add(core);
      height = n * storey;
    }
    const tier = MAJOR.has(id) ? 't1' : 't2';
    const lab = label(esc(info.short), `m3-label ${tier}`, world(g.label, height + 7));
    group.add(lab);
    scene.add(group);
    const size = Math.hypot(x1 - x0, y1 - y0);
    B[id] = { id, group, m, slabs, core, n, storey, height, size, kind: info.kind, lab: lab.element.firstChild,
      center: world([(x0 + x1) / 2, (y0 + y1) / 2]), route: g.route };
  }

  // Landmarks, gates, office tags, college dots, today's class pins
  const statue = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 3.2, 7, 12), mat('#e3a008'));
  statue.position.copy(world(GEO.wildcat, 3.5));
  statue.castShadow = true;
  scene.add(statue, label('Bruno the Wildcat', 'm3-label t3', world(GEO.wildcat, 14)));
  const pillar = new THREE.BoxGeometry(5, 12, 5);
  extra.push(pillar);
  for (const dx of [-14, 14]) { const p = new THREE.Mesh(pillar, mat('#8c1515')); p.position.copy(world([GEO.gate[0] + dx, GEO.gate[1] - 2], 6)); p.castShadow = true; scene.add(p); }
  scene.add(label('<i class="m3-you" aria-hidden="true"></i>Main Gate', 'm3-label t1 m3-gate', world(GEO.gate, 20)));
  scene.add(label('North entrance', 'm3-label t2', world(GEO.northGate, 8)));
  for (const [k, p] of Object.entries(GEO.tags)) scene.add(label(k.toUpperCase(), 'm3-label t2 m3-tag', world(p, 6)));
  for (const c of D.colleges) {
    const at = COLLEGE_AT[c.id], b = B[c.building];
    if (at && b) scene.add(label(`<i class="m3-dot" style="--c:${c.color}"></i>`, 'm3-label t2 m3-college', world(at, b.height + 2)));
  }
  const today = new Date().getDay();
  for (const c of D.classes.filter(x => x.days.includes(today))) {
    const b = B[c.room.split(' ')[0].toLowerCase()];
    if (b) b.group.add(label(`${esc(c.code)} · ${esc(c.room)}`, 'm3-pin', b.center.clone().setY(b.height + 22)));
  }

  // Render only when something changed: controls, tweens, resize or theme
  const invalidate = () => { if (!raf && !disposed) raf = requestAnimationFrame(frame); };
  function frame() {
    raf = 0;
    if (!stage.clientWidth) return;
    controls.update();
    const t = controls.target;
    t.x = Math.max(-430, Math.min(430, t.x)); // room for the card offset at the campus edges
    t.z = Math.max(-560, Math.min(560, t.z));
    renderer.render(scene, camera);
    labels.render(scene, camera);
    const d = camera.position.distanceTo(t);
    stage.dataset.zoom = d > 720 ? '1' : d > 380 ? '2' : '3';
    needle.style.transform = `rotate(${NORTH_DEG - THREE.MathUtils.radToDeg(controls.getAzimuthalAngle())}deg)`;
  }
  controls.addEventListener('change', invalidate);
  controls.addEventListener('start', () => { hint.style.opacity = '0'; });

  const HOME_T = new THREE.Vector3(0, 0, 40);
  const home = () => new THREE.Vector3().setFromSphericalCoords(1120 * Math.max(1, 1.05 / camera.aspect), 0.95, 0).add(HOME_T); // back off on narrow stages so the campus fits
  function fly(pos, target, dur = 1.2) {
    if (flyAnim) flyAnim.stop();
    if (reduced() || !dur) { camera.position.copy(pos); controls.target.copy(target); invalidate(); return; }
    const p0 = camera.position.clone(), t0 = controls.target.clone(), lift = p0.distanceTo(pos) * 0.1;
    flyAnim = animate(0, 1, { duration: dur, ease: EASE_IO, onUpdate: k => {
      camera.position.lerpVectors(p0, pos, k);
      camera.position.y += Math.sin(Math.PI * k) * lift;
      controls.target.lerpVectors(t0, target, k);
      invalidate();
    } });
  }
  // Ground offset that centres a target in the part of the stage the info card (#mapCard) leaves free
  const card = root.querySelector('#mapCard');
  const clearOfCard = (r, az) => {
    const over = card && !card.hidden && getComputedStyle(card).position === 'absolute'; // on phones the card sits under the stage
    const px = over ? (card.offsetLeft + card.offsetWidth - stage.offsetLeft) / 2 : 0;
    const k = px * 2 * r * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) / (stage.clientHeight || 1);
    return new THREE.Vector3(-Math.cos(az) * k, 0, Math.sin(az) * k);
  };
  function focus(id) {
    const b = B[id], az = controls.getAzimuthalAngle();
    const r = THREE.MathUtils.clamp(b.size * 2.6 + b.height * 3, 320, 1000);
    const target = b.center.clone().setY(b.height * 0.35).add(clearOfCard(r, az));
    fly(new THREE.Vector3().setFromSphericalCoords(r, 0.9, az).add(target), target);
  }
  const tween = (obj, to, o = {}) => (reduced() ? (Object.assign(obj, to), invalidate()) : animate(obj, to, { duration: 0.5, ease: EASE, ...o, onUpdate: invalidate }));
  function applyDim() {
    for (const b of Object.values(B)) {
      const dim = (filterKinds && !filterKinds.includes(b.kind)) || (selected && selected !== b.id);
      for (const mm of Object.values(b.m)) tween(mm, { opacity: dim ? 0.3 : 1 }, { duration: 0.35 });
      b.lab.classList.toggle('is-dim', !!dim);
      b.lab.classList.toggle('is-sel', b.id === selected);
    }
  }
  const hl = { cap: new THREE.MeshLambertMaterial({ color: '#f2b705' }), wall: new THREE.MeshLambertMaterial({ color: '#ffe3a3' }) };
  extra.push(hl.cap, hl.wall);
  function peel(id, fi) {
    const b = B[id];
    if (!b || !b.n) return;
    b.slabs.forEach((s, i) => {
      const up = fi != null && i > fi;
      tween(s.position, { y: i * b.storey + (up ? 26 + (i - fi) * 7 : 0) }, { duration: 0.7 });
      s.material = fi === i ? [hl.cap, hl.wall] : [i === b.n - 1 ? b.m.roof : b.m.floor, b.m.wall];
    });
    tween(b.core.scale, { y: fi != null ? (fi + 1) / b.n : 1 }, { duration: 0.7 });
  }
  const floorIndex = (id, f) => Math.max(0, (byId[id]?.floors || []).findIndex(x => x[0] === String(f)));
  const minutes = id => Math.max(1, Math.round((lengthOf([GEO.gate, ...B[id].route]) * M_PER_UNIT) / WALK_M_PER_MIN));

  function clearRoute() {
    if (!routeObj) return;
    routeObj.anims.forEach(a => a && a.stop && a.stop());
    for (const o of routeObj.objs) { scene.remove(o); o.geometry.dispose(); o.material.dispose(); }
    routeObj = null;
    invalidate();
  }
  function showRoute(id) {
    const b = B[id];
    if (!b) return;
    if (selected !== id) select(id, { fly: false });
    clearRoute();
    const pts = [GEO.gate, ...b.route], path = pathOf(pts, 1.6);
    const geo = new THREE.TubeGeometry(path, pts.length * 40, 2.2, 6, false);
    const line = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: '#e0182d' }));
    const dot = new THREE.Mesh(new THREE.SphereGeometry(4.2, 16, 12), new THREE.MeshBasicMaterial({ color: '#ffffff' }));
    dot.position.copy(path.getPointAt(0));
    scene.add(line, dot);
    routeObj = { objs: [line, dot], anims: [] };
    const total = geo.index.count, step = 36;
    if (reduced()) { dot.position.copy(path.getPointAt(1)); invalidate(); }
    else {
      geo.setDrawRange(0, 0);
      routeObj.anims.push(animate(0, total, { duration: 0.9, ease: EASE, onUpdate: v => { geo.setDrawRange(0, Math.floor(v / step) * step); invalidate(); } }));
      routeObj.anims.push(animate(0, 1, { duration: 2.2, delay: 0.5, ease: EASE_IO, onUpdate: k => { dot.position.copy(path.getPointAt(k)); invalidate(); } }));
    }
    const [x0, y0, x1, y1] = bbox(pts), az = controls.getAzimuthalAngle(), r = Math.max(560, Math.hypot(x1 - x0, y1 - y0) * 1.8);
    const target = world([(x0 + x1) / 2, (y0 + y1) / 2]).add(clearOfCard(r, az));
    fly(new THREE.Vector3().setFromSphericalCoords(r, 0.8, az).add(target), target);
    ch.say(`Route from the Main Gate to ${byId[id].short}, about ${minutes(id)} minute walk`);
  }

  function select(id, { floor, fly: doFly = true } = {}) {
    if (!B[id]) return;
    if (selected && selected !== id) { peel(selected, null); clearRoute(); }
    selected = id;
    applyDim();
    peel(id, floor && floor !== 'G' ? floorIndex(id, floor) : null);
    root.dispatchEvent(new CustomEvent('map:pick', { detail: { id, minutes: minutes(id) } })); // opens the card first, so focus() can frame around it
    if (doFly) focus(id);
  }
  function clearSel(back) {
    if (selected) peel(selected, null);
    selected = null;
    clearRoute();
    applyDim();
    if (back) fly(home(), HOME_T);
  }

  // Pointer: hover lifts a building, a click (not a drag) selects it
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  function hit(e) {
    const r = renderer.domElement.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const h = ray.intersectObjects(pickables, false)[0];
    let o = h && h.object;
    while (o && !o.userData.id) o = o.parent;
    return o ? o.userData.id : null;
  }
  function setHover(id) {
    if (id === hovered) return;
    if (hovered) tween(B[hovered].group.position, { y: 0 }, { duration: 0.25 });
    hovered = id;
    renderer.domElement.classList.toggle('is-hot', !!id);
    if (id) tween(B[id].group.position, { y: 2.5 }, { duration: 0.25 });
  }
  let down = null, moveRaf = 0, lastMove = null;
  const canvas = renderer.domElement;
  canvas.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; });
  canvas.addEventListener('pointerup', e => {
    if (down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 6) { const id = hit(e); if (id) select(id); }
    down = null;
  });
  canvas.addEventListener('pointermove', e => {
    lastMove = e;
    if (!moveRaf) moveRaf = requestAnimationFrame(() => { moveRaf = 0; if (!down) setHover(hit(lastMove)); });
  });
  canvas.addEventListener('pointerleave', () => setHover(null));
  ui.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.b) { select(b.dataset.b); return; }
    const t = controls.target, off = camera.position.clone().sub(t);
    if (b.dataset.m3 === 'reset') { root.querySelector('.map-x')?.click(); clearSel(true); return; }
    const f = b.dataset.m3 === 'in' ? 0.7 : 1.4, len = THREE.MathUtils.clamp(off.length() * f, controls.minDistance, controls.maxDistance);
    fly(t.clone().add(off.setLength(len)), t.clone(), 0.45);
  });

  // Page events
  const on = (type, fn) => { root.addEventListener(type, fn); offs.push(() => root.removeEventListener(type, fn)); };
  on('map:select', e => select(e.detail.id, { floor: e.detail.floor }));
  on('map:floor', e => { if (e.detail.id === selected) peel(selected, floorIndex(selected, e.detail.floor)); });
  on('map:route', e => showRoute(e.detail.id));
  on('map:filter', e => { filterKinds = FILTER[e.detail.kind] || null; applyDim(); });
  on('map:clear', () => clearSel(true));

  const ro = new ResizeObserver(() => {
    const w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h);
    labels.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    invalidate();
  });
  ro.observe(stage);
  const mo = new MutationObserver(() => {
    T = THEME[document.body.dataset.mode === 'dark' ? 'dark' : 'light'];
    for (const [m, key] of mats) if (T[key]) m.color.set(T[key]);
    invalidate();
  });
  mo.observe(document.body, { attributes: true, attributeFilter: ['data-mode'] });

  // Entrance: the camera glides in while buildings rise from the ground, nearest to the Main Gate first
  controls.target.copy(HOME_T);
  const gate = world(GEO.gate);
  if (reduced()) camera.position.copy(home());
  else {
    camera.position.copy(new THREE.Vector3().setFromSphericalCoords(1700, 0.7, -0.35).add(HOME_T));
    fly(home(), HOME_T, 1.6);
    Object.values(B).sort((a, b) => a.center.distanceTo(gate) - b.center.distanceTo(gate)).forEach((b, i) => {
      b.group.scale.y = 0.02;
      animate(b.group.scale, { y: 1 }, { duration: 0.9, delay: 0.15 + Math.min(0.5, i * 0.03), ease: EASE, onUpdate: invalidate });
    });
  }
  invalidate();
  if (root.dataset.sel) setTimeout(() => select(root.dataset.sel, {}), reduced() ? 0 : 900);

  return function dispose() {
    disposed = true;
    cancelAnimationFrame(raf);
    if (flyAnim) flyAnim.stop();
    clearRoute();
    ro.disconnect();
    mo.disconnect();
    for (const off of offs) off();
    controls.dispose();
    scene.traverse(o => { if (o.geometry) o.geometry.dispose(); });
    for (const [m] of mats) m.dispose();
    for (const x of extra) x.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
    canvas.remove();
    labels.domElement.remove();
    ui.remove();
    delete stage.dataset.zoom;
  };
}
