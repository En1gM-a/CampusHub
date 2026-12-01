// pages/schedule.js: Schedule & Calendar (Today / Week / Month, deadlines rail, export toast)
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONF = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const DAYF = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const DAYS3 = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const H0 = 7, H1 = 20, HR = 46;

const pad = n => (n < 10 ? '0' : '') + n;
const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const toMin = t => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
const fmt12 = (m, suffix) => { const h = Math.floor(m / 60), mm = m % 60; return `${h % 12 || 12}:${pad(mm)}${suffix ? (h >= 12 ? ' PM' : ' AM') : ''}`; };
const fmtRange = (s, e) => ((s >= 720) === (e >= 720) ? `${fmt12(s)} – ${fmt12(e, true)}` : `${fmt12(s, true)} – ${fmt12(e, true)}`);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const monday = d => { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); const w = x.getDay(); return addDays(x, w === 0 ? 1 : 1 - w); };
const todayDate = () => { const n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate()); };

const S = { view: 'week', cursor: null, sel: null, tok: 0, D: null, seg: null };

const eventsOn = key => S.D.events.filter(e => e.date <= key && key <= (e.end || e.date));
const holidayOn = key => eventsOn(key).find(e => e.type === 'holiday') || null;
const classesOn = date => {
  const key = ymd(date), D = S.D;
  if (holidayOn(key) || key < D.term.start || key > D.term.end) return [];
  return D.classes.filter(c => c.days.includes(date.getDay())).sort((a, b) => toMin(a.start) - toMin(b.start));
};
const stateOf = (key, s, e) => {
  const now = new Date(), tk = ymd(now), m = now.getHours() * 60 + now.getMinutes();
  return key < tk ? 'done' : key > tk ? 'next' : m >= e ? 'done' : m >= s ? 'now' : 'next';
};

// ---------- markup ----------
const evRow = (ev, compact) => {
  const dt = parse(ev.date);
  const when = ev.end ? `${MON[dt.getMonth()]} ${dt.getDate()} – ${parse(ev.end).getDate()}` : (ev.time || 'All day');
  const t = S.D.eventTypes[ev.type];
  return `<div class="sch-ev-row sch-t-${ev.type}"><div class="sch-date"><small>${MON[dt.getMonth()]}</small><b>${dt.getDate()}</b></div>
    <div class="sch-ev-info"><h5>${esc(ev.title)}</h5><p><span class="sch-tag">${t.label}</span><span>${esc(when)}${ev.where && !compact ? ' · ' + esc(ev.where) : ''}</span></p></div></div>`;
};

const upcomingHtml = () => {
  const tk = ymd(todayDate());
  return S.D.events.filter(e => (e.end || e.date) >= tk && e.type !== 'holiday').slice(0, 6).map(e => evRow(e, true)).join('');
};

const classRow = (c, date) => {
  const s = toMin(c.start), e = toMin(c.end), sub = S.D.subjects[c.code], key = ymd(date), st = stateOf(key, s, e);
  const now = new Date(), m = now.getHours() * 60 + now.getMinutes();
  const pill = st === 'done' ? '<span class="status s-done">Completed</span>'
    : st === 'now' ? '<span class="status s-now"><img src="assets/pill-dot-green.svg" width="6" height="6" alt="">In progress</span>'
      : '<span class="status s-next">Up next</span>';
  const prog = st === 'now' ? `<div class="progress" role="progressbar" aria-label="Class progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round((m - s) / (e - s) * 100)}"><i style="transform:scaleX(${((m - s) / (e - s)).toFixed(2)})"></i></div>` : '';
  return `<button type="button" class="class sch-row${st === 'now' ? ' now' : ''}" data-b="${c.building}" aria-label="${esc(`${c.code} ${sub.title}, ${c.room}, ${fmtRange(s, e)}. Show on campus map`)}">
    <span class="bar" style="background:${sub.color}"></span>
    <div class="class-info"><strong>${esc(c.code)} · ${esc(sub.title)}</strong><small>${esc(c.room)} · ${esc(sub.prof)}</small>${prog}</div>
    <div class="class-when"><time>${fmtRange(s, e)}</time>${pill}</div></button>`;
};

