// pages/profile.js: Profile & Settings (see CONTRACT.md, spec C7).
const LOCK = '<svg class="pro-lock" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
const CHEV = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>';
const OUT = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 17l-5-5 5-5M5 12h11"/></svg>';
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const PH = /^(\+63\s?9\d{2}\s?\d{3}\s?\d{4}|09\d{9})$/;
const SETTINGS = [
  ['email', 'Email notifications', 'Announcements and deadlines', true],
  ['sms', 'SMS alerts', 'Urgent advisories only', false],
  ['remind', 'Class reminders', '10 minutes before each class', true],
  ['twofa', 'Two-factor authentication', 'Code sent to your university email', true]
];
const START = { mobile: '+63 917 438 9021', emergency: 'Elena Morgan · +63 918 220 4417', address: 'Unit 214B, Katipunan St., Labangon, Cebu City' };
const stat = (n, l) => `<div class="pro-stat"><b data-n="${n}">${n}</b><span>${l}</span></div>`;
const locked = (id, label, val, help) => `<div class="field pro-f pro-locked"><div class="label-row"><label for="pro-${id}">${label}</label></div>
<div class="input"><input id="pro-${id}" value="${esc(val)}" readonly aria-describedby="pro-${id}-h">${LOCK}</div><p class="hint" id="pro-${id}-h" data-default="${help}">${help}</p></div>`;
const edit = (id, label, val, help, extra = '') => `<div class="field pro-f"><div class="label-row"><label for="pro-${id}">${label}</label></div>
<div class="input"><input id="pro-${id}" name="${id}" value="${esc(val)}" ${extra} aria-describedby="pro-${id}-h"></div><p class="hint" id="pro-${id}-h" data-default="${help}">${help}</p></div>`;

const clock = () => { const d = new Date(); return `${((d.getHours() + 11) % 12) + 1}:${String(d.getMinutes()).padStart(2, '0')}`; };
const sysDark = () => matchMedia('(prefers-color-scheme: dark)').matches;
let pref = 'light'; // chosen Appearance value; System follows the OS
let S = null;       // form handles shared between mount and leave

