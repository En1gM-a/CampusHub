// pages/menu.js: Menu & Announcements (see CONTRACT.md, spec C5).
const ICONS = {
  rice: '<path d="M4 12h16a8 8 0 0 1-16 0z"/><path d="M8 9.5c1-2.5 7-2.5 8 0"/>',
  soup: '<path d="M4 12h16a8 8 0 0 1-16 0z"/><path d="M9 4c0 1.5 1.5 1.5 1.5 3M13.5 4c0 1.5 1.5 1.5 1.5 3"/>',
  noodles: '<path d="M4 12h16a8 8 0 0 1-16 0z"/><path d="M9 3l5 8M13 3l5 8"/>',
  snack: '<path d="M4 17c0-5 3.5-9 8-9s8 4 8 9z"/><path d="M3 17h18v1.5a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 18.5z"/>',
  dessert: '<path d="M7 9h10l-1.2 11H8.2z"/><path d="M6 9c0-2.2 2.7-3 3.5-3 .6-1.6 4-1.6 5 0 2 .3 3.5 1.2 3.5 3"/>',
  drink: '<path d="M7 4h10l-1.5 16h-7z"/><path d="M7.6 10h8.8"/>'
};
const icon = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[k] || ICONS.rice}</svg>`;
const DAYS = [['1', 'Mon', 'Monday'], ['2', 'Tue', 'Tuesday'], ['3', 'Wed', 'Wednesday'], ['4', 'Thu', 'Thursday'], ['5', 'Fri', 'Friday'], ['6', 'Sat', 'Saturday'], ['0', 'Sun', 'Sunday']];
const NEWS_CATS = ['All', 'Academic', 'Advisory', 'Dining', 'Events', 'Housing'];
const NEWS_ALL_MAX = 5; // "All" shows the five most recent notices, as in the Figma frame
const peso = n => '₱' + n;
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const fmt12 = t => { const [h, m] = t.split(':').map(Number); return `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`; };
const dayName = n => DAYS.find(d => +d[0] === n)[2];

const dishHtml = m => {
  const tag = m.soldOut ? 'Sold out' : (m.tags && m.tags[0]) || '';
  return `<article class="mnu-dish${m.soldOut ? ' is-sold' : ''}" style="--c:${m.color}">
  <div class="mnu-art">${icon(m.icon)}${tag ? `<span class="mnu-dtag">${esc(tag)}</span>` : ''}</div>
  <div class="mnu-body"><h3>${esc(m.name)}</h3><p>${esc(m.desc)}</p>
  <div class="mnu-foot"><span class="mnu-price">${peso(m.price)}</span><span class="mnu-cat">${esc(m.cat)}</span></div></div></article>`;
};
const emptyMenu = '<div class="empty mnu-empty"><strong>Nothing in this category</strong>Try another category or day.</div>';
const newsHtml = a => `<article class="mnu-note-card${a.isNew ? ' is-new' : ''}">
  <div class="mnu-ntop"><span class="mnu-ntag mnu-k-${a.kind}">${esc(a.tag)}</span><time>${esc(a.date)}</time></div>
  <h3>${esc(a.title)}${a.isNew ? '<span class="mnu-new">NEW</span>' : ''}</h3><p>${esc(a.body)}</p></article>`;
const emptyNews = '<div class="empty mnu-empty"><strong>No notices</strong>Nothing posted in this category.</div>';

const state = { day: 1, cat: 'All', news: 'All' };
const menuItems = (D, day, cat) => D.menu.filter(m => m.days.includes(day) && (cat === 'All' || m.cat === cat));
const newsItems = (D, c) => D.announcements.filter(a => c === 'All' || a.cat === c).slice(0, c === 'All' ? NEWS_ALL_MAX : 99);
const titleWord = dow => (state.day === dow ? "Today's" : dayName(state.day) + "'s");

function pulseNew(root, ch, delay = 0.05) {
  if (ch.reduced()) return;
  const badges = ch.$$('.mnu-new, .mnu-pill', root);
  if (badges.length) ch.animate(badges, { scale: [1, 1.18, 1] }, { duration: 0.5, delay, ease: ch.EASE });
}

export default {
  id: 'menu',
  title: 'Menu & Announcements',
  ctx: ['Open until 8:00 PM', 'Meal plan · 14 meals left'],

  render(D) {
    const dow = new Date().getDay();
    state.day = dow === 0 ? 1 : dow; state.cat = 'All'; state.news = 'All';
    const cats = ['All', ...new Set(D.menu.map(m => m.cat))];
    const items = menuItems(D, state.day, 'All');
    const hours = [1, 2, 3, 4, 5, 6, 0].map(n => {
      const h = D.canteen.hours[n];
      return `<div class="mnu-hrow${n === dow ? ' is-today' : ''}"><i class="mnu-wipe" aria-hidden="true"></i><span>${dayName(n)}</span><b>${h ? `${fmt12(h[0])} – ${fmt12(h[1])}` : 'Closed'}</b></div>`;
    }).join('');
    const newCount = D.announcements.filter(a => a.isNew).length;
    return `<header class="page-head"><div><p class="kicker">Main Canteen · Beside the P.E Area</p><h1 tabindex="-1">Menu &amp; Announcements</h1><p class="sub">Today's canteen menu and campus-wide notices.</p></div>
