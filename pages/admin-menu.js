// pages/admin-menu.js: Admin - Menu & Events (see CONTRACT.md, spec C12).
const DAYS = [['1', 'Mon', 'Monday'], ['2', 'Tue', 'Tuesday'], ['3', 'Wed', 'Wednesday'], ['4', 'Thu', 'Thursday'], ['5', 'Fri', 'Friday'], ['6', 'Sat', 'Saturday']];
const VENUES = ['Gymnasium', 'NGE Building', 'RTL Lobby', 'ACAD Building', 'GLE Building', 'Main Canteen'];
const CHEV = '<svg class="adme-chev" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
const PLUS = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const dayName = n => DAYS.find(d => +d[0] === n)[2];

const state = { day: 1 };
const edits = {}; // per-day in-memory copy of the menu
let uid = 0;
let busy = false;

const dayRows = (D, day) => edits[day] || (edits[day] = D.menu.filter(m => m.days.includes(day)).map(m => ({ id: ++uid, name: m.name, cat: m.cat, price: m.price, on: !m.soldOut })));
const cats = D => [...new Set(D.menu.map(m => m.cat))];

const rowHtml = (r, D) => `<div class="adme-row${r.on ? '' : ' is-off'}" role="row" data-id="${r.id}">
  <div class="adme-name" role="cell">${r.added ? `<input class="adme-in" data-f="name" value="${esc(r.name)}" placeholder="Item name" aria-label="Item name">` : `<span>${esc(r.name)}</span>`}</div>
  <div class="adme-cat" role="cell">${r.added ? `<select class="adme-in" data-f="cat" aria-label="Category">${cats(D).map(c => `<option${c === r.cat ? ' selected' : ''}>${esc(c)}</option>`).join('')}</select>` : esc(r.cat)}</div>
  <div role="cell"><label class="adme-price"><span aria-hidden="true">₱</span><input type="number" min="0" step="1" inputmode="numeric" data-f="price" value="${r.price}" aria-label="Price of ${esc(r.name || 'new item')}"></label></div>
  <div class="adme-sw" role="cell"><button type="button" class="switch" role="switch" aria-checked="${r.on}" aria-label="Available: ${esc(r.name || 'new item')}" data-sw></button></div>
  <div class="adme-act" role="cell"><button type="button" class="btn sm ghost" data-del aria-label="Delete ${esc(r.name || 'new item')}">Delete</button></div>
</div>`;

const isPending = e => !e.status || e.status === 'pending';
const pending = D => D.pendingEvents.map((e, i) => [e, i]).filter(([e]) => isPending(e));
const evHtml = ([e, i]) => `<article class="adme-ev" data-i="${i}">
  <div class="adme-ev-main"><h3>${esc(e.title)}</h3><p>${esc(e.org)} · ${esc(e.date)} · ${esc(e.venue)}</p></div>
  <div class="adme-ev-act"><button type="button" class="btn sm" data-ap>Approve</button><button type="button" class="btn sm ghost" data-rj>Reject</button></div>
  <div class="adme-ev-rej" hidden><div class="input"><input data-reason placeholder="Reason for rejecting" aria-label="Reason for rejecting ${esc(e.title)}"></div>
    <div class="adme-ev-rb"><button type="button" class="btn sm ghost" data-rj-cancel>Cancel</button><button type="button" class="btn sm" data-rj-ok>Confirm reject</button></div></div>
</article>`;
const caughtUp = '<div class="empty adme-caught"><strong>All caught up</strong>No event requests are waiting.</div>';

function syncPill(D) {
  const n = pending(D).length, p = document.getElementById('adminPill');
  if (!p) return;
  p.textContent = n; p.setAttribute('aria-label', n + ' pending'); p.hidden = n === 0;
}

