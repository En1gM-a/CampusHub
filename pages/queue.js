// pages/queue.js: Cashier Queue (see CONTRACT.md, spec C10).
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const fmt12 = t => { const [h, m] = t.split(':').map(Number); return `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`; };
const DAY3 = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const svg = (p, w = 18) => `<svg viewBox="0 0 24 24" width="${w}" height="${w}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const INFO = {
  where: '<path d="M6 21V4h12v17M3 21h18M9.5 8h1M13.5 8h1M9.5 12h1M13.5 12h1"/><path d="M10.5 21v-4h3v4"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  win: '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M12 4v16M4 12h16"/>',
  pay: '<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M3 10.5h18M7 15h3"/>'
};
const BTN_STATE = '<span class="btn-state" aria-hidden="true"><span class="spinner"></span><svg class="done" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span>';
const num = t => parseInt(t.split('-')[1], 10);
const pad = n => String(n).padStart(3, '0');
const pre = t => t.split('-')[0];
const state = { mine: 'A-124', busy: false };
let live = null, timer = 0, turn = 0, tick = null;
const mk = (p, n) => `${p}-${p === 'B' ? pad(n) : n}`;
const pplural = n => (n === 1 ? 'person' : 'people');

// People ahead for a ticket = its number minus whatever its lane is serving now (simulated, local state).
function ahead(D, t) {
  const cur = D.cashier.windows.map((w, i) => ({ p: pre(live[i]), n: num(live[i]) })).filter(w => w.p === pre(t)).map(w => w.n);
  if (!cur.length) return null;
  return num(t) - Math.max(...cur);
}
const mins = n => Math.max(0, Math.round(n * 2.4));
const pct = n => (n === null || n <= 0 ? 1 : Math.max(0.08, 1 - n / 6));
const cap = n => (n > 100 ? '100+' : String(n));
const minTxt = n => (mins(n) >= 180 ? 'over 3 hours' : `about ${mins(n)} min`);
const winFor = (D, t) => {
  let i = live.indexOf(t);
  if (i < 0) { const idx = live.map((v, k) => k).filter(k => pre(live[k]) === pre(t)); i = idx.sort((x, y) => num(live[y]) - num(live[x]))[0] ?? 0; }
  return D.cashier.windows[i].name;
};
const callMsg = w => `It’s your turn – go to ${w}`;
const note = (a, w) => (a === null ? 'No window is serving that line right now' : a <= 0 ? callMsg(w) : `${cap(a)} ${pplural(a)} ahead of you · ${minTxt(a)}`);
const noteHtml = (a, w) => (a === null || a <= 0 ? note(a, w) : `<span class="que-cnt">${cap(a)}</span> <span class="que-pl">${pplural(a)}</span> ahead of you · <span class="que-min">${minTxt(a)}</span>`);
const slots = list => list.map(x => `<em>${x}</em>`).join('');
const nextUp = D => {
  const out = [];
  for (const p of [...new Set(live.map(pre))]) {
    const hi = Math.max(...live.filter(v => pre(v) === p).map(num));
    const k = p === 'A' ? 2 : 1;
    for (let i = 1; i <= k; i++) out.push(mk(p, hi + i));
  }
  return out;
};
function openState(D) {
  const n = new Date(), h = D.cashier.hours[n.getDay()], cur = n.getHours() * 60 + n.getMinutes();
  const mm = t => { const [a, b] = t.split(':').map(Number); return a * 60 + b; };
  if (h && cur >= mm(h[0]) && cur < mm(h[1])) return { open: true, text: `Open now · until ${fmt12(h[1])}` };
  for (let i = 0; i < 8; i++) {
    const d = (n.getDay() + i) % 7, hh = D.cashier.hours[d];
    if (hh && (i > 0 || cur < mm(hh[0]))) return { open: false, text: `Closed · Opens ${i === 0 ? 'today' : DAY3[d]} ${fmt12(hh[0])}` };
  }
  return { open: false, text: 'Closed' };
}
const camClock = () => { const n = new Date(); return `${((n.getHours() + 11) % 12) + 1}:${String(n.getMinutes()).padStart(2, '0')} ${n.getHours() < 12 ? 'AM' : 'PM'}`; };

export default {
  id: 'queue',
  title: 'Cashier Queue',
  ctx: ["Cashier's Office", 'Tuition & fees payment queue'],

  render(D) {
    const c = D.cashier, st = openState(D);
    if (!live) live = c.windows.map(w => w.serving);
    const a = ahead(D, state.mine), w0 = winFor(D, state.mine);
    const tvWins = c.windows.map(w => `<div class="que-tvwin"><small>${esc(w.name)}</small><b class="que-tvnum">${esc(w.serving)}</b></div>`).join('');
    const cards = c.windows.map(w => `<div class="que-card"><span class="que-cl">${esc(w.name)} · ${esc(w.lane.replace('Misc. & other fees', 'Other fees'))}</span><b class="que-cnum">${esc(w.serving)}</b><span class="que-cs">Now serving</span></div>`).join('');
    const info = [['where', 'Location', 'FAO · RTL Building, Ground Floor'], ['clock', 'Hours', 'Mon–Fri 8:00 AM – 5:00 PM, Sat 8:00 AM – 12:00 PM'], ['win', 'Windows open', 'Windows 1–3'], ['pay', 'Payments', `Tuition, misc. & other fees · ${c.accepted}`]]
      .map(r => `<div class="que-irow"><span class="que-ico">${svg(INFO[r[0]])}</span><div><small>${r[1]}</small><b>${esc(r[2])}</b></div></div>`).join('');
    const steps = [['Get a number', 'Use the kiosk beside the FAO windows.'], ['Watch from anywhere', 'Follow this page on your phone around campus.'], ['Go when you’re up', 'Head to the window shown when your number is called.']]
      .map((s, i) => `<li class="que-step"><span class="que-n">${i + 1}</span><div><b>${s[0]}</b><p>${s[1]}</p></div></li>`).join('');
    return `<header class="page-head"><div><p class="kicker">Finance &amp; Accounting Office · RTL Building</p><h1 tabindex="-1">Cashier Queue</h1><p class="sub">Live view of the cashier queue for tuition and fee payments.</p></div>
