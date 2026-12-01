// pages/forgot.js: Forgot password + verification (auth view, 4 stages).
const I = {
  shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3 4 6v6c0 4.5 3.4 8.3 8 9 4.6-.7 8-4.5 8-9V6z"/><path d="m9 12 2 2 4-4"/></svg>',
  lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
  back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>',
  next: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m4 7 8 6 8-6"/></svg>',
  tick: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>'
};
const foot = `<div class="fgt-foot"><span>${I.lock} 256-bit encrypted</span><span>${I.shield} Verified by campus security</span></div>`;
const step = (n, t, s) => `<li class="step fgt-step${n === 1 ? ' is-active' : ''}" data-n="${n}"><span class="fgt-num"><b>${n}</b>${I.tick}</span><div><h3>${t}</h3><p>${s}</p></div></li>`;
const mmss = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
const DOMAIN = '@campushub.university.edu';

export default {
  id: 'forgot',
  kind: 'auth',
  title: 'Account recovery',
  render(D, ch) {
    return `<div class="stage fgt-stage">
  <section class="hero fgt-side">
    <div data-hero>
      <div class="fgt-head"><span class="fgt-pill">3 quick steps</span><h1>Recover your account</h1><p>We confirm it’s you through your university email, then you set a new password.</p></div>
      <div class="fgt-help"><b>IT Helpdesk</b>Local 4402<br>helpdesk@campushub.university.edu</div>
    </div>
    <ol class="steps fgt-steps" data-steps>
      ${step(1, 'Find your account', 'Student ID or university email')}
      ${step(2, 'Enter the 6-digit code', 'Expires 5 minutes after it’s sent')}
      ${step(3, 'Set a new password', '8+ characters with mixed types')}
    </ol>
  </section>
  <section class="card fgt-card"><div class="card-inner">
    <div class="fgt-stg" data-stg="1">
      <div class="fgt-kick">${I.shield} Campus security</div>
      <h2>Account recovery</h2>
      <p class="fgt-sub">Enter your Student ID or university email. We’ll send a 6-digit code to your registered email.</p>
      <form class="form" data-form="find" novalidate>
        <div class="field">
          <div class="label-row"><label for="fgtWho">Student ID or university email</label></div>
          <div class="input"><input id="fgtWho" name="who" autocomplete="username" placeholder="2024-10892 or a.morgan@campushub.university.edu" aria-describedby="fgtWhoHint"></div>
          <p class="hint" id="fgtWhoHint" role="alert" data-default="We’ll send a 6-digit code to your university email">We’ll send a 6-digit code to your university email</p>
        </div>
        <div class="note fgt-note"><img src="assets/note-shield.svg" width="20" height="20" alt=""><p>Matched against the Registrar’s records. Codes are only ever sent to your official university email.</p></div>
        <div class="fgt-btns">
          <a class="btn ghost" href="#login">${I.back} Back to sign in</a>
          <button class="btn" type="submit"><span class="btn-label">Send code ${I.next}</span>${ch.BTN_STATE}</button>
        </div>
      </form>
      ${foot}
    </div>

    <div class="fgt-stg fgt-center" data-stg="2" hidden>
      <div class="fgt-badge">${I.mail}</div>
      <span class="fgt-pill fgt-tag">Step 2 · Verification</span>
      <h2>Verification code sent</h2>
      <p class="fgt-sub">Enter the 6-digit code we sent to <b data-masked>a•••n${DOMAIN}</b></p>
      <form class="form" data-form="otp" novalidate>
        <div class="fgt-otp" role="group" aria-label="6-digit code">
          ${[1, 2, 3, 4, 5, 6].map(n => `<input inputmode="numeric" maxlength="1" autocomplete="${n === 1 ? 'one-time-code' : 'off'}" aria-label="Digit ${n}">`).join('')}
        </div>
        <div class="fgt-timer"><span>Code expires in <b data-exp>5:00</b></span><button class="fgt-resend" type="button" data-resend disabled>Resend code (0:45)</button></div>
        <button class="btn block" type="submit"><span class="btn-label">Verify &amp; continue ${I.next}</span>${ch.BTN_STATE}</button>
        <button class="text-link fgt-link" type="button" data-back>Use a different ID or email</button>
      </form>
      <div class="note fgt-note"><img src="assets/note-shield.svg" width="20" height="20" alt=""><p>CampusHub staff will never ask for this code. If someone does, don’t share it, and report it to the IT Helpdesk.</p></div>
      <p class="fgt-hint">Prototype: any 6 digits work.</p>
      ${foot}
    </div>

    <div class="fgt-stg" data-stg="3" hidden>
      <div class="fgt-kick">${I.lock} Step 3</div>
      <h2>Set a new password</h2>
      <p class="fgt-sub">Choose a password you haven’t used for CampusHub before.</p>
      <form class="form" data-form="reset" novalidate>
        <div class="field">
          <div class="label-row"><label for="fgtPw">New password</label></div>
          <div class="input"><input id="fgtPw" type="password" autocomplete="new-password" placeholder="8+ characters" aria-describedby="fgtPwHint"><button class="reveal" type="button" data-show aria-pressed="false">Show</button></div>
          <div class="strength" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
          <p class="hint" id="fgtPwHint" aria-live="polite">Use 8+ characters with upper and lower case and a number or symbol</p>
        </div>
        <div class="field">
          <div class="label-row"><label for="fgtPw2">Confirm new password</label></div>
          <div class="input"><input id="fgtPw2" type="password" autocomplete="new-password" placeholder="Re-enter password" aria-describedby="fgtPw2Hint"></div>
          <p class="hint" id="fgtPw2Hint" aria-live="polite">Must match the password entered above</p>
        </div>
        <button class="btn block" type="submit"><span class="btn-label">Update password</span>${ch.BTN_STATE}</button>
      </form>
    </div>

    <div class="fgt-stg fgt-ok" data-stg="4" hidden>
      <svg class="success-mark" viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="26"/><path d="M16 27l7 7 14-15"/></svg>
      <h2>Password updated</h2>
      <p class="fgt-sub" style="max-width:360px;margin-top:0">You can now sign in with your new password. We’ve emailed you a confirmation.</p>
      <a class="btn" href="#login"><span class="btn-label">Back to sign in</span></a>
    </div>
  </div></section>
</div>`;
  },

  mount(root, ch) {
    const $ = (s, r = root) => r.querySelector(s);
    const $$ = (s, r = root) => [...r.querySelectorAll(s)];
    const card = $('.fgt-card'), stgs = $$('[data-stg]'), steps = $$('.fgt-step');
    const who = $('#fgtWho'), whoHint = $('#fgtWhoHint');
    const boxes = $$('.fgt-otp input'), otp = $('.fgt-otp'), timer = $('.fgt-timer');
    const expEl = $('[data-exp]'), resend = $('[data-resend]');
    const pw = $('#fgtPw'), pw2 = $('#fgtPw2'), pwHint = $('#fgtPwHint'), pw2Hint = $('#fgtPw2Hint');
    const segs = $$('.strength i');
    const S = { stage: 1, swapping: false, tick: null, exp: 300, cool: 45 };
    const SEG = ['var(--red)', 'var(--amber)', 'var(--amber)', 'var(--green)'];
    const LABEL = ['Use 8+ characters with upper and lower case and a number or symbol', 'Weak password', 'Fair password', 'Good password', 'Strong password'];

    const setSteps = n => steps.forEach((el, i) => {
      el.classList.toggle('is-done', i + 1 < n || n === 4);
      el.classList.toggle('is-active', i + 1 === n);
      if (i + 1 === n) el.setAttribute('aria-current', 'step'); else el.removeAttribute('aria-current');
    });
    const pop = el => { if (!ch.reduced()) ch.animate(el, { scale: [1.06, 1] }, { duration: 0.15, ease: ch.EASE }); };
    const setHint = (el, msg, kind, input) => {
      el.textContent = msg || el.dataset.default || el.textContent;
      el.classList.toggle('bad', kind === 'bad');
      el.classList.toggle('ok', kind === 'ok');
      if (input) { input.closest('.input').classList.toggle('is-invalid', kind === 'bad'); input.setAttribute('aria-invalid', String(kind === 'bad')); }
    };

    /* countdown + resend cooldown: tick only while stage 2 is visible */
    const paint = () => {
      expEl.textContent = S.exp > 0 ? mmss(S.exp) : 'Expired';
      timer.classList.toggle('is-low', S.exp > 0 && S.exp < 30);
      resend.disabled = S.cool > 0;
      resend.textContent = S.cool > 0 ? `Resend code (${mmss(S.cool)})` : 'Resend code';
    };
    const stop = () => { clearInterval(S.tick); S.tick = null; };
    const start = () => {
      stop();
      S.tick = setInterval(() => {
        if (S.exp > 0) { S.exp--; if (S.exp === 0) { timer.classList.add('is-expired'); ch.say('Code expired. Request a new one.'); } }
        if (S.cool > 0) { S.cool--; if (S.cool === 0) { paint(); ch.flash(resend); } }
        paint();
      }, 1000);
    };
    const resetTimers = () => { S.exp = 300; S.cool = 45; timer.classList.remove('is-low', 'is-expired'); paint(); };
    const clearBoxes = () => { boxes.forEach(b => { b.value = ''; b.classList.remove('has'); }); otp.classList.remove('is-bad'); };

    const onEnter = n => {
      if (n === 1) who.focus({ preventScroll: true });
      if (n === 2) {
        clearBoxes(); resetTimers();
        ch.hide(boxes, 8);
        ch.rise(boxes, { delay: 0.15, duration: 0.4, y: 8, each: 0.05 });
        boxes[0].focus({ preventScroll: true });
        start();
        ch.say('Verification code sent. Enter the 6 digits.');
      }
      if (n === 3) { pw.focus({ preventScroll: true }); ch.say('Set a new password'); }
      if (n === 4) ch.say('Password updated');
    };

    async function show(n) {
      if (S.swapping || n === S.stage) return;
      S.swapping = true;
      const from = stgs[S.stage - 1], to = stgs[n - 1];
      stop();
      setSteps(n);
      const quick = ch.reduced();
      const h0 = card.offsetHeight;
      if (!quick) await ch.leave([from], { duration: 0.2, y: -4 });
      from.hidden = true; ch.clean([from]);
      to.hidden = false;
      card.style.height = '';
      const h1 = card.offsetHeight;
      S.stage = n;
      if (quick) {
        ch.animate(to, { opacity: [0, 1] }, { duration: 0.1 }).finished.then(() => ch.clean([to]));
      } else {
        ch.hide([to], 8);
        card.style.height = h0 + 'px';
        card.style.overflow = 'hidden';
        const grow = ch.animate(card, { height: [h0 + 'px', h1 + 'px'] }, { duration: 0.4, ease: ch.EASE_IO });
        const up = ch.rise([to], { duration: 0.5, y: 8 });
        await Promise.all([grow.finished, up]);
        card.style.height = ''; card.style.overflow = '';
      }
      S.swapping = false;
      onEnter(n);
    }

    /* stage 1 */
    const mailRe = /^[^\s@]+@campushub\.university\.edu$/i;
    const idOk = v => /^\d{4}-\d{5}$/.test(v) || mailRe.test(v);
    who.addEventListener('input', () => setHint(whoHint, '', '', who));
    $('[data-form="find"]').addEventListener('submit', async e => {
      e.preventDefault();
      if (S.swapping) return;
      const v = who.value.trim();
      if (!idOk(v)) {
        setHint(whoHint, 'Enter a Student ID (2024-10892) or your ' + DOMAIN + ' email', 'bad', who);
        ch.shake($('.input', stgs[0]));
        who.focus();
        return;
      }
      const m = mailRe.test(v) && v.match(/^([^\s@])([^\s@]*)@/);
      $('[data-masked]').textContent = m ? m[1] + '•••' + (m[2].slice(-1) || m[1]) + DOMAIN : 'a•••n' + DOMAIN;
      const btn = $('.btn[type=submit]', stgs[0]), year = +v.slice(0, 4);
      if (!m && (year < 2019 || year > 2026)) { // prototype rule, same as Sign Up: only the 2019-2026 intakes have accounts
        btn.disabled = true; btn.classList.add('is-loading');
        await ch.wait(650);
        ch.resetBtn(btn);
        setHint(whoHint, 'No account matches that Student ID. Check the number, or call the IT Helpdesk.', 'bad', who);
        ch.shake($('.input', stgs[0]));
        who.focus();
        return;
      }
      await ch.working(btn, 'Finding your account', 650);
      await show(2);
      ch.resetBtn(btn);
    });

    /* stage 2: OTP */
    const digits = () => boxes.map(b => b.value).join('');
    boxes.forEach((b, i) => {
      b.addEventListener('input', () => {
        b.value = b.value.replace(/\D/g, '').slice(-1);
        b.classList.toggle('has', !!b.value);
        otp.classList.remove('is-bad');
        if (b.value) { pop(b); if (i < 5) boxes[i + 1].focus(); }
      });
      b.addEventListener('keydown', e => {
        if (e.key === 'Backspace' && !b.value && i > 0) { e.preventDefault(); boxes[i - 1].value = ''; boxes[i - 1].classList.remove('has'); boxes[i - 1].focus(); }
        else if (e.key === 'ArrowLeft' && i > 0) { e.preventDefault(); boxes[i - 1].focus(); }
        else if (e.key === 'ArrowRight' && i < 5) { e.preventDefault(); boxes[i + 1].focus(); }
      });
      b.addEventListener('focus', () => b.select());
      b.addEventListener('paste', async e => {
        e.preventDefault();
        const t = (e.clipboardData || window.clipboardData).getData('text').replace(/\D/g, '').slice(0, 6);
        if (!t) return;
        otp.classList.remove('is-bad');
        for (let k = 0; k < t.length; k++) {
          boxes[k].value = t[k]; boxes[k].classList.add('has'); pop(boxes[k]);
          if (!ch.reduced() && k < t.length - 1) await ch.wait(40);
        }
        boxes[t.length - 1].focus();
      });
    });
    $('[data-form="otp"]').addEventListener('submit', async e => {
      e.preventDefault();
      if (S.swapping) return;
      const bad = msg => {
        otp.classList.add('is-bad');
        ch.shake(otp);
        ch.toast(msg);
        setTimeout(() => otp.classList.remove('is-bad'), 900);
        (boxes.find(x => !x.value) || boxes[0]).focus();
      };
      if (digits().length < 6) return bad('Enter all 6 digits');
      if (S.exp === 0) return bad('That code has expired. Request a new one.');
      const btn = $('.btn[type=submit]', stgs[1]);
      await ch.working(btn, 'Verifying code', 650);
      await show(3);
      ch.resetBtn(btn);
    });
    resend.addEventListener('click', () => {
      if (S.cool > 0) return;
      clearBoxes(); resetTimers(); start();
      ch.toast('A new code is on its way');
      boxes[0].focus();
    });
    root.addEventListener('click', e => {
      if (e.target.closest('[data-back]')) { clearBoxes(); show(1); }
      const sh = e.target.closest('[data-show]');
      if (sh) {
        const on = pw.type === 'password';
        pw.type = pw2.type = on ? 'text' : 'password';
        sh.textContent = on ? 'Hide' : 'Show';
        sh.setAttribute('aria-pressed', String(on));
      }
    });

    /* stage 3 */
    const strengthOf = v => {
      let s = 0;
      if (v.length >= 8) s++;
      if (/[a-z]/.test(v) && /[A-Z]/.test(v)) s++;
      if (/\d/.test(v)) s++;
      if (/[^A-Za-z0-9]/.test(v)) s++;
      return v.length < 8 ? Math.min(s, 1) : s;
    };
    const paintStrength = () => {
      const s = pw.value ? strengthOf(pw.value) : 0;
      segs.forEach((el, i) => { el.classList.toggle('on', i < s); el.style.setProperty('--seg', SEG[Math.max(s - 1, 0)]); });
      setHint(pwHint, LABEL[s], pw.value && s >= 3 ? 'ok' : '', pw);
    };
    const paintConfirm = () => {
      if (!pw2.value) return setHint(pw2Hint, 'Must match the password entered above', '', pw2);
      const same = pw2.value === pw.value;
      setHint(pw2Hint, same ? 'Passwords match' : 'Passwords don’t match yet', same ? 'ok' : 'bad', pw2);
    };
    pw.addEventListener('input', () => { paintStrength(); if (pw2.value) paintConfirm(); });
    pw2.addEventListener('input', paintConfirm);
    $('[data-form="reset"]').addEventListener('submit', async e => {
      e.preventDefault();
      if (S.swapping) return;
      if (strengthOf(pw.value) < 3) {
        setHint(pwHint, 'Use 8+ characters with upper and lower case and a number or symbol', 'bad', pw);
        ch.shake($('.input', stgs[2])); pw.focus(); return;
      }
      if (pw2.value !== pw.value) {
        setHint(pw2Hint, 'Passwords don’t match yet', 'bad', pw2);
        ch.shake(pw2.closest('.input')); pw2.focus(); return;
      }
      const btn = $('.btn[type=submit]', stgs[2]);
      await ch.working(btn, 'Updating your password', 800);
      await show(4);
      ch.resetBtn(btn);
    });

    /* reset everything (called from leave) */
    this._reset = () => {
      stop();
      S.swapping = false; S.stage = 1;
      stgs.forEach((s, i) => { s.hidden = i !== 0; });
      ch.clean([...stgs, card, ...boxes]);
      card.style.height = ''; card.style.overflow = '';
      setSteps(1);
      who.value = ''; setHint(whoHint, '', '', who);
      clearBoxes(); resetTimers();
      pw.value = pw2.value = ''; pw.type = pw2.type = 'password';
      $('[data-show]').textContent = 'Show';
      paintStrength(); paintConfirm();
      $$('.btn[type=submit]').forEach(b => ch.resetBtn(b));
    };
  },

  enter(root, ch) { ch.say('Account recovery. Step 1 of 3.'); },

  leave(root, ch) { this._reset?.(); }
};
