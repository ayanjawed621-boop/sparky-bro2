/* Sparky Bros Electrical – scripted chat assistant (no AI service, no data leaves the page). */
(function () {
  'use strict';
  const S = window.SITE || {};
  const css = `
.lt-btn{position:fixed;right:18px;bottom:18px;z-index:70;display:flex;align-items:center;gap:10px;padding:12px 18px 12px 12px;border:0;border-radius:999px;background:#0f1724;color:#fff;font:600 .95rem 'Inter',system-ui,sans-serif;cursor:pointer;box-shadow:0 14px 30px -12px rgba(15,23,36,.7);transition:transform .35s cubic-bezier(.22,.7,.2,1),background .3s}
.lt-btn:hover{transform:translateY(-3px);box-shadow:0 0 26px rgba(255,210,63,.6)}.lt-btn i{width:34px;height:34px;border-radius:50%;background:#ffd23f;display:grid;place-items:center;font-style:normal;font-size:1.1rem}
.lt-box{position:fixed;right:18px;bottom:86px;z-index:80;width:min(370px,calc(100vw - 24px));height:min(520px,calc(100vh - 120px));display:flex;flex-direction:column;background:#f5f6f8;border-radius:12px;overflow:hidden;box-shadow:0 30px 60px -20px rgba(15,23,36,.6);transform-origin:bottom right;animation:ltIn .35s cubic-bezier(.22,.7,.2,1)}
@keyframes ltIn{from{opacity:0;transform:scale(.9) translateY(10px)}to{opacity:1;transform:none}}
.lt-head{display:flex;align-items:center;gap:10px;padding:14px 16px;background:#0f1724;color:#fff}.lt-head b{font:400 1.2rem 'Sora',system-ui,sans-serif;display:block}.lt-head small{color:#ffd23f;font-size:.78rem}
.lt-head button{margin-left:auto;background:transparent;border:0;color:#fff;font-size:1.5rem;cursor:pointer;width:36px;height:36px;border-radius:50%}.lt-head button:hover{background:rgba(255,255,255,.12)}
.lt-log{flex:1;overflow-y:auto;padding:16px;display:flex;flex-direction:column;gap:10px}
.lt-msg{max-width:86%;padding:10px 14px;border-radius:12px;font:.93rem/1.5 'Inter',system-ui,sans-serif;white-space:pre-line;animation:ltIn .3s ease}
.lt-bot{background:#fff;color:#1b2229;border:1px solid #e3e6ec;border-bottom-left-radius:4px;align-self:flex-start}.lt-bot a{color:#7a4a1d;font-weight:600}
.lt-me{background:#0f1724;color:#fff;border-bottom-right-radius:4px;align-self:flex-end}
.lt-chips{display:flex;flex-wrap:wrap;gap:6px}.lt-chips button{border:1px solid #0f1724;background:#fff;color:#0f1724;border-radius:999px;padding:6px 12px;font:500 .84rem 'Inter',system-ui,sans-serif;cursor:pointer;transition:background .25s,color .25s}.lt-chips button:hover{background:#0f1724;color:#fff}
.lt-form{display:flex;gap:8px;padding:12px;border-top:1px solid #e3e6ec;background:#fff}.lt-form input{flex:1;min-width:0;border:2px solid #e3e6ec;border-radius:8px;padding:10px 12px;font:inherit}.lt-form input:focus{outline:0;border-color:#0f1724}
.lt-form button{border:0;background:#f2b800;color:#111827;border-radius:8px;padding:0 14px;font-weight:600;cursor:pointer}
.lt-typing{display:inline-flex;gap:4px}.lt-typing span{width:6px;height:6px;border-radius:50%;background:#8b949c;animation:ltDot 1s infinite}.lt-typing span:nth-child(2){animation-delay:.15s}.lt-typing span:nth-child(3){animation-delay:.3s}
@keyframes ltDot{0%,100%{opacity:.3}50%{opacity:1}}
@media(max-width:640px){.lt-btn{bottom:86px;right:12px;padding:10px}.lt-btn span{display:none}.lt-box{right:12px;bottom:146px;height:min(480px,calc(100vh - 170px))}}
@media(prefers-reduced-motion:reduce){.lt-box,.lt-msg{animation:none}}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  const btn = document.createElement('button');
  btn.className = 'lt-btn'; btn.type = 'button'; btn.setAttribute('aria-label', 'Chat with Sparky Bros Electrical'); btn.setAttribute('aria-expanded', 'false');
  btn.innerHTML = '<i aria-hidden="true">⚡</i><span>Ask a sparky</span>';
  document.body.appendChild(btn);
  let box, log, input, started = false;

  const tel = () => `<a href="${S.phoneHref}">${S.phone}</a>`;
  const mail = () => `<a href="mailto:${S.email}">${S.email}</a>`;
  const wa = () => `<a href="https://wa.me/${S.whatsapp}?text=${encodeURIComponent('Hi Sparky Bros! I’d like a quote for ')}" target="_blank" rel="noopener">WhatsApp</a>`;
  const MAIN = ['Get a quote', 'Services', 'EICR / landlords', 'Areas', 'Contact'];
  const MAP = { 'Get a quote': 'quote', 'Services': 'services', 'EICR / landlords': 'eicr', 'Areas': 'area', 'Contact': 'contact', 'Rewires': 'rewire', 'Fuse boards': 'consumer unit', 'Lighting': 'lighting', 'Fault finding': 'fault' };
  const intents = [
    { re: /urgent|emergenc|no power|power cut|sparking|burning|smell|shock|asap|today/i, run: () => say(`If you can smell burning, see sparks or anything is hot to touch, switch off at the fuse board if it’s safe to do so, and call ${tel()}. In a real emergency, or if you smell gas, call 999 or the gas emergency line on 0800 111 999.`).then(() => chips(['Fault finding', 'Contact'])) },
    { re: /fault|trip|rcd|keeps going off|flicker|not working|dead socket/i, run: () => say(`Fault finding is one of our regular jobs: tripping RCDs, dead sockets, flickering lights. Message us on ${wa()} with what’s happening, or call ${tel()}.`).then(() => chips(['Get a quote', 'Fuse boards'])) },
    { re: /eicr|landlord|rental|tenant|letting|condition report|safety cert|certificate|inspection|test/i, run: () => say(`We carry out EICRs (Electrical Installation Condition Reports) for homeowners and landlords. In England, private landlords need one at least every 5 years. <a href="services.html?tab=safety">Safety &amp; testing</a>`).then(() => chips(['Get a quote', 'Contact'])) },
    { re: /rewire|re-wire|old wiring|rubber|renovat/i, run: () => say(`We do full and partial rewires, including renovations. <a href="services.html?tab=home#rewires">Rewires</a>`).then(() => chips(['Get a quote', 'Fuse boards'])) },
    { re: /consumer unit|fuse ?box|fuse ?board|breaker|upgrade/i, run: () => say(`Old fuse box? We upgrade consumer units to modern boards with RCD protection. <a href="services.html?tab=home#consumer-units">Consumer units</a>`).then(() => chips(['Get a quote', 'EICR / landlords'])) },
    { re: /light|led|spot|downlight|chandelier|feature|garden light/i, run: () => say(`From new sockets and downlights to custom LED feature lighting, like the geometric backlit design we fitted in Tottenham. <a href="services.html?tab=lighting">Lighting</a>`).then(() => chips(['Get a quote', 'Services'])) },
    { re: /smoke|heat alarm|fire alarm|detector|carbon/i, run: () => say(`We install hard-wired mains smoke and heat alarms, including on a dedicated circuit. <a href="services.html?tab=safety#alarms">Alarms</a>`).then(() => chips(['Get a quote', 'Contact'])) },
    { re: /three|3 ?phase|commercial|shop|office|business|industrial/i, run: () => say(`We handle three-phase as well as single-phase installs. Tell us about the premises on the <a href="quote.html?service=three-phase">quote form</a>.`).then(() => chips(['Get a quote', 'Contact'])) },
    { re: /socket|switch|cooker|shower|ev|charger|appliance|extractor|outdoor/i, run: () => say(`Sockets, switches, lighting and appliance installs are everyday jobs for us. <a href="quote.html">Get a quote</a>`).then(() => chips(MAIN)) },
    { re: /qualif|insur|certif|niceic|napit|part p|registered|trust|review/i, run: () => say(`We’re fully qualified and insured. Ask us about certification for your job when you get in touch, and we’ll talk you through the paperwork.`).then(() => chips(MAIN)) },
    { re: /quote|price|cost|how much|estimate|£|free/i, run: () => say(`Quotes are free. Use our <a href="quote.html">quote form</a>, or send photos on ${wa()}.`).then(() => chips(['Services', 'Areas'])) },
    { re: /area|where|cover|london|essex|leyton|walthamstow|stratford|hackney|tottenham|ilford|romford|location/i, run: () => say(`We’re based in Leyton, E10, and cover all of London and Essex. <a href="contact.html#areas">Areas</a>`).then(() => chips(MAIN)) },
    { re: /service|what do you do|offer|help with/i, run: () => say(`Rewires, EICRs, fault finding, consumer unit upgrades, lighting, smoke alarms, three-phase work and general electrical maintenance. <a href="services.html">All services</a>`).then(() => chips(['Rewires', 'Fuse boards', 'Lighting'])) },
    { re: /contact|phone|call|number|email|mail|whatsapp|text|message|hours|open/i, run: () => say(`📞 ${tel()}\n💬 ${wa()}\n✉️ ${mail()}`).then(() => chips(MAIN)) },
    { re: /^(hi|hello|hey|hiya|alright|good (morning|afternoon|evening))\b/i, run: () => say('Hi! What electrical job can we help with?').then(() => chips(MAIN)) },
    { re: /thank|cheers|ta\b|great|perfect/i, run: () => say('No problem. Speak soon! ⚡').then(() => chips(MAIN)) },
  ];
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  async function say(html, ms = 550) {
    const t = document.createElement('div'); t.className = 'lt-msg lt-bot'; t.innerHTML = '<span class="lt-typing"><span></span><span></span><span></span></span>';
    log.appendChild(t); log.scrollTop = log.scrollHeight; await wait(ms); t.innerHTML = html; log.scrollTop = log.scrollHeight;
  }
  function me(text) { const m = document.createElement('div'); m.className = 'lt-msg lt-me'; m.textContent = text; log.appendChild(m); log.scrollTop = log.scrollHeight; }
  function chips(list) {
    const c = document.createElement('div'); c.className = 'lt-chips';
    list.forEach((l) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = l; b.addEventListener('click', () => { c.remove(); me(l); handle(MAP[l] || l); }); c.appendChild(b); });
    log.appendChild(c); log.scrollTop = log.scrollHeight;
  }
  async function handle(q) {
    const hit = intents.find((i) => i.re.test(q));
    if (hit) return hit.run();
    await say(`I’m not sure about that one, but the team will know. Call ${tel()} or email ${mail()}.`); chips(MAIN);
  }
  function open() {
    if (!box) {
      box = document.createElement('div'); box.className = 'lt-box'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Chat with Sparky Bros Electrical');
      box.innerHTML = '<div class="lt-head"><div><b>Sparky Bros</b><small>Electricians · London &amp; Essex</small></div><button type="button" aria-label="Close chat">×</button></div><div class="lt-log" aria-live="polite"></div><form class="lt-form"><label class="sr" for="lt-in" style="position:absolute;left:-999px">Your message</label><input id="lt-in" autocomplete="off" placeholder="Ask about rewires, EICRs, quotes…"><button type="submit">Send</button></form>';
      document.body.appendChild(box); log = box.querySelector('.lt-log'); input = box.querySelector('#lt-in');
      box.querySelector('.lt-head button').addEventListener('click', close);
      box.querySelector('form').addEventListener('submit', (e) => { e.preventDefault(); const v = input.value.trim(); if (!v) return; input.value = ''; log.querySelectorAll('.lt-chips').forEach((c) => c.remove()); me(v); handle(v); });
    }
    box.hidden = false; btn.setAttribute('aria-expanded', 'true'); input.focus();
    if (!started) { started = true; say('Hi! Welcome to <strong>Sparky Bros Electrical</strong>. Ask about rewires, EICRs, fault finding, lighting or a free quote.', 300).then(() => chips(MAIN)); }
  }
  function close() { box.hidden = true; btn.setAttribute('aria-expanded', 'false'); btn.focus(); }
  btn.addEventListener('click', () => (box && !box.hidden ? close() : open()));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && box && !box.hidden) close(); });
})();
