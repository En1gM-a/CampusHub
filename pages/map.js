// pages/map.js: Maps & School Supplies. Everything except the 3D map, which mounts into #mapStage.
// Event API: map:select {id,floor} (out) · map:pick {id,floor?,minutes?} (in) · map:route {id} · map:filter {kind} · map:clear
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ALIAS = {
  rtl: ['Main Building'], sal: ['Junior High'], acad: ['Engineering Building'],
  lrac: ['Library', 'College Library', 'Auditorium'], allied: ['Laboratory Building', 'Chemical Engineering'],
  gym: ['Gymnasium'], canteen: ['Cafeteria', 'Food']
};
const FILTERS = [['all', 'All'], ['classrooms', 'Classrooms'], ['offices', 'Offices'], ['labs', 'Labs'], ['food', 'Food'], ['sports', 'Sports'], ['landmarks', 'Landmarks']];
const ordinal = n => n + (n === 1 ? 'st' : n === 2 ? 'nd' : n === 3 ? 'rd' : 'th');
const floorLabel = f => (f === 'G' ? 'G' : f + 'F');

export default {
  id: 'map',
  title: 'Maps & School Supplies',
  ctx: ['CIT-U Main Campus', 'N. Bacalso Ave., Cebu City'],

  render(D) {
    const day = new Date().getDay();
    const today = D.classes.filter(c => c.days.includes(day)).sort((a, b) => a.start.localeCompare(b.start));
    const done = 3;
    return `<header class="page-head"><div><p class="kicker">Campus map</p><h1 tabindex="-1">Maps &amp; School Supplies</h1><p class="sub">Find any building, office or room, and check what to bring.</p></div></header>
<div class="split">
  <section class="panel glass map-main" aria-label="Campus map">
    <div class="map-search">
      <div class="input"><svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
        <label class="map-sr" for="mapSearch">Search the campus</label>
        <input id="mapSearch" type="text" role="combobox" placeholder="Search a room, office, lab or building (e.g. NGE 404, FAO, Library)" autocomplete="off" aria-autocomplete="list" aria-controls="mapSuggest" aria-expanded="false"></div>
      <ul class="map-suggest glass" id="mapSuggest" role="listbox" aria-label="Suggestions" hidden></ul>
    </div>
    <div class="chips map-chips" role="group" aria-label="Filter the map">${FILTERS.map(([k, l]) => `<button class="chip" data-kind="${k}" aria-pressed="${k === 'all'}">${l}</button>`).join('')}</div>
    <div class="map-wrap">
      <div class="map-stage" id="mapStage" aria-label="Campus map"></div>
      <aside class="map-card glass" id="mapCard" aria-label="Building details" hidden></aside>
    </div>
    <div class="map-today"><span class="map-today-l">Today:</span>${today.map(c => {
      const s = D.subjects[c.code] || {};
      return `<button class="map-tchip" data-b="${c.building}" data-room="${esc(c.room)}" style="--c:${s.color || '#8C1515'}"><i></i>${esc(c.code)} · ${esc(c.room)}</button>`;
    }).join('')}</div>
  </section>
  <aside class="rail">
    <section class="panel glass map-sup" aria-labelledby="mapSupH">
      <div class="panel-head"><h2 id="mapSupH">School supplies</h2><span class="map-count" aria-live="polite"><b id="mapN">${done}</b> of ${D.supplies.length} ready</span></div>
      <div class="map-meter" role="progressbar" aria-valuemin="0" aria-valuemax="${D.supplies.length}" aria-valuenow="${done}" aria-label="Supplies ready"><i style="transform:scaleX(${done / D.supplies.length})"></i></div>
      <ul class="map-sups">${D.supplies.map((s, i) => `<li class="map-sup-row" data-i="${i}">
        <label class="map-sup-main"><input type="checkbox" data-s="${i}"${i < done ? ' checked' : ''}><span class="map-box" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span><span class="map-lab"><span>${esc(s.item)}</span></span></label>
        <div class="map-sup-meta"><span class="tag">${esc(s.for)}</span>${s.building ? `<button class="text-link map-loc" data-b="${s.building}" data-hit="${esc(s.where.split(',')[0])}" data-floor="${/ground/i.test(s.where) ? 'G' : ''}">${esc(s.where)}</button>` : `<span class="map-loc-plain">${esc(s.where)}</span>`}</div></li>`).join('')}</ul>
    </section>
    <section class="panel glass map-read"><h2>Reading room numbers</h2><p>Rooms start with the building, then the floor: <b>GLE 507</b> is on the 5th floor of the Gregorio L. Escario Building. Search a room above to open its floor.</p></section>
  </aside>
</div>`;
  },

  mount(root, ch) {
    const D = ch.D, $ = s => root.querySelector(s);
    const byId = Object.fromEntries(D.buildings.map(b => [b.id, b]));
    const input = $('#mapSearch'), box = $('#mapSuggest'), card = $('#mapCard');
    const minutes = {};            // building id -> walk minutes (filled by map:pick detail.minutes)
    let selected = null, results = [], active = -1, st = {};
    const emit = (name, detail) => root.dispatchEvent(new CustomEvent(name, { detail }));

    /* ---------- search index ---------- */
    const entries = [];
    for (const b of D.buildings) {
      entries.push({ id: b.id, label: `${b.short} · ${b.name}`, sub: b.kind, keys: [b.short, b.name, b.id, ...(ALIAS[b.id] || [])] });
    }
    for (const o of D.offices) entries.push({ id: o.building, hit: o.short, floor: 'G', label: `${o.short} · ${o.name}`, sub: `${byId[o.building].short} Ground`, keys: [o.short, o.name] });
    for (const c of D.colleges) entries.push({ id: c.building, label: `College of ${c.name}`, sub: byId[c.building].short, keys: [c.id, c.name, 'College of ' + c.name] });
    const ROOM = /^([a-z]+)\s*-?\s*(\d)(\d{2})$/i;
    function search(q) {
      q = q.trim().toLowerCase();
      if (!q) return [];
      const out = [], m = ROOM.exec(q);
      if (m && byId[m[1]]) {
        const b = byId[m[1]], f = m[2], code = `${b.short} ${m[2]}${m[3]}`;
        out.push({ id: b.id, floor: f, hit: code, label: code, sub: `${ordinal(+f)} floor · ${b.name}` });
      }
      const scored = [];
      for (const e of entries) {
        let best = 9;
        for (const k of e.keys) {
          const t = k.toLowerCase();
          if (t === q) best = Math.min(best, 0); else if (t.startsWith(q)) best = Math.min(best, 1); else if (t.split(/\s+/).some(w => w.startsWith(q))) best = Math.min(best, 2); else if (q.length > 2 && t.includes(q)) best = Math.min(best, 3);
        }
        if (best < 9) scored.push([best, e]);
      }
      scored.sort((a, b) => a[0] - b[0]);
      return out.concat(scored.map(s => s[1])).slice(0, 6);
    }
    function showSuggest(list, animate = true) {
      results = list; active = -1;
      if (!input.value.trim()) { hideSuggest(); return; }
      box.hidden = false;
      input.setAttribute('aria-expanded', 'true');
      box.innerHTML = list.length
        ? list.map((r, i) => `<li role="option" id="mapOpt${i}" data-i="${i}" aria-selected="false"><b>${esc(r.label)}</b><span>${esc(r.sub)}</span></li>`).join('')
        : `<li class="map-none" role="presentation">No match for “${esc(input.value.trim())}”. Try a building code, office or room.</li>`;
      const items = Array.from(box.children);
      if (animate && !ch.reduced()) { ch.hide(items, 6); ch.rise(items, { each: 0.03, duration: 0.3, y: 6 }); }
    }
    function hideSuggest() { box.hidden = true; input.setAttribute('aria-expanded', 'false'); input.removeAttribute('aria-activedescendant'); }
    function markActive() {
      Array.from(box.querySelectorAll('[role=option]')).forEach((li, i) => li.setAttribute('aria-selected', String(i === active)));
      if (active >= 0) input.setAttribute('aria-activedescendant', 'mapOpt' + active); else input.removeAttribute('aria-activedescendant');
    }
    function pick(r) { if (!r) return; input.value = r.label; hideSuggest(); select(r.id, { floor: r.floor, hit: r.hit }); }
    input.addEventListener('input', () => showSuggest(search(input.value)));
    input.addEventListener('focus', () => { if (input.value.trim()) showSuggest(search(input.value), false); });
    input.addEventListener('keydown', e => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        if (box.hidden) return;
        e.preventDefault();
        if (!results.length) return;
        active = (active + (e.key === 'ArrowDown' ? 1 : results.length - 1)) % results.length;
        markActive();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (box.hidden && input.value.trim()) showSuggest(search(input.value), false);
        pick(results[active >= 0 ? active : 0]);
        if (!results.length) ch.say('No match found');
      } else if (e.key === 'Escape') hideSuggest();
    });
    box.addEventListener('mousedown', e => { const li = e.target.closest('[data-i]'); if (li) { e.preventDefault(); pick(results[+li.dataset.i]); } });
    input.addEventListener('blur', () => setTimeout(hideSuggest, 120));

    /* ---------- info card ---------- */
    const myClasses = id => D.classes.filter(c => c.building === id);
    const DAYN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const t12 = t => { const [h, m] = t.split(':').map(Number); return `${h % 12 || 12}:${String(m).padStart(2, '0')}${h < 12 ? ' AM' : ' PM'}`; };
    function floorIndex(b, f) { const i = b.floors.findIndex(x => x[0] === String(f)); return i < 0 ? 0 : i; }
    function roomHit(r, hit) {
      if (!hit) return false;
      const q = hit.toLowerCase(), n = r[0].toLowerCase();
      if (n.includes(q) || (q.length > 3 && q.includes(n))) return true;
      const m = /^([a-z-]+)\s*(\d{3})$/i.exec(hit);               // GLE 507 inside "GLE 501–510"
      const rg = m && /^([A-Za-z-]+)\s*(\d{3})\s*[–-]\s*(\d{3})/.exec(r[0]);
      return !!(m && rg && rg[1].toLowerCase() === m[1].toLowerCase() && +m[2] >= +rg[2] && +m[2] <= +rg[3]);
    }
    function walkText(id) { return minutes[id] != null ? minutes[id] : '–'; }
    function roomsHtml(b, i, hit) {
      return b.floors[i][1].map(r => `<li${roomHit(r, hit) ? ' class="hit"' : ''}><b>${esc(r[0])}</b><span>${esc(r[1])}</span></li>`).join('');
    }
    function renderCard(id, o) {
      const b = byId[id], fi = floorIndex(b, o.floor);
      const cols = D.colleges.filter(c => c.building === id), offs = D.offices.filter(x => x.building === id), mine = myClasses(id);
      st = { id, fi, hit: o.hit };
      card.innerHTML = `<button class="map-x" aria-label="Close building details"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
<p class="map-kind">${esc(b.kind)}</p><h3>${esc(b.short)} · ${esc(b.name)}</h3><p class="map-desc">${esc(b.desc)}</p>
<div class="map-meta"><span class="chip-stat"><span data-walk>${walkText(id)}</span>&nbsp;min walk from Main Gate</span><span class="chip-stat">${b.floors.length} ${b.floors.length > 1 ? 'floors' : 'floor'}</span></div>
${cols.length ? `<div class="map-dots">${cols.map(c => `<span style="--c:${c.color}"><i></i>College of ${esc(c.name)}</span>`).join('')}</div>` : ''}
${offs.length ? `<div class="map-dots">${offs.map(x => `<span style="--c:#8C1515"><i></i><b>${x.short}</b>&nbsp;${esc(x.name)}</span>`).join('')}</div>` : ''}
${mine.length ? `<div class="map-mine">${mine.map(c => { const s = D.subjects[c.code] || {}; const [p, n] = c.code.split(' '); return `<div class="map-mine-row" style="--c:${s.color || '#8C1515'}"><span class="map-mine-d"><small>${p}</small><b>${n || ''}</b></span><div><h4>${esc(c.room)} · your class</h4><p>${c.days.map(d => DAYN[d]).join('/')} · ${t12(c.start)} – ${t12(c.end)}</p></div></div>`; }).join('')}</div>` : ''}
<div class="seg map-floors" role="tablist" aria-label="Floors">${b.floors.map((f, i) => `<button role="tab" data-value="${i}" aria-selected="${i === fi}">${floorLabel(f[0])}</button>`).join('')}</div>
<ul class="map-rooms">${roomsHtml(b, fi, o.hit)}</ul>
<div class="map-btns"><button class="btn sm" data-act="route">Directions</button><button class="btn sm ghost" data-act="share">Share link</button></div>`;
      ch.seg($('.map-floors'), async v => {
        const list = $('.map-rooms'), i = +v; st.fi = i;
        emit('map:floor', { id, floor: b.floors[i][0] });
        if (!ch.reduced()) await ch.animate(list, { opacity: 0 }, { duration: 0.1, ease: ch.EASE_IN }).finished;
        list.innerHTML = roomsHtml(b, i, st.hit);
        if (!ch.reduced()) { ch.animate(list, { opacity: [0, 1] }, { duration: 0.1, ease: ch.EASE }); const h = list.querySelector('.hit'); if (h) ch.flash(h); }
        ch.say(`${b.short} ${floorLabel(b.floors[i][0])} rooms`);
      });
      const h = card.querySelector('.hit'); if (h && !ch.reduced()) setTimeout(() => ch.flash(h), 450);
    }
    function open(id, o = {}) {
      const b = byId[id]; if (!b) return false;
      const wasOpen = !card.hidden;
      selected = id;
      root.dataset.sel = id;
      card.hidden = false;
      renderCard(id, o);
      if (!ch.reduced()) {
        if (wasOpen) ch.animate(card, { opacity: [0.4, 1] }, { duration: 0.25, ease: ch.EASE });
        else ch.animate(card, { opacity: [0, 1], scale: [0.96, 1] }, { duration: 0.45, ease: ch.EASE });
      }
      ch.say(`${b.short}, ${b.name}`);
      return true;
    }
    function select(id, o = {}) {
      if (!open(id, o)) return;
      const b = byId[id], fl = o.floor != null ? String(o.floor) : b.floors[floorIndex(b, o.floor)][0];
      emit('map:select', { id, floor: fl });
    }
    function close(silent) {
      if (card.hidden) return;
      const done = () => { card.hidden = true; card.innerHTML = ''; };
      selected = null;
      delete root.dataset.sel;
      if (ch.reduced() || silent) done(); else ch.animate(card, { opacity: [1, 0], scale: [1, 0.97] }, { duration: 0.2, ease: ch.EASE_IN }).finished.then(() => { if (!selected) done(); });
      emit('map:clear', {});
    }
    card.addEventListener('click', e => {
      if (e.target.closest('.map-x')) { close(); return; }
      const a = e.target.closest('[data-act]'); if (!a || !selected) return;
      const b = byId[selected];
      if (a.dataset.act === 'route') { emit('map:route', { id: selected }); ch.toast(`Route from Main Gate to ${b.short}`); }
      else {
        const url = location.href.split('#')[0] + '#map/' + selected;
        (navigator.clipboard ? navigator.clipboard.writeText(url) : Promise.reject()).then(() => ch.toast('Link copied: ' + b.short), () => ch.toast(url));
      }
    });
    root.addEventListener('keydown', e => { if (e.key === 'Escape' && !card.hidden && box.hidden) close(); });

    /* ---------- chips, Today, supplies links ---------- */
    root.addEventListener('click', e => {
      const f = e.target.closest('.map-chips [data-kind]');
      if (f) {
        root.querySelectorAll('.map-chips .chip').forEach(c => c.setAttribute('aria-pressed', String(c === f)));
        emit('map:filter', { kind: f.dataset.kind });
        ch.say(`Showing ${f.textContent}`);
        return;
      }
      const t = e.target.closest('.map-tchip');
      if (t) {
        const m = /(\d)\d{2}$/.exec(t.dataset.room);
        select(t.dataset.b, { floor: m ? m[1] : 'G', hit: t.dataset.room });
        return;
      }
      const l = e.target.closest('.map-loc');
      if (l) { select(l.dataset.b, { floor: l.dataset.floor || undefined, hit: l.dataset.hit }); $('.map-wrap').scrollIntoView({ behavior: ch.reduced() ? 'auto' : 'smooth', block: 'nearest' }); }
    });

    /* ---------- events from the 3D map ---------- */
    root.addEventListener('map:pick', e => {
      const d = e.detail || {};
      if (!byId[d.id]) return;
      if (d.minutes != null) { minutes[d.id] = d.minutes; const w = card.querySelector('[data-walk]'); if (w && selected === d.id) w.textContent = d.minutes; }
      if (selected !== d.id || card.hidden) open(d.id, { floor: d.floor });
    });

    /* ---------- supplies ---------- */
    const total = D.supplies.length, nEl = $('#mapN'), meter = $('.map-meter'), fill = $('.map-meter i');
    let shown = 3;
    root.addEventListener('change', e => {
      const cb = e.target.closest('input[data-s]'); if (!cb) return;
      const n = root.querySelectorAll('input[data-s]:checked').length;
      cb.closest('.map-sup-row').classList.toggle('is-done', cb.checked);
      meter.setAttribute('aria-valuenow', n);
      if (ch.reduced()) { fill.style.transform = `scaleX(${n / total})`; nEl.textContent = n; }
      else {
        ch.animate(fill, { transform: `scaleX(${n / total})` }, { duration: 0.6, ease: ch.EASE });
        const from = shown; ch.animate(from, n, { duration: 0.4, ease: ch.EASE, onUpdate: v => { nEl.textContent = Math.round(v); } });
        ch.animate(nEl, { y: [cb.checked ? 6 : -6, 0], opacity: [0.3, 1] }, { duration: 0.4, ease: ch.EASE });
      }
      shown = n;
      ch.say(`${n} of ${total} ready`);
    });
    for (let i = 0; i < 3; i++) root.querySelector(`.map-sup-row[data-i="${i}"]`).classList.add('is-done');
    this._api = { select, close };
  },

  enter(root, ch, base) {
    const gen = (this._gen = (this._gen || 0) + 1);
    clearTimeout(this._deepTimer);
    // the 3D map (map3d.js) is loaded on first visit and disposed when the page closes
    const load3d = () => import('../map3d.js').then(m => {
      if (this._gen !== gen || root.hidden) return null;
      return m.mountMap(root.querySelector('#mapStage'), root, ch);
    }).catch(err => {
      if (this._gen !== gen || root.hidden) return null;
      console.error('CampusHub: 3D map failed', err);
      const st = root.querySelector('#mapStage');
      st.innerHTML = '<div class="map-fail" role="status"><b>The 3D map couldn’t start</b><span>This browser has WebGL turned off or unavailable. Search still finds every building, office and room.</span><button class="btn sm ghost" type="button">Try again</button></div>';
      st.querySelector('button').addEventListener('click', () => { st.replaceChildren(); this._m3 = load3d(); });
      return null;
    });
    if (!this._m3) this._m3 = load3d();
    const $$ = s => Array.from(root.querySelectorAll(s));
    const D = ch.D, n = root.querySelectorAll('input[data-s]:checked').length;
    const fill = root.querySelector('.map-meter i'), nEl = root.querySelector('#mapN');
    const groups = [$$('.map-chips .chip'), $$('.map-today > *'), $$('.map-sup-row')];
    const stage = root.querySelector('#mapStage');
    ch.clean([stage]);
    if (!ch.reduced()) {
      groups.forEach(g => ch.hide(g, 8));
      ch.hide([stage], 0);
      fill.style.transform = 'scaleX(0)';
      ch.stagger(groups[0], { delay: base + 0.25, each: 0.05, duration: 0.5, y: 8 });
      ch.animate(stage, { opacity: [0, 1], scale: [1.02, 1] }, { duration: 0.7, delay: base + 0.3, ease: ch.EASE }).finished.catch(() => {}).then(() => requestAnimationFrame(() => ch.clean([stage])));
      ch.stagger(groups[1], { delay: base + 0.55, each: 0.06, duration: 0.5, y: 8 });
      ch.stagger(groups[2], { delay: base + 0.4, each: 0.05, duration: 0.5, y: 8 });
      ch.animate(fill, { transform: ['scaleX(0)', `scaleX(${n / D.supplies.length})`] }, { duration: 1, delay: base + 0.6, ease: ch.EASE });
      ch.countUp(nEl, n, { delay: base + 0.6, duration: 0.8 });
    }
    // deep links: #map/nge · #map/fao · #map/canteen · #map?q=GLE%20507
    const h = location.hash.slice(1), qi = h.indexOf('?');
    const arg = decodeURIComponent((h.split(/[/?]/)[1] || '')).trim();
    let q = '';
    if (qi > -1) { const m = /(?:^|&)q=([^&]*)/.exec(h.slice(qi + 1)); if (m) q = decodeURIComponent(m[1].replace(/\+/g, ' ')); }
    if (!q && arg && !arg.startsWith('q=')) q = arg;
    if (q) {
      const input = root.querySelector('#mapSearch'), id = q.toLowerCase();
      const b = D.buildings.find(x => x.id === id), o = D.offices.find(x => x.id === id);
      this._deepTimer = setTimeout(() => {
        if (this._gen !== gen || root.hidden) return;
        if (b) { root.querySelector('#mapSearch').value = ''; this._api.select(b.id, {}); }
        else if (o) this._api.select(o.building, { floor: 'G', hit: o.short });
        else {
          input.value = q; input.dispatchEvent(new Event('input'));
          const first = root.querySelector('#mapSuggest [role=option]');
          if (first) first.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true }));
          else root.querySelector('#mapSuggest').hidden = false;
        }
      }, ch.reduced() ? 0 : (base + 0.7) * 1000);
    }
  },

  leave(root, ch) {
    this._gen = (this._gen || 0) + 1;
    clearTimeout(this._deepTimer);
    const box = root.querySelector('#mapSuggest'); if (box) box.hidden = true;
    this._api?.close(true);
    if (this._m3) { this._m3.then(dispose => dispose && dispose()); this._m3 = null; }
  }
};