const todayHtml = () => {
  const date = S.cursor, key = ymd(date), items = classesOn(date), hol = holidayOn(key);
  let html = '<div class="sch-view">';
  if (items.length) html += `<div class="classes">${items.map(c => classRow(c, date)).join('')}</div>`;
  else {
    let nx = null;
    for (let i = 1; i <= 10 && !nx; i++) { const d = addDays(date, i); if (classesOn(d).length) nx = d; }
    html += `<div class="empty"><strong>${hol ? esc(hol.title) : 'No classes on ' + DAYF[date.getDay()]}</strong>` +
      (nx ? `<span>Next class day is ${DAYF[nx.getDay()]}, ${MON[nx.getMonth()]} ${nx.getDate()}.</span><button type="button" class="btn sm ghost" data-jump="${ymd(nx)}">Show ${DAYF[nx.getDay()]}</button>` : '') + '</div>';
  }
  const others = eventsOn(key).filter(e => e.type !== 'holiday' || !hol);
  if (others.length) html += `<h3 class="sch-sub">Also on this day</h3><div class="sch-list">${others.map(e => evRow(e)).join('')}</div>`;
  return html + '</div>';
};

const weekHtml = () => {
  const start = monday(S.cursor), tk = ymd(todayDate());
  const now = new Date(), m = now.getHours() * 60 + now.getMinutes();
  const h = (H1 - H0) * HR;
  let html = `<div class="sch-view"><div class="sch-week" style="--hr:${HR}px"><div class="sch-times"><div class="sch-dh"></div><div class="sch-tb" style="height:${h}px">`;
  for (let hh = H0; hh < H1; hh++) html += `<span style="top:${(hh - H0) * HR}px">${hh % 12 || 12} ${hh < 12 ? 'AM' : 'PM'}</span>`;
  html += '</div></div>';
  for (let i = 0; i < 6; i++) {
    const d = addDays(start, i), key = ymd(d), hol = holidayOn(key), isToday = key === tk;
    html += `<div class="sch-day"><div class="sch-dh${isToday ? ' today' : ''}"><small>${DAYS3[d.getDay()]}</small><b>${d.getDate()}</b>${hol ? '<span class="sch-hol">Holiday</span>' : ''}</div>
      <div class="sch-col" style="height:${h}px">`;
    for (const c of classesOn(d)) {
      const s = toMin(c.start), e = toMin(c.end), sub = S.D.subjects[c.code], st = stateOf(key, s, e);
      html += `<button type="button" class="sch-blk${st === 'done' ? ' done' : st === 'now' ? ' now' : ''}" data-b="${c.building}" style="--c:${sub.color};top:${(s - H0 * 60) / 60 * HR + 1}px;height:${(e - s) / 60 * HR - 3}px"
        title="${esc(`${c.code} ${sub.title}, ${fmtRange(s, e)}, ${c.room}`)}" aria-label="${esc(`${c.code} ${sub.title}, ${DAYF[d.getDay()]} ${fmtRange(s, e)}, ${c.room}. Show on campus map`)}"><b>${esc(c.code)}</b><span>${esc(c.room)}</span>${e - s >= 90 ? `<span class="sch-tm">${fmtRange(s, e)}</span>` : ''}</button>`;
    }
    if (isToday && m >= H0 * 60 && m < H1 * 60) html += `<div class="sch-now" style="top:${(m - H0 * 60) / 60 * HR}px" aria-hidden="true"></div>`;
    html += '</div></div>';
  }
  return html + '</div><p class="sch-hint">Select a class to see its building on the campus map.</p></div>';
};

const monthHtml = () => {
  const first = new Date(S.cursor.getFullYear(), S.cursor.getMonth(), 1), start = addDays(first, -first.getDay()), tk = ymd(todayDate());
  const types = S.D.eventTypes;
  let html = `<div class="sch-view"><div class="sch-month">${DAYS3.map(n => `<div class="sch-mh">${n}</div>`).join('')}`;
  for (let i = 0; i < 42; i++) {
    const d = addDays(start, i), key = ymd(d), evs = eventsOn(key), on = key === S.sel;
    html += `<button type="button" class="sch-cell${d.getMonth() !== first.getMonth() ? ' out' : ''}${key === tk ? ' today' : ''}${on ? ' sel' : ''}" data-date="${key}" aria-pressed="${on}"
      aria-label="${DAYF[d.getDay()]}, ${MONF[d.getMonth()]} ${d.getDate()}${evs.length ? ', ' + evs.length + ' item' + (evs.length > 1 ? 's' : '') : ''}">
      ${on ? '<i class="sch-ring"></i>' : ''}<span class="sch-dn">${d.getDate()}</span>
      ${evs.slice(0, 2).map(ev => `<span class="sch-evp" style="--c:${types[ev.type].color}">${esc(ev.title)}</span>`).join('')}
      ${evs.length > 2 ? `<span class="sch-more">+${evs.length - 2} more</span>` : ''}</button>`;
  }
  html += '</div><div class="sch-legend">' + Object.values(types).map(t => `<span><i style="background:${t.color}"></i>${t.label}</span>`).join('') + '</div></div>';
  return html;
};

