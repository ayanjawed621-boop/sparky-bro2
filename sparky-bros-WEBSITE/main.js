/* Sparky Bros Electrical – site interactions (no dependencies). Forms are emailed through FormSubmit to SITE.email. */
(function () {
  'use strict';
  document.documentElement.classList.remove('no-js');
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const S = window.SITE || {};
  const params = new URLSearchParams(location.search);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* Header + mobile menu */
  const hdr = $('.hdr');
  const onScroll = () => hdr && hdr.classList.toggle('scrolled', window.scrollY > 10);
  onScroll(); addEventListener('scroll', onScroll, { passive: true });
  const burger = $('.burger'), nav = $('.nav');
  if (burger && nav) {
    const close = () => { nav.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); burger.setAttribute('aria-label', 'Open menu'); document.body.style.overflow = ''; };
    burger.addEventListener('click', () => { const o = nav.classList.toggle('open'); burger.setAttribute('aria-expanded', String(o)); burger.setAttribute('aria-label', o ? 'Close menu' : 'Open menu'); document.body.style.overflow = o ? 'hidden' : ''; });
    $$('a', nav).forEach((a) => a.addEventListener('click', close));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  }

  /* Reveal on scroll – never leaves content hidden */
  const rv = $$('.rv'); const show = (el) => el.classList.add('in');
  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { show(e.target); io.unobserve(e.target); } }), { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });
    rv.forEach((el) => io.observe(el));
    let tk = false;
    addEventListener('scroll', () => { if (!tk) { tk = true; requestAnimationFrame(() => { tk = false; rv.forEach((el) => { if (!el.classList.contains('in') && el.getBoundingClientRect().top < innerHeight) show(el); }); }); } }, { passive: true });
  } else rv.forEach(show);
  setTimeout(() => rv.forEach(show), 2500);

  /* Tabs with sliding indicator + arrow keys (?tab=lead opens a tab) */
  $$('[role=tablist]').forEach((list) => {
    const tabs = $$('[role=tab]', list), ind = $('.ind', list);
    const cur = () => tabs.find((x) => x.getAttribute('aria-selected') === 'true');
    const move = (tb) => { if (ind && tb) { ind.style.width = tb.offsetWidth + 'px'; ind.style.transform = `translateX(${tb.offsetLeft}px)`; } };
    const select = (tb, focus) => {
      tabs.forEach((x) => { const on = x === tb; x.setAttribute('aria-selected', String(on)); x.tabIndex = on ? 0 : -1; const p = document.getElementById(x.getAttribute('aria-controls')); if (p) p.hidden = !on; });
      move(tb); if (focus) tb.focus();
    };
    tabs.forEach((tb, i) => {
      tb.addEventListener('click', () => select(tb));
      tb.addEventListener('keydown', (e) => { const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (k) { e.preventDefault(); select(tabs[(i + k + tabs.length) % tabs.length], true); } });
    });
    const want = tabs.find((x) => x.dataset.id === params.get('tab'));
    select(want || cur() || tabs[0]);
    if (want && location.hash) { const t = document.getElementById(location.hash.slice(1)); if (t) setTimeout(() => t.scrollIntoView({ block: 'start' }), 60); }
    addEventListener('resize', () => move(cur())); addEventListener('load', () => move(cur()));
    if (document.fonts) document.fonts.ready.then(() => move(cur()));
  });

  /* Light switch in the hero: click to turn the LED feature lighting on/off */
  const room = $('.room'), sw = room && $('.switch', room);
  if (sw) sw.addEventListener('click', () => { const on = room.classList.toggle('on'); sw.setAttribute('aria-pressed', String(on)); $('[data-sw]', sw).textContent = on ? 'Lights off' : 'Lights on'; });
  // Switch the lights on shortly after load so visitors see the glow (respects reduced motion)
  if (sw && !matchMedia('(prefers-reduced-motion: reduce)').matches) setTimeout(() => { if (!room.classList.contains('on') && sw.getAttribute('aria-pressed') === 'false' && !room.dataset.touched) sw.click(); }, 1200);
  if (sw) sw.addEventListener('pointerdown', () => { room.dataset.touched = '1'; });

  /* Fuse board: each breaker is a service – flip it to read about it */
  const board = $('.board');
  if (board) {
    const mcbs = $$('.mcb', board), out = $('.readout');
    const CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m4 12.5 5 5L20 6.5"/></svg>';
    const flip = (b) => {
      mcbs.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      $('[data-t]', out).textContent = b.dataset.title;
      $('[data-p]', out).textContent = b.dataset.text;
      $('[data-l]', out).innerHTML = b.dataset.points.split('|').map((t) => `<li>${CHECK}<span>${esc(t)}</span></li>`).join('');
      $('[data-n]', out).textContent = `Circuit ${b.dataset.no}`;
      const a = $('[data-a]', out); a.href = `quote.html?service=${encodeURIComponent(b.dataset.key)}`;
      out.classList.remove('flash'); void out.offsetWidth; out.classList.add('flash');
    };
    mcbs.forEach((b) => b.addEventListener('click', () => { flip(b); if (innerWidth < 960) out.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'nearest' }); }));
    if (mcbs[0]) flip(mcbs[0]);
  }

  /* Prefill from links: ?service=leadwork ticks a service, ?issue=… starts the description */
  const svc = params.get('service');
  if (svc) $$(`input[name="service"]`).forEach((r) => { if (r.dataset.key === svc) r.checked = true; });
  const issue = params.get('issue'), det = $('#q-details');
  if (issue && det && !det.value) det.value = issue + ' ';
  const topic = params.get('topic');
  if (topic) $$('input[name="topic"]').forEach((r) => { if (r.value === topic) r.checked = true; });

  /* Forms */
  const rules = {
    name: (v) => v.trim().length >= 2 || 'Please enter your name.',
    email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) || 'Please enter a valid email address.',
    phone: (v) => { const d = v.replace(/\D/g, ''); return (d.length >= 10 && d.length <= 13) || 'Please enter a valid phone number, e.g. 07368 828934.'; },
    postcode: (v) => /^[A-Za-z]{1,2}\d[A-Za-z\d]?\s*\d[A-Za-z]{2}$/.test(v.trim()) || 'Please enter a valid postcode, e.g. E10 6HX.',
    details: (v) => v.trim().length >= 10 || 'Please describe the problem in a few words (10+ characters).',
    message: (v) => v.trim().length >= 5 || 'Please tell us a little more.',
  };
  $$('form[data-send]').forEach((form) => {
    const fields = $$('input, textarea, select', form).filter((el) => rules[el.name] && el.required);
    const check = (el) => { const r = rules[el.name](el.value), box = el.closest('.f'), err = box && $('.err', box), ok = r === true; if (box) box.classList.toggle('bad', !ok); if (err) err.textContent = ok ? '' : r; el.setAttribute('aria-invalid', String(!ok)); return ok; };
    fields.forEach((el) => {
      el.addEventListener('blur', (e) => { if (e.relatedTarget && e.relatedTarget.closest('.form-foot')) return; const bx = el.closest('.f'); if (!el.value.trim() && !(bx && bx.classList.contains('bad'))) return; check(el); });
      el.addEventListener('input', () => { const bx = el.closest('.f'); if (bx && bx.classList.contains('bad')) check(el); });
    });
    const status = $('.status', form), btn = $('button[type=submit]', form);
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (form.elements._honey && form.elements._honey.value) return;
      if (fields.map(check).includes(false)) { status.className = 'status bad'; status.textContent = 'Please fix the highlighted fields and try again.'; const f = $('.f.bad input, .f.bad textarea, .f.bad select', form); if (f) f.focus(); return; }
      const fd = new FormData(form); fd.delete('_honey');
      $$('fieldset[data-multi]', form).forEach((fs) => { const n = fs.dataset.multi, vals = fd.getAll(n); fd.delete(n); if (vals.length) fd.append(n, vals.join(', ')); });
      const t = fd.get('topic') || fd.get('service');
      fd.append('_subject', `${form.dataset.send}${t ? ' (' + String(t).split(',')[0] + ')' : ''} from ${fd.get('name')} – website`);
      fd.append('_template', 'table'); fd.append('_captcha', 'false');
      if (fd.get('email')) fd.append('_replyto', fd.get('email'));
      const first = String(fd.get('name') || '').trim().split(' ')[0];
      btn.disabled = true; form.classList.add('loading');
      try {
        const res = await fetch(`https://formsubmit.co/ajax/${S.email}`, { method: 'POST', headers: { Accept: 'application/json' }, body: fd });
        const j = await res.json().catch(() => ({}));
        if (!res.ok || String(j.success) === 'false') throw new Error('send');
        form.reset(); $$('.f.bad', form).forEach((b) => b.classList.remove('bad'));
        status.className = 'status ok'; status.innerHTML = `<strong>Thank you${first ? ', ' + esc(first) : ''}.</strong> Your message has been sent to ${esc(S.name)}. We’ll be in touch soon. Quicker on WhatsApp? <a href="https://wa.me/${S.whatsapp}" target="_blank" rel="noopener">Message us</a> or call <a href="${S.phoneHref}">${S.phone}</a>.`;
      } catch (err) {
        const body = encodeURIComponent([...new FormData(form)].filter(([k, v]) => !k.startsWith('_') && typeof v === 'string' && v.trim()).map(([k, v]) => `${k}: ${v}`).join('\n'));
        status.className = 'status bad';
        status.innerHTML = `Sorry, that didn’t send. Please <a href="mailto:${S.email}?subject=${encodeURIComponent(form.dataset.send)}&body=${body}">email us</a>, send it on <a href="https://wa.me/${S.whatsapp}?text=${body}" target="_blank" rel="noopener">WhatsApp</a> or call <a href="${S.phoneHref}">${S.phone}</a>.`;
      } finally { btn.disabled = false; form.classList.remove('loading'); status.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' }); }
    });
  });

  /* Cookie notice + year */
  const ck = $('.cookie');
  if (ck) {
    let seen = false; try { seen = localStorage.getItem('sparkybros-cookie-ok') === '1'; } catch (e) {}
    if (!seen) ck.hidden = false;
    $('button', ck).addEventListener('click', () => { ck.hidden = true; try { localStorage.setItem('sparkybros-cookie-ok', '1'); } catch (e) {} });
  }
  $$('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });
})();