<div class="page-actions"><span class="que-status${st.open ? '' : ' is-closed'}" role="status"><i class="que-sdot" aria-hidden="true"></i>${st.text}</span></div></header>
<div class="split">
<section class="panel glass que-cam" aria-label="Cashier queue live view">
  <div class="cam${st.open ? '' : ' que-off'}">
    <span class="grain" aria-hidden="true"></span><span class="scan" aria-hidden="true"></span><span class="roll" aria-hidden="true"></span>
    <span class="live"><img src="assets/live-dot-white.svg" width="6" height="6" alt="">LIVE</span>
    <span class="cam-time">Cam 2 · ${camClock()}</span>
    <span class="paused" aria-hidden="true">Paused</span>
    <div class="que-tv" role="group" aria-label="Queue TV: now serving"><p class="que-tvh">Now serving</p><div class="que-tvgrid">${tvWins}</div><p class="que-tvnext">Next up <span>${slots(nextUp(D))}</span></p></div>
    <div class="cam-controls">
      <button class="cam-btn" type="button" data-que-pause aria-label="Pause live view" aria-pressed="false"><img class="pause-ico" src="assets/cam-pause.svg" width="16" height="16" alt=""><svg class="play" viewBox="0 0 16 16" aria-hidden="true"><path d="M5 3.5v9l7-4.5z" fill="#fff"/></svg></button>
      <span>Cashier · FAO, RTL Building Ground Floor</span>
      <button class="cam-btn" type="button" data-que-full aria-label="Open the live view full screen"><img src="assets/cam-fullscreen.svg" width="16" height="16" alt=""></button>
    </div>
  </div>
  <div class="que-cards">${cards}</div>
  <p class="que-note">The stream updates on its own, so there's no need to refresh. Have your student ID and assessment form ready when your number is called.</p>
</section>
<aside class="rail">
  <section class="que-ticket${a !== null && a <= 0 ? ' is-called' : a !== null && a <= 3 ? ' is-near' : ''}" aria-label="Your number">
    <p class="que-tk">Your number</p>
    <div class="que-tnum" aria-live="polite"><span class="que-tpre">${pre(state.mine)}-</span><span class="que-tdig">${num(state.mine)}</span></div>
    <p class="que-ahead">${noteHtml(a, w0)}</p>
    <div class="que-bar" aria-hidden="true"><i style="transform:scaleX(${pct(a)})"></i></div>
    <form class="que-track" novalidate><label class="que-lbl" for="que-in">Track another number</label>
      <input id="que-in" type="text" placeholder="Track another, e.g. A-130" autocomplete="off" maxlength="6" aria-invalid="false">
      <button class="btn sm gold" type="submit"><span class="btn-label">Track</span>${BTN_STATE}</button></form>
    <p class="err que-err" id="que-err" role="alert"></p>
  </section>
  <section class="panel glass que-info" aria-labelledby="que-ih"><div class="panel-head"><h2 id="que-ih">Cashier's office</h2></div><div class="que-ilist">${info}</div></section>
  <section class="panel glass que-how" aria-labelledby="que-hh"><div class="panel-head"><h2 id="que-hh">How the queue works</h2></div><ol class="que-steps">${steps}</ol>
    <div class="que-btns"><button class="btn sm" type="button" data-que-dl>Payment deadlines</button><button class="btn sm ghost" type="button" data-que-fao>${svg('<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>', 16)}Find the FAO</button></div>
  </section>
