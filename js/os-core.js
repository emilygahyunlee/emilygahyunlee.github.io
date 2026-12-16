/* Shell: shared helpers, start-up screen, router, menu bar, dock, project window, cursor, image viewer.
   Home views live in os-home.js, Work / Story / Contact in os-pages.js, project pages in os-project.js.
   Words and colors of projects live in data.js (SITE). */
(() => {
  const S = window.SITE, P = S.projects;
  const byId = Object.fromEntries(P.map(p => [p.id, p]));
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const view = $('#view'), page = $('#page'), homeEl = $('#home'), body = document.body;
  /* one picture stands for each project: the cut-out shoe, or a photo for the two non-shoe projects */
  const thumb = p => `img/${p.cut ? 'x-' + p.cut : p.pane}.webp`;
  const pic = (p, extra = '') => `<img src="${thumb(p)}" alt="${p.name}" draggable="false" ${p.cut ? '' : 'class="pic"'} ${extra}>`;

  const warm = () => P.forEach(p => { const i = new Image(); i.decoding = 'async'; i.src = thumb(p).replace('img/', 'img/t-'); i.decode && i.decode().catch(() => {}); });
  (window.requestIdleCallback || (f => setTimeout(f, 1500)))(warm);
  const OS = window.OS = { S, P, byId, $, $$, clamp, lerp, still, fine, view, page, homeEl, thumb, pic, pages: {}, vh: 0, view_: 'home', kitHot: '' };

  const measure = () => { OS.vh = view.clientHeight; document.documentElement.style.setProperty('--vh', OS.vh + 'px'); };
  addEventListener('resize', measure);

  const toastEl = $('#toast'); let toastT = 0;
  OS.toast = msg => { toastEl.textContent = msg; toastEl.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove('on'), 2600); };

  /* ---------- mail: every mailto link opens a compose sheet, so writing works even without a mail app ---------- */
  OS.compose = () => {
    let cm = $('#compose');
    if (!cm) {
      cm = document.createElement('div'); cm.id = 'compose'; cm.hidden = true;
      cm.innerHTML = `<form class="cm-card" role="dialog" aria-modal="true" aria-labelledby="cm-t">
        <div class="cm-bar"><button type="button" class="cm-x" aria-label="Close"></button><i></i><i></i><b id="cm-t">New message</b></div>
        <label class="cm-row"><span>To</span><input value="${S.email}" readonly></label>
        <label class="cm-row"><span>Subject</span><input name="su" placeholder="Hi Gahyun" autocomplete="off"></label>
        <textarea name="body" rows="7" placeholder="Write your message"></textarea>
        <div class="cm-act"><button type="button" class="cm-copy">Copy address</button><span></span>
          <button type="button" class="cm-gm">Send with Gmail</button><button type="submit" class="cm-send">Send</button></div>
      </form>`;
      document.body.appendChild(cm);
      const f = $('form', cm), close = () => { cm.hidden = true; };
      const url = () => `mailto:${S.email}?subject=${encodeURIComponent(f.su.value)}&body=${encodeURIComponent(f.body.value)}`;
      f.addEventListener('submit', e => { e.preventDefault(); location.href = url(); OS.toast('Opening your mail app. If nothing opens, use Send with Gmail.'); });
      $('.cm-gm', cm).onclick = () => { window.open(`https://mail.google.com/mail/?view=cm&fs=1&to=${S.email}&su=${encodeURIComponent(f.su.value)}&body=${encodeURIComponent(f.body.value)}`, '_blank', 'noopener'); };
      $('.cm-copy', cm).onclick = () => { (navigator.clipboard ? navigator.clipboard.writeText(S.email) : Promise.reject()).then(() => OS.toast('Email address copied.'), () => OS.toast(S.email)); };
      $('.cm-x', cm).onclick = close;
      cm.addEventListener('pointerdown', e => { if (e.target === cm) close(); });
      addEventListener('keydown', e => { if (e.key === 'Escape' && !cm.hidden) close(); });
    }
    cm.hidden = false; cm.classList.remove('in'); void cm.offsetWidth; cm.classList.add('in');
    setTimeout(() => $('[name=su]', cm).focus({ preventScroll: true }), 60);
  };
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="mailto:"]');
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey) return;
    e.preventDefault(); OS.compose();
  });

  /* ---------- time in any city ---------- */
  OS.CITIES = [['Atlanta', 'America/New_York', 'ATL'], ['San Francisco', 'America/Los_Angeles', 'SF'], ['London', 'Europe/London', 'LDN'], ['Seoul', 'Asia/Seoul', 'SEL']];
  const fmt = {};
  OS.timeIn = zone => {
    fmt[zone] = fmt[zone] || [new Intl.DateTimeFormat('en-US', { timeZone: zone, hour: 'numeric', minute: 'numeric', second: 'numeric', hour12: false }), new Intl.DateTimeFormat('en-US', { timeZone: zone, hour: 'numeric', minute: '2-digit' })];
    const o = {}; fmt[zone][0].formatToParts(new Date()).forEach(x => (o[x.type] = +x.value));
    return { h: o.hour % 24, m: o.minute, s: o.second, text: fmt[zone][1].format(new Date()) };
  };
  const dateFmt = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'short', month: 'short', day: 'numeric' });
  const barTick = () => { $('#barDate').textContent = dateFmt.format(new Date()); $('#barTime').textContent = OS.timeIn('America/New_York').text; };
  barTick(); setInterval(barTick, 10000);

  /* type text into an element with a blinking caret */
  OS.typeIn = (el, text, speed = 40) => {
    if (!el) return () => {};
    if (still) { el.textContent = text; el.classList.add('caret'); return () => {}; }
    el.classList.add('caret'); el.textContent = '';
    let i = 0;
    const t = setInterval(() => { el.textContent = text.slice(0, ++i); if (i >= text.length) clearInterval(t); }, speed);
    return () => { clearInterval(t); el.textContent = text; };
  };

  OS.theme = () => { body.dataset.theme = 'light'; };
  const tod = () => { const h = new Date().getHours(); body.dataset.tod = h >= 5 && h < 10 ? 'morning' : h < 17 && h >= 10 ? 'day' : h >= 17 && h < 20 ? 'evening' : 'night'; };
  tod(); setInterval(tod, 5 * 60 * 1000);

  /* ---------- router: #work #story #contact are pages, a project id opens its window ---------- */
  let teardown = null, back = '';
  function showView(v) {
    teardown && teardown(); teardown = null;
    OS.view_ = v; body.dataset.view = v;
    homeEl.hidden = v !== 'home'; page.hidden = v === 'home';
    page.innerHTML = '';
    view.scrollTop = 0;
    if ($('#win').hidden) $('.dock').classList.remove('away');
    if (v !== 'home') { teardown = OS.pages[v](page) || null; page.classList.remove('in'); void page.offsetWidth; page.classList.add('in'); }
    if (v === 'home' && body.classList.contains('home-seen') && !still) { homeEl.classList.remove('back'); void homeEl.offsetWidth; homeEl.classList.add('back'); }
    if (v !== 'home' && !body.classList.contains('home-seen')) body.classList.add('home-seen');
    OS.home.wake(v === 'home');
    $$('[data-menu]').forEach(a => a.toggleAttribute('aria-current', a.dataset.menu === v));
    $$('.sw [data-view-go]').forEach(b => b.setAttribute('aria-pressed', (v === 'work') === (b.dataset.viewGo === 'work')));
    swThumb();
    $$('.dk').forEach(d => d.classList.toggle('run', d.dataset.k === v));
    document.title = (v === 'home' ? '' : v[0].toUpperCase() + v.slice(1) + ', ') + 'Gahyun Lee' + (v === 'home' ? ', Industrial Designer' : '');
    OS.theme();
  }
  function route() {
    const id = decodeURIComponent(location.hash.slice(1)).split('-')[0];
    OS.ql && OS.ql.hide(true); OS.dial && OS.dial.close();
    if (byId[id]) return openWin(byId[id]);
    closeWin();
    back = id;
    const v = ['work', 'story', 'contact'].includes(id) ? id : 'home';
    if (v !== OS.view_ || !homeEl.dataset.ready) showView(v);
  }
  OS.go = hash => { if (location.hash === '#' + hash) route(); else location.hash = hash; };
  OS.open = id => OS.go(id);

  /* ---------- project window ---------- */
  const win = $('#win'), wbody = $('.win-body', win), dock = $('.dock');
  let winId = '', winDown = null, lastXY = [innerWidth / 2, innerHeight * .6];
  let srcEl = null;
  addEventListener('pointerdown', e => { lastXY = [e.clientX, e.clientY]; srcEl = e.target.closest ? e.target.closest('.ico[data-id] .obj, [data-open] img, [data-open], a.af .af3, .show figure, .ql-pic, .dk') : null; }, true);
  const rectOf = () => {
    const el = srcEl && srcEl.isConnected ? srcEl : null, r = el && el.getBoundingClientRect();
    return r && r.width > 4 ? r : { left: lastXY[0] - 24, top: lastXY[1] - 24, width: 48, height: 48 };
  };
  const winAnim = (from, open) => {
    const to = win.getBoundingClientRect();
    const s = Math.max(from.width / to.width, from.height / to.height, .04);
    const tx = from.left + from.width / 2 - (to.left + to.width / 2), ty = from.top + from.height / 2 - (to.top + to.height / 2);
    const small = { transform: `translate(${tx}px,${ty}px) scale(${s})`, opacity: 0, borderRadius: '48px' }, big = { transform: 'none', opacity: 1, borderRadius: '16px' };
    return win.animate(open ? [small, big] : [big, small], { duration: open ? 560 : 380, easing: open ? 'cubic-bezier(.2,.9,.22,1)' : 'cubic-bezier(.5,0,.75,0)' });
  };
  function openWin(p) {
    const fresh = win.hidden;
    $('.win-title', win).innerHTML = `${p.name}<span>${p.kind}</span>`;
    if (fresh) {
      win.classList.remove('out'); win.hidden = false; body.classList.add('win-open');
      win.style.animation = 'none';
      if (!still) { win._from = rectOf(); winAnim(win._from, true); }
    }
    if (winId !== p.id) {
      winDown && winDown(); wbody.scrollTop = 0;
      winDown = OS.project(p, wbody) || null;
      wbody.focus({ preventScroll: true });
    }
    winId = p.id;
    dock.classList.add('away'); OS.home.wake(false); OS.theme();
    document.title = p.name + ', Gahyun Lee';
  }
  function closeWin() {
    if (win.hidden) return;
    dock.classList.remove('away'); body.classList.remove('win-open');
    const done = () => { win.hidden = true; winDown && winDown(); winDown = null; wbody.innerHTML = ''; winId = ''; OS.theme(); };
    if (still) return done(), OS.home.wake(OS.view_ === 'home');
    /* shrink back into its icon if that icon is on screen, else into where it came from */
    const ic = OS.view_ === 'home' && $(`.ico[data-id="${winId}"] .obj`), ir = ic && ic.getBoundingClientRect();
    const a = winAnim(ir && ir.width > 4 ? ir : (win._from || rectOf()), false);
    a.onfinish = done;
    OS.home.wake(OS.view_ === 'home');
  }
  const leaveWin = () => OS.go(back || 'top');
  $('.l-close', win).onclick = $('.l-min', win).onclick = leaveWin;
  $('.l-full', win).onclick = () => win.classList.toggle('full');
  const step = d => { const i = P.findIndex(p => p.id === winId); OS.go(P[(i + d + P.length) % P.length].id); };
  $('.w-prev', win).onclick = () => step(-1);
  $('.w-next', win).onclick = () => step(1);

  /* ---------- menu bar ---------- */
  $('[data-menu="work"]').addEventListener('click', () => OS.dial.toggle());
  $$('.sw [data-view-go]').forEach(b => b.addEventListener('click', () => { location.hash = b.dataset.viewGo === 'home' ? '#top' : '#work'; }));
  function swThumb() {
    const sw = $('.sw'); if (!sw) return;
    const on = $('[aria-pressed="true"]', sw); if (!on) return;
    sw.style.setProperty('--tx', on.offsetLeft + 'px'); sw.style.setProperty('--tw', on.offsetWidth + 'px');
    requestAnimationFrame(() => sw.classList.add('ready'));
  }
  addEventListener('resize', () => { $('.sw') && $('.sw').classList.remove('ready'); swThumb(); });
  document.fonts && document.fonts.ready.then(swThumb);
  OS.lens = () => {};

  /* ---------- dock: icons drawn in the macOS manner, none of them a real brand mark ---------- */
  let gid = 0;
  const tile = (a, b, glyph, opt = {}) => {
    const k = 'i' + (gid++);
    return `<svg class="ic" viewBox="0 0 64 64" aria-hidden="true"><defs>
      <linearGradient id="${k}a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>
      <linearGradient id="${k}h" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/></linearGradient>
      <filter id="${k}s" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="1.4" stdDeviation="1.2" flood-opacity=".28"/></filter></defs>
      <rect x="4" y="4" width="56" height="56" rx="13.5" fill="url(#${k}a)"/>
      <g filter="url(#${k}s)">${glyph}</g>
      <rect x="4" y="4" width="56" height="56" rx="13.5" fill="url(#${k}h)"/>
      <rect x="4.5" y="4.5" width="55" height="55" rx="13" fill="none" stroke="#fff" stroke-opacity="${opt.rim || .35}"/></svg>`;
  };
  const FOLDER = `<svg class="ic" viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="fdA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7cc4ff"/><stop offset="1" stop-color="#2f8cf0"/></linearGradient><linearGradient id="fdB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfe3ff"/><stop offset="1" stop-color="#6ab8ff"/></linearGradient></defs>
    <path d="M6 16a4 4 0 0 1 4-4h14l4 4h26a4 4 0 0 1 4 4v28a4 4 0 0 1-4 4H10a4 4 0 0 1-4-4z" fill="url(#fdA)"/><path d="M6 24a4 4 0 0 1 4-4h44a4 4 0 0 1 4 4v24a5 5 0 0 1-5 5H11a5 5 0 0 1-5-5z" fill="url(#fdB)"/><path d="M7 24.6a3.400 3.400 0 0 1 3.400-3.400h43.200a3.400 3.400 0 0 1 3.400 3.400" stroke="#fff" stroke-opacity=".8" fill="none"/>
    <path d="M24 33h16M24 38h11" stroke="#2f8cf0" stroke-opacity=".45" stroke-width="2.400" stroke-linecap="round"/></svg>`;
  const DOCK = [
    { k: 'work', label: 'Work', go: 'work', svg: FOLDER },
    { k: 'ai', label: 'Illustrator', tool: 1, svg: tile('#fff8ef', '#ffe3c4', '<path d="M32 13l9 15-6 19h-6l-6-19z" fill="#ff8a2a"/><path d="M32 13v17" stroke="#fff" stroke-width="2"/><circle cx="32" cy="31" r="2.600" fill="#fff"/><path d="M14 50c8-10 28-10 36 0" fill="none" stroke="#ff4fa3" stroke-width="2.400" stroke-linecap="round"/><circle cx="14" cy="50" r="3" fill="#fff" stroke="#ff4fa3" stroke-width="2"/><circle cx="50" cy="50" r="3" fill="#fff" stroke="#ff4fa3" stroke-width="2"/>') },
    { k: 'ps', label: 'Photoshop', tool: 1, svg: tile('#7fd8ff', '#1f7ff0', '<path d="M32 15l17 8.500-17 8.500-17-8.500z" fill="#fff"/><path d="M15 32l17 8.500 17-8.500" fill="none" stroke="#fff" stroke-opacity=".85" stroke-width="3" stroke-linejoin="round"/><path d="M15 40l17 8.500 17-8.500" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="3" stroke-linejoin="round"/>') },
    { k: 'rh', label: 'Rhino', tool: 1, svg: tile('#5a5b62', '#16161a', '<path d="M32 13l17 9.500v19L32 51l-17-9.500v-19z" fill="none" stroke="#e8eaef" stroke-width="2.200" stroke-linejoin="round"/><path d="M32 32l17-9.500M32 32v19M32 32l-17-9.500" stroke="#e8eaef" stroke-width="2.200"/><path d="M23.500 17.300L40.500 27M40.500 17.300L23.500 27" stroke="#9aa0ad" stroke-width="1.200" stroke-dasharray="2 2"/>', { rim: .2 }) },
    { k: 'story', label: 'Story', go: 'story', svg: tile('#ffffff', '#eceff6', '<defs><radialGradient id="orbG" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".3" stop-color="#ff7ac0"/><stop offset=".7" stop-color="#6b5cff"/><stop offset="1" stop-color="#35c8ff"/></radialGradient></defs><circle cx="32" cy="32" r="17" fill="url(#orbG)"/><ellipse cx="26" cy="24" rx="6" ry="3.500" fill="#fff" opacity=".7" transform="rotate(-25 26 24)"/>') },
    { k: 'contact', label: 'Contact', go: 'contact', svg: tile('#8f8bff', '#4b46e5', '<path d="M15 30c0-8 7.600-13 17-13s17 5 17 13-7.600 13-17 13c-2.200 0-4.300-.3-6.200-.8L18 46l2-6.500C16.800 37.200 15 33.800 15 30z" fill="#c6ff4d"/><circle cx="25" cy="30" r="2.200" fill="#2d2a8a"/><circle cx="32" cy="30" r="2.200" fill="#2d2a8a"/><circle cx="39" cy="30" r="2.200" fill="#2d2a8a"/>') },
    { k: 'in', label: 'LinkedIn', link: 'linkedin', svg: tile('#5d7cff', '#2236b8', '<rect x="14" y="18" width="36" height="28" rx="5" fill="#fff"/><circle cx="25" cy="29" r="4.500" fill="#2236b8"/><path d="M18.500 41c1.200-4 11.800-4 13 0" fill="#2236b8"/><path d="M36 27h9M36 32h9M36 37h6" stroke="#2236b8" stroke-width="2.400" stroke-linecap="round"/>') },
    { k: 'ig', label: 'Instagram', link: 'instagram', svg: tile('#ffb56b', '#e0328a', '<circle cx="32" cy="32" r="12.500" fill="none" stroke="#fff" stroke-width="3.400"/><circle cx="32" cy="32" r="5" fill="#fff"/><circle cx="45" cy="19.5" r="2.600" fill="#fff"/>') },
    null,
    { k: 'bin', label: 'Trash', svg: `<svg class="ic" viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="binA" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e7e9ee" stop-opacity=".9"/><stop offset=".5" stop-color="#fff" stop-opacity=".75"/><stop offset="1" stop-color="#d5d8df" stop-opacity=".9"/></linearGradient></defs><ellipse cx="32" cy="14" rx="18" ry="4" fill="#d9dce3" stroke="#a7acb7"/><path d="M14 15l3.500 37a4 4 0 0 0 4 3.600h21a4 4 0 0 0 4-3.600L50 15c-4 2.500-32 2.500-36 0z" fill="url(#binA)" stroke="#a7acb7"/><path d="M22 22l2 29M32 23v29M42 22l-2 29M17 30c10 2 20 2 30 0M18 41c9 2 19 2 28 0" stroke="#a7acb7" stroke-opacity=".7" fill="none"/></svg>` }
  ];
  dock.innerHTML = DOCK.map(d => !d ? '<hr>' : d.link && S.links[d.link]
    ? `<a class="dk" data-k="${d.k}" href="${S.links[d.link]}" target="_blank" rel="noopener" aria-label="${d.label}">${d.svg}<em>${d.label}</em></a>`
    : `<button type="button" class="dk" data-k="${d.k}" aria-label="${d.label}">${d.svg}<em>${d.label}</em></button>`).join('');
  dock.addEventListener('click', e => {
    const b = e.target.closest('.dk'); if (!b) return;
    const d = DOCK.find(x => x && x.k === b.dataset.k);
    b.classList.remove('hop'); void b.offsetWidth; b.classList.add('hop');
    if (d.go) return setTimeout(() => OS.go(d.go), 220);
    if (d.tool) { OS.kitHot = d.label; return setTimeout(() => { OS.go('story'); OS.pages.story.toKit && OS.pages.story.toKit(); }, 220); }
    if (d.link) { if (!S.links[d.link]) OS.toast(`${d.label} is coming soon.`); return; }
    OS.toast('Trash is empty. Rejected sketches get recycled into the next idea.');
  });
  if (fine && !still) {
    dock.addEventListener('pointermove', e => $$('.dk', dock).forEach(d => {
      const r = d.getBoundingClientRect(), dist = Math.abs(e.clientX - (r.left + r.width / 2));
      d.style.setProperty('--s', (1 + .5 * Math.max(0, 1 - dist / 120)).toFixed(3));
    }));
    dock.addEventListener('pointerleave', () => $$('.dk', dock).forEach(d => d.style.setProperty('--s', 1)));
  }

  /* ---------- cursor ---------- */
  const cur = $('#cur'), curB = $('b', cur), curL = $('#curW'), curW = $('em', curL), wall = $('.wall');
  if (fine) {
    document.documentElement.classList.add('has-cur');
    let x = -99, y = -99, cx = x, cy = y, shown = false;
    addEventListener('pointermove', e => {
      x = e.clientX; y = e.clientY;
      if (!shown) { shown = true; cx = x; cy = y; }
      cur.classList.add('on'); curL.classList.add('on');
      const t = e.target.closest ? e.target.closest('[data-cur],a,button,[role="button"]') : null;
      const word = t && t.dataset.cur || '';
      cur.classList.toggle('word', !!word); cur.classList.toggle('link', !!t && !word); curL.classList.toggle('word', !!word);
      if (curW.textContent !== word && word) curW.textContent = word;
      if (!still) { wall.style.setProperty('--wx', (x / innerWidth - .5).toFixed(3)); wall.style.setProperty('--wy', (y / innerHeight - .5).toFixed(3)); }
    }, { passive: true });
    addEventListener('pointerdown', () => cur.classList.add('down'));
    addEventListener('pointerup', () => cur.classList.remove('down'));
    document.documentElement.addEventListener('pointerleave', () => { cur.classList.remove('on'); curL.classList.remove('on'); });
    (function loop() { cx = lerp(cx, x, .3); cy = lerp(cy, y, .3); cur.style.transform = curL.style.transform = `translate(${cx}px,${cy}px)`; requestAnimationFrame(loop); })();
  }

  /* ---------- neon trail across the desktop wallpaper ---------- */
  const cv = $('#trail'), ctx = cv.getContext('2d');
  let pts = [], trailOn = false, raf = 0;
  const LIFE = 480;
  const fit = () => { const k = Math.min(devicePixelRatio || 1, 2); cv.width = innerWidth * k; cv.height = innerHeight * k; ctx.setTransform(k, 0, 0, k, 0, 0); };
  OS.trail = on => { trailOn = on && fine && !still; };
  function draw() {
    const now = performance.now();
    pts = pts.filter(p => now - p.t < LIFE);
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    ctx.lineCap = ctx.lineJoin = 'round';
    for (let i = 1; i < pts.length; i++) {
      const a = 1 - (now - pts[i].t) / LIFE, p0 = pts[i - 1], p1 = pts[i];
      ctx.beginPath(); ctx.moveTo(p0.x, p0.y); ctx.lineTo(p1.x, p1.y);
      ctx.strokeStyle = `rgba(30,30,44,${(a * a * .28).toFixed(3)})`; ctx.lineWidth = .8 + 2 * a; ctx.stroke();
      ctx.strokeStyle = `rgba(255,255,255,${(a * a * .5).toFixed(3)})`; ctx.lineWidth = .6 + .9 * a; ctx.stroke();
    }
    raf = pts.length ? requestAnimationFrame(draw) : 0;
  }
  addEventListener('pointermove', e => {
    if (!trailOn || e.clientY < OS.barH() || OS.selecting) return;
    const t = performance.now();
    pts.push({ x: e.clientX, y: e.clientY, t, h: (t / 14) % 360 });
    if (!raf) raf = requestAnimationFrame(draw);
  }, { passive: true });
  OS.barH = () => view.getBoundingClientRect().top;
  addEventListener('resize', fit); fit();

  /* ---------- image viewer: click to enlarge, click again to magnify. Saving is discouraged. ---------- */
  const lb = $('#lb'), lbImg = $('img', lb);
  let zoomed = false;
  const lbClose = () => { lb.hidden = true; zoomed = false; lbImg.style.transform = ''; };
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-zoom]'); if (!t) return;
    lbImg.src = t.dataset.zoom || t.currentSrc || t.src; lbImg.alt = t.alt || ''; lb.hidden = false;
  });
  lbImg.dataset.cur = 'Zoom';
  lbImg.addEventListener('click', e => {
    e.stopPropagation(); zoomed = !zoomed;
    const r = lbImg.getBoundingClientRect();
    lbImg.style.transformOrigin = `${(e.clientX - r.left) / r.width * 100}% ${(e.clientY - r.top) / r.height * 100}%`;
    lbImg.style.transform = zoomed ? 'scale(2.2)' : '';
  });
  lb.addEventListener('click', lbClose);
  ['contextmenu', 'dragstart'].forEach(ev => document.addEventListener(ev, e => { if (e.target.closest('img,video,canvas,.ico,.tile,.fd')) e.preventDefault(); }));
  addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (!lb.hidden) lbClose(); else if (OS.dial.isOpen()) OS.dial.close(); else if (!win.hidden) leaveWin(); else OS.ql.hide(true);
  });

  /* ---------- start-up: the logo and the icons take turns while a bar fills ---------- */
  function boot(done) {
    const el = $('#boot'), face = $('.boot-face', el), bar = $('.boot-bar b', el);
    const T = still ? 300 : 1150;
    const frames = ['<b>gahyun lee<sup>TM</sup></b>', ...P.filter(p => p.cut).map(p => `<img src="img/x-${p.cut}.webp" alt="">`), DOCK[0].svg, DOCK[4].svg, DOCK[2].svg];
    let i = 0;
    const show = () => { face.innerHTML = i % 2 === 0 ? frames[0] : frames[1 + ((i - 1) / 2) % (frames.length - 1)]; i++; };
    show();
    const tick = setInterval(show, 135);
    requestAnimationFrame(() => requestAnimationFrame(() => (bar.style.width = '100%')));
    setTimeout(() => { clearInterval(tick); face.innerHTML = frames[0]; }, T - 200);
    setTimeout(() => { el.classList.add('done'); document.body.classList.remove('booting'); done(); setTimeout(() => el.remove(), 600); }, T);
  }

  OS.start = () => {
    measure();
    OS.home.init();
    addEventListener('hashchange', route);
    route(); homeEl.dataset.ready = '1';
    requestAnimationFrame(() => OS.lens());
    document.fonts && document.fonts.ready.then(() => OS.lens());
    boot(() => OS.lens());
  };
})();