// height-based collapse / grow / slide (rows and approval cards)
const PROPS = ['paddingTop', 'paddingBottom', 'borderTopWidth', 'borderBottomWidth', 'marginBottom'];
async function collapse(el, ch, dur = 0.3) {
  if (ch.reduced()) { el.remove(); return; }
  const cs = getComputedStyle(el), f = { height: [el.offsetHeight + 'px', '0px'], opacity: [1, 0] };
  for (const p of PROPS) f[p] = [cs[p], '0px'];
  el.style.overflow = 'hidden';
  await ch.animate(el, f, { duration: dur, ease: ch.EASE_IN }).finished;
  el.remove();
}
async function grow(el, ch, dur = 0.35) {
  if (ch.reduced()) return;
  const cs = getComputedStyle(el), f = { height: ['0px', el.offsetHeight + 'px'], opacity: [0, 1] };
  for (const p of PROPS) f[p] = ['0px', cs[p]];
  el.style.overflow = 'hidden';
  await ch.animate(el, f, { duration: dur, ease: ch.EASE }).finished;
  el.removeAttribute('style');
}
async function slide(el, open, ch, dur = 0.3) {
  if (open) el.hidden = false;
  if (ch.reduced()) { if (!open) el.hidden = true; return; }
  const h = el.scrollHeight + 'px';
  el.style.overflow = 'hidden';
  await ch.animate(el, { height: open ? ['0px', h] : [h, '0px'], opacity: open ? [0, 1] : [1, 0] }, { duration: dur, ease: open ? ch.EASE : ch.EASE_IN }).finished;
  el.removeAttribute('style');
  if (!open) el.hidden = true;
}