const bodyHtml = () => (S.view === 'today' ? todayHtml() : S.view === 'month' ? monthHtml() : weekHtml());

const labelText = () => {
  const c = S.cursor;
  if (S.view === 'today') return `${DAYF[c.getDay()]}, ${MON[c.getMonth()]} ${c.getDate()}`;
  if (S.view === 'month') return `${MONF[c.getMonth()]} ${c.getFullYear()}`;
  const s = monday(c), e = addDays(s, 5);
  return `${MON[s.getMonth()]} ${s.getDate()} – ${e.getMonth() !== s.getMonth() ? MON[e.getMonth()] + ' ' : ''}${e.getDate()}, ${e.getFullYear()}`;
};

const dayListHtml = () => {
  const d = parse(S.sel), evs = eventsOn(S.sel), items = classesOn(d);
  let html = evs.map(e => evRow(e)).join('');
  if (items.length) {
    html += `<button type="button" class="sch-ev-row sch-t-class" data-jump="${S.sel}"><div class="sch-date"><small>Class</small><b>${items.length}</b></div>
      <div class="sch-ev-info"><h5>${items.length} class${items.length > 1 ? 'es' : ''}</h5><p><span>${esc(items.map(c => c.code).join(' · '))}</span></p></div></button>`;
  }
  return html || '<div class="empty"><strong>Nothing scheduled</strong><span>No classes, deadlines or events.</span></div>';
};

const defaultView = () => (matchMedia('(max-width: 560px)').matches ? 'today' : 'week');
const cleanAfter = (el, ch) => requestAnimationFrame(() => ch.clean([el]));

// ---------- motion ----------
function animateWeek(body, ch, base) {
  if (ch.reduced()) return;
  const days = ch.$$('.sch-day', body), line = ch.$('.sch-now', body);
  const blocks = days.map(d => ch.$$('.sch-blk', d));
  ch.hide(days, 0); blocks.flat().forEach(b => { b.style.opacity = '0'; });
  if (line) line.style.opacity = '0';
  days.forEach((d, i) => {
    const delay = base + i * 0.07;
    ch.animate(d, { opacity: [0, 1] }, { duration: 0.45, delay, ease: ch.EASE }).finished.catch(() => {}).then(() => cleanAfter(d, ch));
    blocks[i].forEach((b, j) => ch.animate(b, { opacity: [0, 1], scaleY: [0.9, 1] }, { duration: 0.5, delay: delay + 0.15 + j * 0.05, ease: ch.EASE }).finished.catch(() => {}).then(() => cleanAfter(b, ch)));
  });
  if (line) ch.animate(line, { opacity: [0, 1], scaleX: [0, 1] }, { duration: 0.6, delay: base + 0.6, ease: ch.EASE }).finished.catch(() => {}).then(() => cleanAfter(line, ch));
}

function animateBody(body, ch, base) {
  if (S.view === 'week') animateWeek(body, ch, base);
  else if (S.view === 'today') {
    const rows = ch.$$('.class, .empty, .sch-ev-row', body);
    ch.hide(rows, 8); ch.rise(rows, { delay: base, duration: 0.45, y: 8, each: 0.05 });
  }
}

function paintChrome(root, ch, { label = true } = {}) {
  const k = ch.$('.kicker', root);
  k.textContent = `${{ today: 'Day view', week: 'Week view', month: 'Month view' }[S.view]} · ${S.D.term.name}`;
  const lab = ch.$('.sch-range', root), txt = labelText();
  if (!label || lab.textContent === txt) { lab.textContent = txt; return; }
  if (ch.reduced()) { lab.textContent = txt; return; }
  ch.animate(lab, { opacity: [1, 0] }, { duration: 0.12, ease: ch.EASE_IN }).finished.catch(() => {}).then(() => {
    lab.textContent = txt;
    ch.animate(lab, { opacity: [0, 1], y: [4, 0] }, { duration: 0.3, ease: ch.EASE }).finished.catch(() => {}).then(() => cleanAfter(lab, ch));
  });
}

function fillDay(root, ch, anim) {
  const title = ch.$('.sch-day-title', root), list = ch.$('.sch-day-list', root), d = parse(S.sel);
  title.textContent = `${DAYF[d.getDay()]}, ${MON[d.getMonth()]} ${d.getDate()}`;
  list.innerHTML = dayListHtml();
  if (anim && !ch.reduced()) { const items = Array.from(list.children); ch.hide(items, 8); ch.rise(items, { duration: 0.45, y: 8, each: 0.05 }); }
}