<div class="page-actions"><button class="btn sm ghost" type="button" data-mnu-find><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>Find the canteen</button></div></header>
<div class="split">
<section class="panel glass mnu-menu" aria-labelledby="mnu-title">
  <div class="panel-head"><h2 id="mnu-title"><span class="mnu-tt">${titleWord(dow)}</span> menu · <span class="mnu-count">${items.length}</span> <span class="mnu-unit">items</span></h2><span class="mnu-note">Prices in ₱, VAT included</span></div>
  ${dow === 0 ? '<p class="mnu-banner">The canteen is closed on Sundays, so this is Monday’s menu.</p>' : ''}
  <div class="seg" role="tablist" aria-label="Day of the week">${DAYS.slice(0, 6).map(d => `<button role="tab" data-value="${d[0]}" aria-selected="${+d[0] === state.day}">${d[1]}</button>`).join('')}</div>
  <div class="chips mnu-cats" role="group" aria-label="Filter by category">${cats.map(c => `<button class="chip" type="button" data-cat="${c}" aria-pressed="${c === 'All'}">${c}</button>`).join('')}</div>
  <div class="mnu-grid" aria-live="polite">${items.map(dishHtml).join('')}</div>
</section>
<aside class="rail">
  <section class="panel glass mnu-ann" aria-labelledby="mnu-ann-h">
    <div class="panel-head"><h2 id="mnu-ann-h">Announcements</h2><span class="pill pill-gold mnu-pill">${newCount} new</span></div>
    <div class="chips mnu-ncats" role="group" aria-label="Filter announcements">${NEWS_CATS.map(c => `<button class="chip" type="button" data-news="${c}" aria-pressed="${c === 'All'}">${c}</button>`).join('')}</div>
    <div class="mnu-news" aria-live="polite">${newsItems(D, 'All').map(newsHtml).join('')}</div>
  </section>
  <section class="panel glass mnu-hours" aria-labelledby="mnu-hours-h">
    <div class="panel-head"><h2 id="mnu-hours-h">Canteen hours</h2></div>
    <div class="mnu-hlist">${hours}</div>
    <p class="mnu-hint">Meal plan questions? Email dining@campushub.university.edu</p>
  </section>
</aside>
</div>`;
  },

  mount(root, ch) {
    const D = ch.D, dow = new Date().getDay();
    const grid = ch.$('.mnu-grid', root), news = ch.$('.mnu-news', root), count = ch.$('.mnu-count', root);
    const unit = ch.$('.mnu-unit', root), tt = ch.$('.mnu-tt', root);
    let shown = menuItems(D, state.day, 'All').length;

    const renderMenu = () => {
      const items = menuItems(D, state.day, state.cat);
      tt.textContent = titleWord(dow);
      unit.textContent = items.length === 1 ? 'item' : 'items';
      ch.swap(grid, items.length ? items.map(dishHtml).join('') : emptyMenu);
      if (ch.reduced()) count.textContent = items.length;
      else ch.animate(shown, items.length, { duration: 0.4, ease: ch.EASE, onUpdate: v => { count.textContent = Math.round(v); } });
      shown = items.length;
      ch.say(`${items.length} ${items.length === 1 ? 'item' : 'items'} on ${dayName(state.day)}'s menu`);
    };
    const renderNews = () => {
      const items = newsItems(D, state.news);
      ch.swap(news, items.length ? items.map(newsHtml).join('') : emptyNews).then(() => pulseNew(news, ch, 0));
      ch.say(`${items.length} ${items.length === 1 ? 'notice' : 'notices'}`);
    };

    ch.seg(ch.$('.seg', root), v => { state.day = +v; renderMenu(); });
    root.addEventListener('click', e => {
      if (e.target.closest('[data-mnu-find]')) { location.hash = 'map/canteen'; return; }
      const c = e.target.closest('[data-cat]');
      if (c && c.dataset.cat !== state.cat) {
        state.cat = c.dataset.cat;
        ch.$$('[data-cat]', root).forEach(b => b.setAttribute('aria-pressed', String(b === c)));
        renderMenu(); return;
      }
      const n = e.target.closest('[data-news]');
      if (n && n.dataset.news !== state.news) {
        state.news = n.dataset.news;
        ch.$$('[data-news]', root).forEach(b => b.setAttribute('aria-pressed', String(b === n)));
        renderNews();
      }
    });
  },

  enter(root, ch, base) {
    const t = base + 0.3;
    const cards = ch.$$('.mnu-dish', root);
    ch.hide(cards, 12);
    cards.forEach((card, i) => {
      const d = t + Math.min(i, 7) * 0.07; // stagger capped at 8 cards
      ch.rise([card], { delay: d, duration: 0.6, y: 12 });
      const art = ch.$('.mnu-art', card);
      if (art && !ch.reduced()) ch.animate(art, { scale: [1.04, 1] }, { duration: 0.6, delay: d, ease: ch.EASE }).finished.then(() => ch.clean([art]));
    });
    const notes = ch.$$('.mnu-note-card', root);
    ch.hide(notes, 12);
    ch.stagger(notes, { delay: t + 0.1, each: 0.07, duration: 0.6, y: 12 });
    pulseNew(root, ch, t + 0.7);
    const wipe = ch.$('.mnu-hrow.is-today .mnu-wipe', root);
    if (wipe && !ch.reduced()) ch.animate(wipe, { scaleX: [0, 1] }, { duration: 0.4, delay: t + 0.5, ease: ch.EASE });
  },

  leave() {}
};
