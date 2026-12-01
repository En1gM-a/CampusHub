// pages/admin.js: Admin Dashboard (see CONTRACT.md, spec C11).
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const BTN_STATE = '<span class="btn-state" aria-hidden="true"><span class="spinner"></span><svg class="done" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span>';
const ARROW = '<span class="chip-arrow"><img class="ico-mono" src="assets/kpi-arrow.svg" width="14" height="14" alt=""></span>';
const TICK = '<svg class="adm-tick" viewBox="0 0 64 64" width="56" height="56" aria-hidden="true"><circle cx="32" cy="32" r="30"/><path d="M19 33l9 9 17-19"/></svg>';
const SETTINGS = [
  ['queue', 'Show queue on student dashboards', 'Cashier camera card on Overview', true],
  ['email', 'Email me new event requests', 'maria.santos@campushub.university.edu', true],
  ['soldout', 'Mark items sold out automatically', 'When the canteen POS hits zero', false]
];
const isPending = e => !e.status || e.status === 'pending';
const pending = D => D.pendingEvents.filter(isPending);
const today = D => D.menu.filter(m => m.days.includes(new Date().getDay()));
const row = (e, i) => `<li class="adm-row" data-i="${i}"><div class="adm-main"><div class="adm-info"><b>${esc(e.title)}</b><small>${esc(e.org)} · ${esc(e.date)} · ${esc(e.venue)}</small></div>
<div class="adm-acts"><span class="adm-result" aria-hidden="true"></span><button class="btn sm" type="button" data-act="approve" aria-label="Approve ${esc(e.title)}"><span class="btn-label">Approve</span>${BTN_STATE}</button><button class="btn sm ghost" type="button" data-act="reject" aria-label="Reject ${esc(e.title)}"><span class="btn-label">Reject</span>${BTN_STATE}</button></div></div>
<div class="adm-reason" hidden><div class="adm-rin"><label for="adm-r${i}">Reason for rejecting (required)</label><div class="adm-rf"><input id="adm-r${i}" type="text" maxlength="120" placeholder="e.g. Venue is already booked" autocomplete="off"><button class="btn sm" type="button" data-act="confirm"><span class="btn-label">Confirm</span>${BTN_STATE}</button><button class="btn sm ghost" type="button" data-act="cancel">Cancel</button></div><p class="err" role="alert"></p></div></div></li>`;
const emptyHtml = `<div class="adm-empty">${TICK}<strong>All caught up</strong><span>No events waiting for review.</span></div>`;

function setPill(n) {
  const p = document.getElementById('adminPill');
  if (!p) return;
  p.textContent = n; p.setAttribute('aria-label', n + ' pending'); p.hidden = n === 0;
}