async function paint(root, ch, kind, dir = 1) {
  const tok = ++S.tok, body = ch.$('.sch-body', root), panel = ch.$('.sch-day-panel', root);
  const wasMonth = !panel.hidden;
  paintChrome(root, ch, { label: kind !== 'tab' });
  const html = bodyHtml();
  if (ch.reduced()) {
    body.innerHTML = html; panel.hidden = S.view !== 'month'; if (S.view === 'month') fillDay(root, ch, false);
    ch.animate(body, { opacity: [0, 1] }, { duration: 0.1 }).finished.catch(() => {}).then(() => cleanAfter(body, ch));
    return;
  }
  if (kind === 'tab') await ch.animate(body, { opacity: [1, 0] }, { duration: 0.2, ease: ch.EASE_IN }).finished.catch(() => {});
  if (tok !== S.tok) { cleanAfter(body, ch); return; }
  body.innerHTML = html;
  panel.hidden = S.view !== 'month';
  if (S.view === 'month') { fillDay(root, ch, false); if (!wasMonth) { const items = Array.from(ch.$('.sch-day-list', root).children); ch.hide(items, 8); ch.rise(items, { delay: 0.25, duration: 0.45, y: 8, each: 0.05 }); ch.rise([panel], { duration: 0.45, y: 8 }); } }
  const kf = kind === 'tab' ? { opacity: [0, 1], y: [8, 0] } : { opacity: [0, 1], x: [dir * 16, 0] };
  ch.animate(body, kf, { duration: kind === 'tab' ? 0.45 : 0.35, ease: ch.EASE }).finished.catch(() => {}).then(() => cleanAfter(body, ch));
  if (kind === 'tab') animateBody(body, ch, 0.1);
}