export default {
  id: 'profile',
  title: 'Profile & Settings',
  ctx: ['Profile & Settings', 'BS Computer Engineering · 2024-10892'],

  render(D) {
    const s = D.student;
    return `<header class="page-head"><div><p class="kicker">Account</p><h1 tabindex="-1">Profile &amp; Settings</h1><p class="sub">Your Registrar record, contact details and app settings.</p></div>
<div class="page-actions"><span class="pill pro-res">On-campus resident</span></div></header>
<div class="split">
<div class="pro-main">
<section class="glass panel pro-card" aria-label="Profile">
<div class="pro-avatar" aria-hidden="true"><i class="pro-ring"></i><span>${s.initials}</span></div>
<div class="pro-who"><h2>${s.name}</h2><p>${s.program} · ${s.year}<br>${s.college}</p></div>
<div class="pro-stats">${stat(21, 'Units')}${stat('1.45', 'GWA')}${stat(2024, 'Batch')}</div>
</section>
<section class="glass panel" aria-labelledby="pro-pi">
<div class="panel-head"><h2 id="pro-pi">Personal information</h2><span class="pro-note">Locked fields come from the Registrar</span></div>
<form class="pro-form" novalidate autocomplete="off">
<div class="pro-grid">${locked('name', 'Legal full name', 'Alexandra T. Morgan', 'Managed by the Registrar')}${locked('id', 'Student ID', s.id, 'Managed by the Registrar')}</div>
${locked('email', 'Official university email', s.email, 'Managed by the Registrar')}
<div class="pro-grid">${edit('mobile', 'Mobile number', START.mobile, 'Used for SMS alerts and account recovery', 'inputmode="tel"')}${edit('emergency', 'Emergency contact', START.emergency, 'Parent / guardian (primary)')}</div>
${edit('address', 'Term-time address', START.address, 'Updated August 28, 2026')}
<div class="pro-actions"><span class="pro-saved" aria-live="polite"></span><button type="button" class="btn sm ghost" data-pro-cancel disabled>Cancel</button><button type="submit" class="btn sm pro-save" disabled><span class="btn-label">Save changes</span></button></div>
</form></section>
</div>
<aside class="rail">
<section class="glass panel" aria-labelledby="pro-as"><div class="panel-head"><h2 id="pro-as">Account settings</h2></div>
<div class="pro-settings">
<button type="button" class="pro-row" data-pro-pw><span class="pro-txt"><b>Change password</b><small>Last changed 3 months ago</small></span><span class="pro-chev">${CHEV}</span></button>
${SETTINGS.map(([k, t, d, on]) => `<div class="pro-row"><span class="pro-txt"><b id="pro-l-${k}">${t}</b><small>${d}</small></span><button type="button" class="switch" role="switch" aria-checked="${on}" aria-labelledby="pro-l-${k}" data-key="${k}"></button></div>`).join('')}
</div></section>
<section class="glass panel" aria-labelledby="pro-ap"><div class="panel-head"><h2 id="pro-ap">Appearance</h2></div>
<div class="seg pro-seg" role="tablist" aria-label="Theme"><button role="tab" data-value="light" aria-selected="true">Light</button><button role="tab" data-value="dark" aria-selected="false">Dark</button><button role="tab" data-value="system" aria-selected="false">System</button></div></section>
<button type="button" class="btn block pro-out" data-pro-out>${OUT}<span>Log out</span></button>
</aside></div>`;
  },

  mount(root, ch) {
    const $ = s => ch.$(s, root);
    const save = $('.pro-save');
    save.insertAdjacentHTML('beforeend', ch.BTN_STATE);
    const cancel = $('[data-pro-cancel]'), form = $('.pro-form'), savedEl = $('.pro-saved');
    const inputs = ch.$$('input[name]', root);
    const base = { ...START };
    let dirty = false, busy = false;

    const setHelp = (inp, msg) => {
      const h = document.getElementById(inp.getAttribute('aria-describedby')), box = inp.closest('.input');
      h.textContent = msg || h.dataset.default;
      h.classList.toggle('bad', !!msg);
      box.classList.toggle('is-invalid', !!msg);
      inp.setAttribute('aria-invalid', msg ? 'true' : 'false');
    };
    const setDirty = d => {
      const rose = d && !dirty;
      dirty = d;
      save.disabled = !d || busy;
      cancel.disabled = !d || busy;
      if (d) savedEl.classList.remove('is-on');
      if (rose && !ch.reduced()) ch.animate(save, { y: [0, -4, 0] }, { duration: 0.35, ease: ch.EASE }).finished.then(() => ch.clean([save]));
    };
    const changed = () => inputs.some(i => i.value !== base[i.name]);
    for (const i of inputs) i.addEventListener('input', () => {
      if (i.name === 'mobile' && i.classList.contains('pro-bad')) { i.classList.remove('pro-bad'); setHelp(i, ''); }
      const now = changed();
      if (now !== dirty) setDirty(now);
    });

    root.addEventListener('click', e => {
      const lk = e.target.closest('.pro-locked');
      if (lk) {
        const ic = ch.$('.pro-lock', lk), h = ch.$('.hint', lk);
        if (ic && !ch.reduced()) ch.animate(ic, { x: [0, -3, 3, -2, 2, 0], rotate: [0, -12, 10, -6, 3, 0] }, { duration: 0.3, ease: 'easeOut' }).finished.then(() => ch.clean([ic]));
        h.classList.add('is-hot');
        clearTimeout(h._t); h._t = setTimeout(() => h.classList.remove('is-hot'), 1800);
        ch.say('Managed by the Registrar. This field is read only.');
      }
      if (e.target.closest('[data-pro-pw]')) ch.go('forgot');
      if (e.target.closest('[data-pro-out]')) ch.go('login');
    });

    cancel.addEventListener('click', async () => {
      if (busy) return;
      if (!ch.reduced()) await ch.animate(inputs, { opacity: [1, 0.2] }, { duration: 0.1 }).finished;
      for (const i of inputs) { i.value = base[i.name]; i.classList.remove('pro-bad'); setHelp(i, ''); }
      setDirty(false);
      if (!ch.reduced()) ch.animate(inputs, { opacity: [0.2, 1] }, { duration: 0.1, ease: ch.EASE }).finished.then(() => ch.clean(inputs));
      ch.say('Changes discarded');
    });

    form.addEventListener('submit', async e => {
      e.preventDefault();
      if (busy || !dirty) return;
      const m = $('input[name="mobile"]');
      if (!PH.test(m.value.trim())) {
        m.classList.add('pro-bad');
        setHelp(m, 'Enter a PH mobile number, like +63 917 438 9021 or 09174389021');
        ch.shake(m.closest('.input')); m.focus(); ch.say('Mobile number looks invalid');
        return;
      }
      busy = true; cancel.disabled = true;
      await ch.working(save, 'Saving your profile', 650);
      for (const i of inputs) base[i.name] = i.value;
      busy = false; ch.resetBtn(save);
      setDirty(false);
      savedEl.textContent = `Saved ${clock()}`;
      savedEl.classList.add('is-on');
      ch.toast('Profile updated'); ch.say('Profile updated');
    });

    for (const sw of ch.$$('.switch', root)) sw.addEventListener('click', () => {
      const on = ch.toggle(sw), name = SETTINGS.find(s => s[0] === sw.dataset.key)[1];
      ch.toast(`${name} ${on ? 'on' : 'off'}`); ch.say(`${name} ${on ? 'on' : 'off'}`);
    });

    ch.seg($('.pro-seg'), v => {
      pref = v;
      const want = v === 'system' ? sysDark() : v === 'dark';
      if (want !== (document.body.dataset.mode === 'dark')) document.querySelector('.topbar [data-theme-toggle]')?.click();
      ch.say(`Appearance: ${v}`);
    });
    S = { inputs, base, setHelp, setDirty };
  },

  enter(root, ch, base) {
    const mode = document.body.dataset.mode === 'dark' ? 'dark' : 'light';
    if (pref !== 'system' || sysDark() !== (mode === 'dark')) pref = mode;
    const tab = ch.$(`.pro-seg [data-value="${pref}"]`, root);
    for (const t of ch.$$('.pro-seg button', root)) { t.setAttribute('aria-selected', String(t === tab)); t.tabIndex = t === tab ? 0 : -1; }
    requestAnimationFrame(() => {
      const p = ch.$('.seg-pill', root);
      if (p && tab) ch.animate(p, { x: tab.offsetLeft, width: tab.offsetWidth }, { duration: 0 });
    });

    const ring = ch.$('.pro-ring', root);
    ring.classList.remove('is-draw'); void ring.offsetWidth;
    if (!ch.reduced()) ring.classList.add('is-draw');
    ch.$$('.pro-stat b', root).forEach((b, i) => {
      ch.countUp(b, Number(b.dataset.n), { delay: base + 0.3, duration: 0.9, fmt: i === 1 ? v => v.toFixed(2) : v => String(Math.round(v)) });
    });
    const fields = ch.$$('.pro-f', root);
    ch.hide(fields, 10);
    ch.rise(fields, { delay: base + 0.35, duration: 0.6, y: 10, each: 0.05 });
    const rows = ch.$$('.pro-row', root);
    ch.hide(rows, 8);
    ch.rise(rows, { delay: base + 0.5, duration: 0.6, y: 8, each: 0.05 });
  },

  leave(root, ch) {
    for (const i of S.inputs) { i.value = S.base[i.name]; i.classList.remove('pro-bad'); S.setHelp(i, ''); }
    S.setDirty(false);
    ch.$$('.pro-locked .hint', root).forEach(h => h.classList.remove('is-hot'));
  }
};