export default {
  id: 'admin',
  title: 'Admin Dashboard',
  ctx: ['Admin Portal', 'Cafeteria & Events Office'],

  render(D) {
    const pend = D.pendingEvents.map((e, i) => [e, i]).filter(([e]) => isPending(e));
    const menu = today(D);
    const items = menu.slice(0, 5).map(m => `<li class="adm-dish${m.soldOut ? ' is-out' : ''}"><span>${esc(m.name)}</span><b>${m.soldOut ? 'Sold out' : '₱' + m.price}</b></li>`).join('');
    const sw = SETTINGS.map(([k, t, d, on]) => `<div class="adm-set"><span class="adm-txt"><b id="adm-l-${k}">${t}</b><small>${d}</small></span><button type="button" class="switch" role="switch" aria-checked="${on}" aria-labelledby="adm-l-${k}" data-key="${k}"></button></div>`).join('');
    const kpi = (go, glow, tile, icon, val, label, sub, cls = '') => `<button class="kpi" type="button" data-go="${go}"><img class="glow" src="assets/${glow}.svg" width="220" height="220" alt=""><span class="kpi-top"><span class="tile sm ${tile}"><img src="assets/${icon}.svg" width="20" height="20" alt=""></span>${ARROW}</span><span class="kpi-value"><b${cls}>${val}</b></span><span class="kpi-label"><strong>${label}</strong><small>${sub}</small></span></button>`;
    return `<header class="page-head"><div><p class="kicker">Staff · Cafeteria &amp; Events Office</p><h1 tabindex="-1">Admin Dashboard</h1><p class="sub">Manage the cafeteria menu, campus events and the cashier display.</p></div>
<div class="page-actions"><button class="btn" type="button" data-act="create"><span class="btn-label"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>Create event</span></button></div></header>
<section class="kpis adm-kpis" aria-label="At a glance">
${kpi('admin-menu', 'glow-schedule', 't-maroon', 'kpi-calendar', pend.length, 'Pending event approvals', 'Awaiting your review', ' class="adm-pcount" data-count="' + pend.length + '"')}
${kpi('admin-menu', 'glow-cafeteria', 't-orange', 'kpi-utensils', menu.length, 'Menu items today', 'Published for Monday', ' data-count="' + menu.length + '"')}
${kpi('queue', 'glow-announcements', 't-gold', 'kpi-megaphone', 'A-118', 'Cashier now serving', 'Tuition payment queue · live', ' class="adm-roll"')}
</section>
<div class="split">
<section class="panel glass adm-appr" aria-labelledby="adm-h1"><div class="panel-head"><h2 id="adm-h1">Pending event approvals</h2><a class="text-link" href="#admin-menu" data-act="menuev">Menu &amp; Events →</a></div>
<ul class="adm-list" aria-live="polite">${pend.map(([e, i]) => row(e, i)).join('')}</ul>${pend.length ? '' : emptyHtml}</section>
<aside class="rail">
<section class="panel glass" aria-labelledby="adm-h2"><div class="panel-head"><h2 id="adm-h2">Today’s cafeteria menu</h2><a class="text-link" href="#menu" data-act="student">Student view →</a></div>
<ul class="adm-dishes">${items}</ul><button class="btn block" type="button" data-act="editmenu">Edit menu</button></section>
<section class="panel glass" aria-labelledby="adm-h3"><div class="panel-head"><h2 id="adm-h3">Portal settings</h2></div>${sw}</section>
</aside></div>`;
  },

  mount(root, ch) {
    const D = ch.D;
    const pcount = ch.$('.adm-pcount', root);
    let busy = false;
    const sync = () => {
      const n = pending(D).length;
      pcount.textContent = n; pcount.dataset.count = n;
      setPill(n);
      return n;
    };
    const rollTo = async n => {
      if (ch.reduced()) { pcount.textContent = n; return; }
      await ch.animate(pcount, { opacity: 0, y: 14 }, { duration: 0.15, ease: ch.EASE_IN }).finished;
      pcount.textContent = n;
      await ch.animate(pcount, { opacity: [0, 1], y: [-14, 0] }, { duration: 0.3, ease: ch.EASE }).finished;
      ch.clean([pcount]);
    };
    const showEmpty = async list => {
      const box = list.parentElement;
      box.insertAdjacentHTML('beforeend', emptyHtml);
      const em = ch.$('.adm-empty', box), tick = ch.$('.adm-tick', em);
      if (ch.reduced()) return;
      ch.animate(em, { opacity: [0, 1], y: [10, 0] }, { duration: 0.4, ease: ch.EASE });
      ch.animate(tick, { scale: [0.5, 1.12, 1] }, { duration: 0.55, ease: ch.EASE });
    };
    const collapse = async li => {
      if (ch.reduced()) { li.remove(); return; }
      const h = li.offsetHeight;
      li.style.height = h + 'px'; li.style.overflow = 'hidden';
      ch.animate(li, { opacity: [1, 0] }, { duration: 0.3, ease: ch.EASE_IN });
      await ch.animate(li, { height: [h + 'px', '0px'], marginBottom: [getComputedStyle(li).marginBottom, '0px'] }, { duration: 0.35, ease: ch.EASE_IO }).finished;
      li.remove();
    };
    const setReason = async (li, open) => {
      const box = ch.$('.adm-reason', li), input = ch.$('input', box);
      if (open) {
        box.hidden = false;
        if (!ch.reduced()) {
          const h = box.scrollHeight;
          ch.animate(box, { height: ['0px', h + 'px'], opacity: [0, 1] }, { duration: 0.3, ease: ch.EASE }).finished.then(() => ch.clean([box]));
        }
        input.focus();
      } else {
        if (!ch.reduced()) await ch.animate(box, { height: [box.offsetHeight + 'px', '0px'], opacity: [1, 0] }, { duration: 0.3, ease: ch.EASE_IN }).finished;
        box.hidden = true; ch.clean([box]);
        ch.$('.err', box).textContent = ''; input.value = '';
      }
    };
    const resolve = async (li, btn, kind, reason) => {
      busy = true;
      const e = D.pendingEvents[+li.dataset.i];
      await ch.working(btn, kind === 'approved' ? 'Approving' : 'Rejecting', 650);
      e.status = kind; if (reason) e.reason = reason;
      const res = ch.$('.adm-result', li);
      res.textContent = kind === 'approved' ? 'Approved' : 'Rejected';
      res.className = 'adm-result is-' + kind;
      ch.$$('[data-act]', li).forEach(b => { b.disabled = true; if (b !== btn) b.style.visibility = 'hidden'; });
      ch.$('.adm-reason', li).hidden = true;
      if (!ch.reduced()) await ch.animate(res, { opacity: [0, 1], x: [16, 0] }, { duration: 0.35, ease: ch.EASE }).finished;
      ch.say(`${e.title} ${kind}`);
      ch.toast(`${e.title} ${kind}`);
      await ch.wait(ch.reduced() ? 0 : 550);
      const n = sync();
      const list = li.parentElement;
      rollTo(n);
      await collapse(li);
      if (n === 0) await showEmpty(list);
      busy = false;
    };

    root.addEventListener('click', ev => {
      const b = ev.target.closest('[data-act]');
      if (!b) return;
      const act = b.dataset.act, li = b.closest('.adm-row');
      if (act === 'create') location.hash = 'admin-menu/create';
      else if (act === 'menuev' || act === 'editmenu') { ev.preventDefault(); ch.go('admin-menu'); }
      else if (act === 'student') { ev.preventDefault(); ch.go('menu'); }
      else if (busy) return;
      else if (act === 'approve') resolve(li, b, 'approved');
      else if (act === 'reject') { if (ch.$('.adm-reason', li).hidden) setReason(li, true); else setReason(li, false); }
      else if (act === 'cancel') setReason(li, false);
      else if (act === 'confirm') {
        const input = ch.$('input', li), v = input.value.trim();
        if (!v) { ch.$('.err', li).textContent = 'Add a reason so the organizer knows why.'; ch.shake(input); input.focus(); return; }
        resolve(li, b, 'rejected', v);
      }
    });
    root.addEventListener('keydown', ev => {
      if (ev.key === 'Enter' && ev.target.matches('.adm-rf input')) { ev.preventDefault(); ch.$('[data-act=confirm]', ev.target.closest('.adm-row')).click(); }
      if (ev.key === 'Escape' && ev.target.matches('.adm-rf input')) setReason(ev.target.closest('.adm-row'), false);
    });
    root.addEventListener('click', ev => {
      const s = ev.target.closest('.switch');
      if (!s) return;
      const on = ch.toggle(s), t = ch.$('b', s.parentElement).textContent;
      ch.toast(`${t}: ${on ? 'on' : 'off'}`);
      ch.say(`${t} ${on ? 'on' : 'off'}`);
    });
  },

  enter(root, ch, base) {
    const D = ch.D, list = ch.$('.adm-list', root), pcount = ch.$('.adm-pcount', root);
    // Re-render the list so changes made on the other page show up.
    const pend = D.pendingEvents.map((e, i) => [e, i]).filter(([e]) => isPending(e));
    const box = list.parentElement;
    ch.$$('.adm-empty', box).forEach(n => n.remove());
    list.innerHTML = pend.map(([e, i]) => row(e, i)).join('');
    if (!pend.length) box.insertAdjacentHTML('beforeend', emptyHtml);
    const n = pend.length;
    pcount.textContent = n; pcount.dataset.count = n;
    setPill(n);

    const kpis = ch.$$('.kpi', root);
    ch.hide(kpis, 12);
    ch.stagger(kpis, { delay: base + 0.3, each: 0.07, duration: 0.6, y: 12 });
    const counts = ch.$$('b[data-count]', root);
    counts.forEach((b, i) => ch.countUp(b, +b.dataset.count, { delay: base + 0.4 + i * 0.07, duration: 0.9 }));
    const roll = ch.$('.adm-roll', root);
    const code = roll.dataset.code || (roll.dataset.code = roll.textContent.trim());
    if (ch.reduced()) {
      roll.textContent = code;
    } else {
      roll.textContent = '';
      const chars = [...code].map(c => `<span class="adm-ch" style="display:inline-block">${c}</span>`).join('');
      roll.innerHTML = chars;
      const cs = ch.$$('.adm-ch', roll);
      cs.forEach(c => { c.style.opacity = 0; });
      ch.animate(cs, { opacity: [0, 1], y: [18, 0] }, { duration: 0.6, delay: (i) => base + 0.5 + i * 0.05, ease: ch.EASE }).finished.catch(() => {}).then(() => { roll.textContent = code; });
    }
    const rows = ch.$$('.adm-row', root);
    ch.hide(rows, 8);
    ch.stagger(rows, { delay: base + 0.6, each: 0.08, duration: 0.5, y: 8 });
    const dishes = ch.$$('.adm-dish', root);
    ch.hide(dishes, 8);
    ch.stagger(dishes, { delay: base + 0.6, each: 0.06, duration: 0.5, y: 8 });
  },

  leave(root, ch) {
    ch.$$('.adm-reason', root).forEach(b => { b.hidden = true; });
  }
};