// ---------- module ----------
export default {
  id: 'schedule',
  title: 'Schedule & Calendar',
  ctx: ['1st Semester 2026', 'Undergrad · Computer Engineering'],

  render(D, ch) {
    S.D = D; S.view = defaultView(); S.cursor = todayDate(); S.sel = ymd(S.cursor);
    const units = Object.values(D.subjects).reduce((t, s) => t + s.units, 0);
    const viewLabel = { today: 'Day view', week: 'Week view', month: 'Month view' }[S.view];
    return `<header class="page-head"><div><p class="kicker">${viewLabel} · ${esc(D.term.name)}</p><h1 tabindex="-1">Schedule &amp; Calendar</h1><p class="sub">Your classes, exams and school deadlines in one place.</p></div>
      <div class="page-actions"><span class="chip-stat">${units} registered units</span>
        <button class="btn sm" type="button" data-act="export"><span class="btn-label"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>Export to Calendar</span>${ch.BTN_STATE}</button></div></header>
    <div class="split">
      <section class="panel glass sch-main" aria-label="Timetable">
        <div class="sch-toolbar">
          <div class="seg" role="tablist" aria-label="Calendar view">
            <button type="button" role="tab" id="sch-tab-today" aria-controls="sch-panel" data-value="today" aria-selected="${S.view === 'today'}">Today</button>
            <button type="button" role="tab" id="sch-tab-week" aria-controls="sch-panel" data-value="week" aria-selected="${S.view === 'week'}">Week</button>
            <button type="button" role="tab" id="sch-tab-month" aria-controls="sch-panel" data-value="month" aria-selected="${S.view === 'month'}">Month</button>
          </div>
          <div class="sch-nav">
            <button type="button" class="sch-ib" data-step="-1" aria-label="Previous"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 6-6 6 6 6"/></svg></button>
            <b class="sch-range" aria-live="polite">${labelText()}</b>
            <button type="button" class="sch-ib" data-step="1" aria-label="Next"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg></button>
            <button type="button" class="sch-ib" data-step="0" aria-label="Jump to today" title="Jump to today"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2.5"/></svg></button>
          </div>
        </div>
        <div class="sch-body" id="sch-panel" role="tabpanel" aria-labelledby="sch-tab-${S.view}">${bodyHtml()}</div>
      </section>
      <aside class="rail">
        <section class="panel glass sch-rail-panel sch-day-panel" hidden aria-live="polite"><div class="panel-head"><h2 class="sch-day-title">Selected day</h2></div><div class="sch-list sch-day-list"></div></section>
        <section class="panel glass sch-rail-panel"><div class="panel-head"><h2>Upcoming deadlines &amp; exams</h2></div>
          <div class="sch-list sch-upcoming">${upcomingHtml()}</div>
          <button type="button" class="btn sm ghost block" data-act="full" style="align-self:stretch">View full term calendar</button></section>
      </aside>
    </div>`;
  },

  mount(root, ch) {
    const segEl = ch.$('.seg', root), panelEl = ch.$('.sch-body', root);
    S.seg = ch.seg(segEl, v => {
      panelEl.setAttribute('aria-labelledby', 'sch-tab-' + v);
      if (v === S.view) return;
      S.view = v;
      paint(root, ch, 'tab');
      ch.say(`${{ today: 'Day', week: 'Week', month: 'Month' }[v]} view, ${labelText()}`);
    });
    segEl.addEventListener('keydown', e => {
      if (e.key !== 'Home' && e.key !== 'End') return;
      const tabs = ch.$$('[role="tab"]', segEl), b = tabs[e.key === 'Home' ? 0 : tabs.length - 1];
      e.preventDefault(); b.focus(); S.seg.select(b.dataset.value);
    });
    root.addEventListener('click', async e => {
      const b = e.target.closest('[data-b]');
      if (b) { location.hash = 'map/' + b.dataset.b; return; }
      const j = e.target.closest('[data-jump]');
      if (j) { S.cursor = parse(j.dataset.jump); if (S.view === 'today') paint(root, ch, 'nav', 1); else S.seg.select('today'); return; }
      const cell = e.target.closest('.sch-cell');
      if (cell) {
        S.sel = cell.dataset.date;
        for (const c of ch.$$('.sch-cell', root)) { const on = c === cell; c.classList.toggle('sel', on); c.setAttribute('aria-pressed', String(on)); c.querySelector('.sch-ring')?.remove(); }
        const ring = document.createElement('i'); ring.className = 'sch-ring'; cell.prepend(ring);
        if (!ch.reduced()) ch.animate(ring, { opacity: [0, 1], scale: [0.8, 1] }, { duration: 0.35, ease: ch.EASE });
        fillDay(root, ch, true);
        const d = parse(S.sel); ch.say(`${DAYF[d.getDay()]}, ${MON[d.getMonth()]} ${d.getDate()} selected`);
        return;
      }
      const nav = e.target.closest('[data-step]');
      if (nav) {
        const dir = +nav.dataset.step, c = S.cursor;
        if (dir === 0) { S.cursor = todayDate(); S.sel = ymd(S.cursor); }
        else if (S.view === 'today') S.cursor = addDays(c, dir);
        else if (S.view === 'week') S.cursor = addDays(c, 7 * dir);
        else S.cursor = new Date(c.getFullYear(), c.getMonth() + dir, 1);
        paint(root, ch, 'nav', dir || 1);
        ch.say(labelText());
        return;
      }
      const act = e.target.closest('[data-act]');
      if (!act) return;
      if (act.dataset.act === 'full') S.seg.select('month');
      else if (act.dataset.act === 'export' && !act.disabled) {
        await ch.working(act, 'Preparing your calendar file', 700);
        ch.toast('Calendar file ready. Downloads work on the website version.');
        ch.resetBtn(act);
      }
    });
  },

  enter(root, ch, base) {
    const body = ch.$('.sch-body', root), want = defaultView();
    ch.clean([body]);
    if (S.view !== want || ymd(S.cursor) !== ymd(todayDate())) {
      S.view = want; S.cursor = todayDate(); S.sel = ymd(S.cursor);
      body.innerHTML = bodyHtml();
      ch.$('.sch-day-panel', root).hidden = true;
      paintChrome(root, ch, { label: false });
      S.seg.select(want);
    }
    S.seg && ch.$('.seg', root)._seg.refresh();
    animateBody(body, ch, base + 0.3);
    const items = ch.$$('.sch-upcoming > *, [data-act="full"]', root);
    ch.hide(items, 8); ch.stagger(items, { delay: base + 0.35, each: 0.06, duration: 0.6, y: 8 });
  },

  leave(root, ch) {
    S.tok++;
    const body = ch.$('.sch-body', root), want = defaultView();
    S.view = want; S.cursor = todayDate(); S.sel = ymd(S.cursor);
    body.innerHTML = bodyHtml();
    ch.clean([body]);
    ch.$('.sch-day-panel', root).hidden = true;
    paintChrome(root, ch, { label: false });
    ch.$('.seg', root)._seg.select(want);
    ch.resetBtn(ch.$('[data-act="export"]', root));
  }
};