export default {
  id: 'admin-menu',
  title: 'Menu & Events',
  ctx: ['Admin Portal', 'Cafeteria & Events Office'],

  render(D) {
    state.day = 1;
    const types = Object.values(D.eventTypes).map(t => t.label);
    const rows = dayRows(D, 1);
    return `<header class="page-head"><div><p class="kicker">STAFF · CAFETERIA &amp; EVENTS OFFICE</p><h1 tabindex="-1">Menu &amp; Events</h1><p class="sub">Edit the cafeteria menu, review event requests and create your own events.</p></div></header>
<div class="split">
<section class="panel glass adme-editor" aria-labelledby="adme-t">
  <div class="panel-head"><h2 id="adme-t">Cafeteria menu editor</h2><span class="adme-edit" aria-live="polite">Editing: Monday menu</span></div>
  <div class="seg" role="tablist" aria-label="Day of the week">${DAYS.map(d => `<button role="tab" data-value="${d[0]}" aria-selected="${d[0] === '1'}">${d[1]}</button>`).join('')}</div>
  <div class="adme-table" role="table" aria-label="Menu items">
    <div class="adme-head" role="row"><span role="columnheader">Item</span><span role="columnheader">Category</span><span role="columnheader">Price</span><span role="columnheader" class="c">Available</span><span role="columnheader" class="r">Actions</span></div>
    <div class="adme-rows" role="rowgroup">${rows.map(r => rowHtml(r, D)).join('')}</div>
  </div>
  <div class="adme-bar"><button type="button" class="btn sm ghost" data-add>${PLUS}Add menu item</button><button type="button" class="btn sm adme-pub" data-pub><span class="btn-label">Publish menu</span></button></div>
  <p class="adme-hint">Published changes appear right away on the student Menu &amp; Announcements page. Items switched off show as 'Sold out'.</p>
</section>
<aside class="rail">
  <section class="panel glass adme-appr" aria-labelledby="adme-ap">
    <div class="panel-head"><h2 id="adme-ap">Events awaiting approval</h2><span class="adme-pend"><span class="adme-n">0</span> pending</span></div>
    <div class="adme-evs"></div>
  </section>
  <section class="panel glass adme-form" aria-labelledby="adme-cr">
    <div class="panel-head"><h2 id="adme-cr">Create event</h2><span class="tag tag-amber adme-by">Posted by admin</span></div>
    <p class="adme-note">Admin events publish straight to all students, with no approval step.</p>
    <form class="adme-fields" novalidate autocomplete="off">
      <div class="field"><div class="label-row"><label for="adme-title">Event title</label></div><div class="input"><input id="adme-title" name="title" placeholder="e.g. Alumni Homecoming 2026"></div></div>
      <div class="adme-two">
        <div class="field"><div class="label-row"><label for="adme-cat">Category</label></div><div class="input"><select id="adme-cat" name="cat">${types.map(t => `<option${t === 'Event' ? ' selected' : ''}>${t}</option>`).join('')}<option value="__custom">Custom…</option></select>${CHEV}</div></div>
        <div class="field"><div class="label-row"><label for="adme-venue">Venue</label></div><div class="input"><select id="adme-venue" name="venue">${VENUES.map(v => `<option>${v}</option>`).join('')}</select>${CHEV}</div></div>
      </div>
      <div class="adme-custom" hidden><div class="field"><div class="label-row"><label for="adme-ccat">Custom category</label></div><div class="input"><input id="adme-ccat" name="ccat" placeholder="e.g. Outreach"></div></div></div>
      <div class="adme-two">
        <div class="field"><div class="label-row"><label for="adme-date">Date</label></div><div class="input"><input id="adme-date" name="date" type="date"></div></div>
        <div class="field"><div class="label-row"><label for="adme-time">Time</label></div><div class="input"><input id="adme-time" name="time" type="time"></div></div>
      </div>
      <div class="field"><div class="label-row"><label for="adme-desc">Description</label></div><div class="input adme-ta"><textarea id="adme-desc" name="desc" rows="3" placeholder="Short description of the event..."></textarea></div></div>
      <div class="adme-two adme-btns"><button type="button" class="btn sm ghost" data-draft>Save draft</button><button type="submit" class="btn sm adme-go"><span class="btn-label">Publish event</span></button></div>
    </form>
  </section>
</aside>
</div>`;
  },

  mount(root, ch) {
    const D = ch.D, $ = s => ch.$(s, root);
    const rowsBox = $('.adme-rows'), evBox = $('.adme-evs'), label = $('.adme-edit'), nEl = $('.adme-n');
    const pub = $('.adme-pub'), go = $('.adme-go'), form = $('.adme-fields'), panel = $('.adme-form');
    pub.insertAdjacentHTML('beforeend', ch.BTN_STATE);
    go.insertAdjacentHTML('beforeend', ch.BTN_STATE);
    const curRows = () => dayRows(D, state.day);
    const find = el => curRows().find(r => r.id === +el.closest('.adme-row').dataset.id);
    let shown = pending(D).length;

    async function setLabel(text) {
      if (ch.reduced()) { label.textContent = text; return; }
      await ch.animate(label, { opacity: 0 }, { duration: 0.12, ease: ch.EASE_IN }).finished;
      label.textContent = text;
      await ch.animate(label, { opacity: [0, 1] }, { duration: 0.22, ease: ch.EASE }).finished;
      ch.clean([label]);
    }
    const setCount = n => {
      if (ch.reduced()) nEl.textContent = n;
      else ch.animate(shown, n, { duration: 0.4, ease: ch.EASE, onUpdate: v => { nEl.textContent = Math.round(v); } });
      shown = n;
      syncPill(D);
    };
    root._adme = { setShown: n => { shown = n; } };

    ch.seg($('.seg'), v => {
      state.day = +v;
      ch.swap(rowsBox, curRows().map(r => rowHtml(r, D)).join(''));
      setLabel(`Editing: ${dayName(state.day)} menu`);
      ch.say(`Editing ${dayName(state.day)} menu, ${curRows().length} items`);
    });

    root.addEventListener('input', e => {
      const f = e.target.dataset.f;
      if (f && e.target.closest('.adme-row')) {
        const r = find(e.target);
        r[f] = f === 'price' ? Math.max(0, Number(e.target.value) || 0) : e.target.value;
        if (f === 'name') {
          const row = e.target.closest('.adme-row'), n = r.name || 'new item';
          ch.$('[data-sw]', row).setAttribute('aria-label', 'Available: ' + n);
          ch.$('[data-del]', row).setAttribute('aria-label', 'Delete ' + n);
          ch.$('[data-f="price"]', row).setAttribute('aria-label', 'Price of ' + n);
        }
      }
      const box = e.target.closest('.input'); if (box) box.classList.remove('is-invalid');
    });

    root.addEventListener('click', async e => {
      const row = e.target.closest('.adme-row');
      const sw = e.target.closest('[data-sw]');
      if (sw) {
        const r = find(sw), on = ch.toggle(sw);
        r.on = on; row.classList.toggle('is-off', !on);
        ch.say(`${r.name || 'Item'} ${on ? 'available' : 'sold out'}`);
        return;
      }
      if (e.target.closest('[data-del]')) {
        const r = find(e.target), name = r.name || 'new item';
        edits[state.day] = curRows().filter(x => x !== r);
        ch.toast(`Removed ${name}`); ch.say(`Removed ${name}`);
        await collapse(row, ch);
        return;
      }
      if (e.target.closest('[data-add]')) {
        const r = { id: ++uid, name: '', cat: cats(D)[0], price: 0, on: true, added: true };
        curRows().push(r);
        rowsBox.insertAdjacentHTML('beforeend', rowHtml(r, D));
        const el = rowsBox.lastElementChild;
        ch.$('[data-f="name"]', el).focus({ preventScroll: true });
        el.scrollIntoView({ block: 'nearest', behavior: ch.reduced() ? 'auto' : 'smooth' });
        ch.flash(ch.$('.adme-name', el));
        ch.say('New menu item added');
        await grow(el, ch);
        return;
      }
      if (e.target.closest('[data-pub]')) {
        if (pub.disabled) return;
        await ch.working(pub, 'Publishing menu', 900);
        ch.resetBtn(pub);
        ch.toast('Menu published to students'); ch.say('Menu published');
        return;
      }
      if (e.target.closest('[data-draft]')) { ch.toast('Draft saved'); ch.say('Draft saved'); return; }

      // approvals
      const ev = e.target.closest('.adme-ev');
      if (!ev) return;
      const item = D.pendingEvents[+ev.dataset.i];
      const rej = ch.$('.adme-ev-rej', ev), act = ch.$('.adme-ev-act', ev);
      if (e.target.closest('[data-rj]')) { await slide(rej, true, ch); ch.$('[data-reason]', ev).focus(); return; }
      if (e.target.closest('[data-rj-cancel]')) { await slide(rej, false, ch); ch.$('[data-rj]', ev).focus(); return; }
      const finish = async (status, text, cls) => {
        if (busy) return; busy = true;
        item.status = status;
        const left = pending(D).length;
        const res = document.createElement('span');
        res.className = `tag ${cls} adme-res`; res.textContent = text;
        rej.hidden = true;
        act.replaceChildren(res);
        ch.say(`${item.title} ${text.toLowerCase()}`);
        if (!ch.reduced()) { ch.animate(res, { scale: [0.7, 1], opacity: [0, 1] }, { duration: 0.35, ease: ch.EASE }); await ch.wait(550); }
        setCount(left);
        await collapse(ev, ch);
        if (!left) { evBox.innerHTML = caughtUp; ch.hide([evBox.firstChild], 8); ch.rise([evBox.firstChild], { duration: 0.5, y: 8 }); ch.say('All caught up'); }
        busy = false;
      };
      if (e.target.closest('[data-ap]')) { ch.toast(`Approved: ${item.title}`); await finish('approved', 'Approved', 'tag-maroon'); return; }
      if (e.target.closest('[data-rj-ok]')) {
        const inp = ch.$('[data-reason]', ev), why = inp.value.trim();
        if (!why) { inp.closest('.input').classList.add('is-invalid'); ch.shake(inp.closest('.input')); inp.focus(); ch.say('Add a reason first'); return; }
        item.reason = why;
        ch.toast(`Rejected: ${item.title}`);
        await finish('rejected', 'Rejected', 'tag-red');
      }
    });
    root.addEventListener('keydown', e => {
      const inp = e.target.closest && e.target.closest('[data-reason]'); if (!inp) return;
      const ev = inp.closest('.adme-ev');
      if (e.key === 'Enter') { e.preventDefault(); ch.$('[data-rj-ok]', ev).click(); }
      if (e.key === 'Escape') ch.$('[data-rj-cancel]', ev).click();
    });

    // create event form
    const custom = $('.adme-custom'), catSel = $('#adme-cat');
    catSel.addEventListener('change', () => {
      const open = catSel.value === '__custom';
      if (open === !custom.hidden) return;
      slide(custom, open, ch);
      if (open) setTimeout(() => $('#adme-ccat').focus({ preventScroll: true }), ch.reduced() ? 0 : 300);
      ch.say(open ? 'Custom category field shown' : 'Custom category field hidden');
    });
    form.addEventListener('submit', async e => {
      e.preventDefault();
      if (go.disabled) return;
      const title = $('#adme-title'), date = $('#adme-date');
      const missing = [title, date].filter(i => !i.value.trim());
      if (missing.length) {
        for (const i of missing) i.closest('.input').classList.add('is-invalid');
        ch.shake(panel); ch.toast('Add a title and date first'); ch.say('Add a title and date first');
        missing[0].focus({ preventScroll: true });
        return;
      }
      const name = title.value.trim();
      await ch.working(go, 'Publishing event', 900);
      ch.resetBtn(go);
      ch.toast(`Published: ${name}`); ch.say(`Event ${name} published`);
      const fields = ch.$$('.field', form);
      if (!ch.reduced()) await ch.animate(fields, { opacity: [1, 0] }, { duration: 0.15, ease: ch.EASE_IN }).finished;
      form.reset();
      custom.hidden = true;
      if (!ch.reduced()) ch.animate(fields, { opacity: [0, 1] }, { duration: 0.15, ease: ch.EASE }).finished.then(() => ch.clean(fields));
    });
  },

  enter(root, ch, base) {
    const D = ch.D, evBox = ch.$('.adme-evs', root), nEl = ch.$('.adme-n', root);
    const n = pending(D).length;
    evBox.innerHTML = n ? pending(D).map(evHtml).join('') : caughtUp;
    nEl.textContent = n;
    root._adme.setShown(n);
    syncPill(D);
    const t = base + 0.3;
    const rows = ch.$$('.adme-row', root);
    ch.hide(rows, 8);
    ch.stagger(rows, { delay: t, each: 0.04, duration: 0.5, y: 8 });
    const evs = ch.$$('.adme-ev, .adme-caught', root);
    ch.hide(evs, 8);
    ch.stagger(evs, { delay: t + 0.1, each: 0.06, duration: 0.5, y: 8 });
    clearTimeout(this._t1); clearTimeout(this._t2);
    if (ch.arg() === 'create') {
      const form = ch.$('.adme-form', root);
      this._t1 = setTimeout(() => {
        if (root.hidden) return;
        form.scrollIntoView({ block: 'center', behavior: ch.reduced() ? 'auto' : 'smooth' });
        this._t2 = setTimeout(() => { if (!root.hidden) { ch.flash(form); ch.$('#adme-title', root).focus({ preventScroll: true }); } }, ch.reduced() ? 0 : 450);
      }, (base + 0.5) * 1000);
    }
  },

  leave(root, ch) {
    clearTimeout(this._t1); clearTimeout(this._t2);
    busy = false;
    for (const el of ch.$$('.adme-ev-rej', root)) el.hidden = true;
  }
};