</aside>
</div>`;
  },

  mount(root, ch) {
    const D = ch.D, cam = ch.$('.cam', root), form = ch.$('.que-track', root), input = ch.$('#que-in', root), err = ch.$('#que-err', root);
    const tdig = ch.$('.que-tdig', root), tpre = ch.$('.que-tpre', root), ahd = ch.$('.que-ahead', root), fill = ch.$('.que-bar i', root), tnum = ch.$('.que-tnum', root);
    const ticket = ch.$('.que-ticket', root), btn = ch.$('button[type=submit]', form);
    const cards = ch.$$('.que-card', root), cnums = ch.$$('.que-cnum', root), tvnums = ch.$$('.que-tvnum', root), nextEl = ch.$('.que-tvnext span', root);

    const paintState = a => {
      ticket.classList.toggle('is-called', a !== null && a <= 0);
      ticket.classList.toggle('is-near', a !== null && a > 0 && a <= 3);
    };
    const setErr = msg => {
      err.textContent = msg;
      input.setAttribute('aria-invalid', msg ? 'true' : 'false');
      if (msg) input.setAttribute('aria-describedby', 'que-err'); else input.removeAttribute('aria-describedby');
    };
    input.addEventListener('input', () => { if (err.textContent) setErr(''); });

    // Old value up 8 px and out, new value in from 8 px below (0.3 s total).
    const roll = async (el, text) => {
      if (ch.reduced()) { el.textContent = text; return; }
      await ch.animate(el, { opacity: 0, y: -8 }, { duration: 0.12, ease: ch.EASE_IN }).finished;
      el.textContent = text;
      await ch.animate(el, { opacity: [0, 1], y: [8, 0] }, { duration: 0.18, ease: ch.EASE }).finished;
      ch.clean([el]);
    };
    const fade = async (el, fn) => {
      if (ch.reduced()) { fn(); return; }
      await ch.animate(el, { opacity: 0 }, { duration: 0.15, ease: ch.EASE_IN }).finished;
      fn();
      await ch.animate(el, { opacity: [0, 1] }, { duration: 0.15, ease: ch.EASE }).finished;
      ch.clean([el]);
    };

    const setTicket = async t => {
      const a = ahead(D, t), w = a !== null && a <= 0 ? winFor(D, t) : '';
      const apply = () => { tpre.textContent = pre(t) + '-'; tdig.textContent = num(t); ahd.innerHTML = noteHtml(a, w); fill.style.transform = `scaleX(${pct(a)})`; paintState(a); };
      if (ch.reduced()) apply();
      else {
        await ch.animate([tnum, ahd], { opacity: 0, y: -8 }, { duration: 0.18, ease: ch.EASE_IN }).finished;
        apply();
        ch.animate(fill, { scaleX: [0.08, pct(a)] }, { duration: 0.5, ease: ch.EASE });
        await ch.animate([tnum, ahd], { opacity: [0, 1], y: [8, 0] }, { duration: 0.35, ease: ch.EASE }).finished;
        ch.clean([tnum, ahd]);
      }
      state.mine = t;
      ch.say(`Tracking ${t}. ${note(a, w)}`);
    };

    // One simulated step: a window calls its lane's next number.
    tick = () => {
      if (document.hidden || state.busy || cam.classList.contains('que-off') || !root.isConnected) return;
      const i = turn++ % live.length, p = pre(live[i]);
      const prev = ahead(D, state.mine);
      live[i] = mk(p, Math.max(...live.filter(v => pre(v) === p).map(num)) + 1);
      const a = ahead(D, state.mine), val = live[i], wname = D.cashier.windows[i].name;
      roll(cnums[i], val); roll(tvnums[i], val);
      if (ch.reduced()) { cards[i].classList.add('que-hl'); setTimeout(() => cards[i].classList.remove('que-hl'), 1000); } else ch.flash(cards[i]);
      nextEl.innerHTML = slots(nextUp(D));
      if (!ch.reduced()) ch.animate(nextEl, { x: [22, 0], opacity: [0.3, 1] }, { duration: 0.4, ease: ch.EASE }).finished.then(() => ch.clean([nextEl]));
      ch.say(`${wname} now serving ${val}`);
      if (prev === null || a === null || a === prev || prev <= 0) return;
      const to = pct(a);
      fill.style.transform = `scaleX(${to})`;
      if (!ch.reduced()) ch.animate(fill, { scaleX: [pct(prev), to] }, { duration: 0.5, ease: ch.EASE });
      if (a <= 0) {
        fade(ahd, () => { ahd.innerHTML = noteHtml(a, wname); paintState(a); });
        if (!ch.reduced()) ch.flash(ticket);
        ch.say(`Your number ${state.mine} is called. ${callMsg(wname)}`);
        ch.toast(callMsg(wname));
        return;
      }
      const cnt = ch.$('.que-cnt', ahd), mn = ch.$('.que-min', ahd), pl = ch.$('.que-pl', ahd);
      if (!cnt) ahd.innerHTML = noteHtml(a);
      else {
        pl.textContent = pplural(a);
        roll(cnt, cap(a));
        fade(mn, () => { mn.textContent = minTxt(a); });
      }
      paintState(a);
      if (a <= 3) ch.say(`Almost your turn: ${a} ${pplural(a)} ahead of ${state.mine}`);
    };

    form.addEventListener('submit', async e => {
      e.preventDefault();
      if (state.busy) return;
      const m = /^([ab])\s*-?\s*(\d{1,3})$/i.exec(input.value.trim());
      if (!m) { setErr('Enter a number like A-130'); ch.shake(input); input.focus(); return; }
      setErr('');
      const L = m[1].toUpperCase(), t = `${L}-${L === 'B' ? pad(+m[2]) : +m[2]}`;
      state.busy = true;
      await ch.working(btn, `Tracking ${t}`, 650);
      await setTicket(t);
      ch.toast(`Now tracking ${t}`);
      ch.resetBtn(btn);
      input.value = '';
      state.busy = false;
    });

    root.addEventListener('click', e => {
      if (e.target.closest('[data-que-pause]')) {
        const p = !cam.classList.contains('is-paused'), b = ch.$('[data-que-pause]', root);
        cam.classList.toggle('is-paused', p);
        b.setAttribute('aria-pressed', String(p));
        b.setAttribute('aria-label', p ? 'Resume live view' : 'Pause live view');
        ch.say(p ? 'Live view paused' : 'Live view resumed');
      } else if (e.target.closest('[data-que-full]')) ch.toast('Full-screen view is on the Overview card');
      else if (e.target.closest('[data-que-dl]')) ch.go('schedule');
      else if (e.target.closest('[data-que-fao]')) location.hash = 'map/fao';
    });
  },

  enter(root, ch, base) {
    const t = base + 0.3;
    ch.clean(ch.$$('.que-cnum, .que-tvnum, .que-tvnext span, .que-tnum, .que-ahead', root));
    ch.$('.cam', root).classList.add('is-onscreen');
    clearInterval(timer);
    timer = setInterval(() => tick && tick(), 12000);
    const nums = ch.$$('.que-tvnum', root), head = ch.$$('.que-tvh', root), next = ch.$$('.que-tvnext', root);
    ch.hide([...head, ...nums, ...next], 8);
    ch.stagger(head, { delay: t, duration: 0.5, y: 8 });
    ch.stagger(nums, { delay: t + 0.15, each: 0.06, duration: 0.5, y: 8 });
    ch.stagger(next, { delay: t + 0.4, duration: 0.5, y: 8 });
    const cards = ch.$$('.que-card', root);
    ch.hide(cards, 12);
    ch.stagger(cards, { delay: t + 0.3, each: 0.08, duration: 0.6, y: 12 });
    const fill = ch.$('.que-bar i', root), dig = ch.$('.que-tdig', root), a = ahead(ch.D, state.mine), target = num(state.mine);
    if (ch.reduced()) { dig.textContent = target; return; }
    ch.animate(fill, { scaleX: [0, pct(a)] }, { duration: 0.9, delay: t + 0.3, ease: ch.EASE });
    dig.textContent = '0';
    ch.animate(0, target, { duration: 0.9, delay: t + 0.2, ease: ch.EASE, onUpdate: v => { dig.textContent = Math.round(v); } }).finished.then(() => { dig.textContent = target; });
  },

  leave(root, ch) {
    clearInterval(timer);
    timer = 0;
    ch.$('.cam', root).classList.remove('is-onscreen');
  }
};
