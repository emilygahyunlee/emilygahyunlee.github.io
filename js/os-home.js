/* Home: the desktop. Files and folders on a translucent wallpaper: hover previews, double-click opens,
   drag moves, drag on empty space selects (long-press first on a phone).
   Below it: the world clock. Also here: the Work dial that opens from the menu bar. */
(() => {
  const { S, P, byId, $, $$, clamp, lerp, still, fine, view, homeEl, pic } = OS;
  const N = P.length;
  let awake = false;
  const phone = () => view.clientWidth < 761;

  /* where things sit on the desktop: [x %, y %, width at 1440px, tilt]. Phones use MSPOT. */
  const SPOT = { aplomb: [13, 22, 168, -8], ukki: [37, 13, 168, 4], marrow: [85, 36, 100, 6], alias: [79, 68, 168, -5], interval: [22, 66, 168, 7], realneon: [93, 53, 112, -4], resonance: [6, 44, 76, 5] };
  const MSPOT = { aplomb: [20, 32], marrow: [50, 31], alias: [80, 33], interval: [20, 46], ukki: [50, 45], realneon: [80, 46], resonance: [20, 60] };
  const FOLDER = [['work', 'Work', '#3b9bff', 63, 13, 50, 60], ['story', 'Story', '#ff6fb0', 9, 84, 80, 60], ['contact', 'Contact', '#8fd400', 91, 84, 20, 73]];
  const START = ['marrow', 'ukki', 'interval'];
  const MAILPOS = { d: [30, 83], m: [80, 73] };
  const GLYPH = { work: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2"><path d="M4 9h16v10H4zM9 9V6h6v3"/></svg>', story: '<svg viewBox="0 0 24 24" fill="#fff"><circle cx="12" cy="12" r="8"/></svg>', contact: '<svg viewBox="0 0 24 24" fill="#fff"><path d="M4 11c0-4 3.600-6.500 8-6.500s8 2.500 8 6.500-3.600 6.500-8 6.500c-1 0-2-.1-2.900-.4L5 19l1-3.300C4.700 14.600 4 12.900 4 11z"/></svg>' };
  const MAIL = `<svg viewBox="0 0 64 47" aria-hidden="true"><defs><linearGradient id="mlA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fdfdff" stop-opacity=".95"/><stop offset="1" stop-color="#dfe3ee" stop-opacity=".88"/></linearGradient></defs>
    <rect x="2" y="3" width="60" height="42" rx="9" fill="url(#mlA)" stroke="#fff"/><path d="M6 10l23.4 17a4.400 4.400 0 0 0 5.200 0L58 10" fill="none" stroke="#7c86a0" stroke-width="2.4" stroke-linecap="round"/><path d="M7 41l16-13M57 41L41 28" fill="none" stroke="#aeb6c8" stroke-width="1.8" stroke-linecap="round"/></svg>`;

  /* ================= build ================= */
  function init() {
    const letters = 'gahyun lee'.split('').map((c, i) => c === ' ' ? '<span style="width:.22em"></span>' : `<span style="--i:${i}">${c}</span>`).join('');
    homeEl.innerHTML = `
      <section class="desk">
        <div class="hero"><h1 aria-label="Gahyun Lee">${letters}<sup>TM</sup></h1><p>I design shoes, starting with the person in them.</p></div>
        ${P.filter(p => SPOT[p.id] && p.desk !== false).map((p, i) => `<button type="button" class="ico${p.cut ? '' : ' pic'}" data-id="${p.id}" data-cur="Preview" style="--i:${i}"><span class="obj">${pic(p)}</span><b>${p.name}</b></button>`).join('')}
        ${FOLDER.map((f, i) => `<button type="button" class="ico dir" data-go="${f[0]}" data-cur="Open" style="--w:92;--c:${f[2]};--i:${N + i}"><span class="obj"><span class="fold"><i>${GLYPH[f[0]]}</i></span></span><b>${f[1]}</b></button>`).join('')}
        <a class="ico dir mail" href="mailto:${S.email}" data-cur="Write" style="--w:92;--i:${N + 3}"><span class="obj">${MAIL}</span><b>Email</b></a>
        <section class="mlist" aria-label="Work">
          <h2>Work</h2>
          <ol>${P.map((p, i) => `<li><button type="button" data-open="${p.id}"><i>${String(i + 1).padStart(2, '0')}</i><span class="mth">${p.cut ? `<img src="img/t-x-${p.cut}.webp" alt="" loading="lazy" draggable="false">` : `<img src="img/t-${p.pane}.webp" alt="" loading="lazy" draggable="false" class="cov">`}</span><span class="mtx"><b>${p.name}</b><small>${p.kind}</small></span></button></li>`).join('')}</ol>
          <nav class="mlinks" aria-label="More"><a href="#story">Story</a><a href="#contact">Contact</a><a href="mailto:${S.email}">Email</a></nav>
        </section>
        <div class="note glass" data-cur="Drag"><b>Open to work</b><span>Looking for 2027 footwear and industrial design internships. Always happy to talk — <a href="mailto:${S.email}">say hi</a> or grab my <a href="files/GahyunLee_Resume.pdf?v=2026b" target="_blank" rel="noopener">resume</a>.</span></div>
      </section>
      <section class="time" aria-label="World clock"><div class="cities" role="group" aria-label="City">${OS.CITIES.map((c, i) => `<button type="button" data-c="${i}" aria-pressed="${i === 0}">${c[0]}</button>`).join('')}</div><div class="clock" aria-hidden="true"></div><p class="time-now" aria-live="polite"></p></section>
      <footer class="foot"><span>Gahyun Lee, Atlanta</span><a href="#work">Work</a><a href="#story">Story</a><a href="#contact">Contact</a><a href="mailto:${S.email}">${S.email}</a></footer>`;
    noteDrag(); placeIcons(); desk(); clock(); buildDial();
    $('.mlist', homeEl).addEventListener('click', e => { const b = e.target.closest('[data-open]'); if (b) OS.open(b.dataset.open); });
    if (!OS.ntfDone) { OS.ntfDone = 1; setTimeout(notify, still ? 500 : 2100); }
    view.addEventListener('scroll', () => {
      if (!awake) return;
      if ($('#win').hidden && !OS.dial.isOpen()) $('.dock').classList.toggle('away', view.scrollTop > OS.vh * .45);
    }, { passive: true });
    addEventListener('resize', placeIcons);
  }
  let placedFor = '';
  function placeIcons() {
    const m = phone() ? 'm' : 'd'; if (m === placedFor) return; placedFor = m;
    $$('.ico[data-id]').forEach(n => {
      const id = n.dataset.id, s = SPOT[id], ms = MSPOT[id];
      n.style.setProperty('--x', m === 'm' ? ms[0] : s[0]); n.style.setProperty('--y', m === 'm' ? ms[1] : s[1]);
      n.style.setProperty('--w', m === 'm' ? (byId[id].cut ? 150 : 72) : s[2]); n.style.setProperty('--r', s[3] + 'deg');
    });
    $$('.ico.dir:not(.mail)').forEach(n => { const f = FOLDER.find(x => x[0] === n.dataset.go); n.style.setProperty('--x', m === 'm' ? f[5] : f[3]); n.style.setProperty('--y', m === 'm' ? f[6] : f[4]); });
    const ml = $('.ico.mail'); if (ml) { const p = m === 'm' ? MAILPOS.m : MAILPOS.d; ml.style.setProperty('--x', p[0]); ml.style.setProperty('--y', p[1]); }
  }
  function wake(on) {
    awake = on; OS.trail(on);
    if (on && $('#win').hidden) $('.dock').classList.toggle('away', view.scrollTop > OS.vh * .45);
  }

  /* ================= desktop ================= */
  function desk() {
    const el = $('.desk');
    const pick = (list, add) => { if (!add) $$('.ico.sel', el).forEach(o => o.classList.remove('sel')); list.forEach(n => n.classList.add('sel')); };
    /* move files: a press without movement is a click; selected files move together */
    $$('.ico', el).forEach(n => {
      let sx, sy, group = [], moved, down = false;
      n.addEventListener('pointerdown', e => {
        if (e.button > 0) return;
        n.style.animation = 'none';
        down = true; moved = false; sx = e.clientX; sy = e.clientY;
        group = n.classList.contains('sel') ? $$('.ico.sel', el) : [n];
        group.forEach(g => { g._x = parseFloat(g.style.getPropertyValue('--x')) || 50; g._y = parseFloat(g.style.getPropertyValue('--y')) || 64; });
        n.setPointerCapture(e.pointerId);
      });
      n.addEventListener('pointermove', e => {
        if (!down) return;
        const dx = e.clientX - sx, dy = e.clientY - sy;
        if (!moved && Math.hypot(dx, dy) < 6) return;
        if (!moved && n.classList.contains('ico') && !n.classList.contains('sel')) pick([n]);
        moved = true; OS.ql.hide(true);
        const r = el.getBoundingClientRect();
        group.forEach(g => {
          g.classList.add('drag');
          g.style.setProperty('--x', clamp(g._x + dx / r.width * 100, 4, 96)); g.style.setProperty('--y', clamp(g._y + dy / r.height * 100, 6, 94));
        });
      });
      const up = () => { if (!down) return; down = false; group.forEach(g => g.classList.remove('drag')); if (moved) { n.dataset.moved = '1'; setTimeout(() => delete n.dataset.moved, 60); } };
      n.addEventListener('pointerup', up); n.addEventListener('pointercancel', up);
    });
    /* the email icon is a real mailto link; a drag should not send one */
    const ml = $('.mail', el);
    ml.addEventListener('click', e => { if (ml.dataset.moved) e.preventDefault(); });
    ml.addEventListener('dragstart', e => e.preventDefault());

    /* drag-to-select: straight away with a mouse, after a short press with a finger */
    let lasso = null, lx, ly, holdT = 0, pid = null;
    const startLasso = (x, y) => {
      OS.selecting = true; OS.ql.hide(true); pick([]);
      const r = el.getBoundingClientRect(); lx = x - r.left; ly = y - r.top;
      lasso = document.createElement('i'); lasso.className = 'lasso'; el.appendChild(lasso);
      if (navigator.vibrate) try { navigator.vibrate(8); } catch (e) {}
    };
    const moveLasso = (x, y) => {
      const r = el.getBoundingClientRect(), cx = x - r.left, cy = y - r.top;
      const L = Math.min(lx, cx), T = Math.min(ly, cy), W = Math.abs(cx - lx), H = Math.abs(cy - ly);
      Object.assign(lasso.style, { left: L + 'px', top: T + 'px', width: W + 'px', height: H + 'px' });
      $$('.ico', el).forEach(n => {
        const b = n.getBoundingClientRect(), bx = b.left - r.left, by = b.top - r.top;
        n.classList.toggle('sel', bx < L + W && bx + b.width > L && by < T + H && by + b.height > T);
      });
    };
    const endLasso = () => { clearTimeout(holdT); pid = null; if (!lasso) return; lasso.remove(); lasso = null; OS.selecting = false; };
    el.addEventListener('pointerdown', e => {
      if (e.target.closest('.ico, .note, .mlist') || e.button > 0) return;
      pid = e.pointerId; const x0 = e.clientX, y0 = e.clientY;
      if (e.pointerType === 'touch') {
        holdT = setTimeout(() => { startLasso(x0, y0); }, 320);
        el._x0 = x0; el._y0 = y0;
      } else { startLasso(x0, y0); el.setPointerCapture(e.pointerId); }
    });
    el.addEventListener('pointermove', e => {
      if (e.pointerId !== pid) return;
      if (!lasso && e.pointerType === 'touch' && Math.hypot(e.clientX - el._x0, e.clientY - el._y0) > 8) { clearTimeout(holdT); pid = null; return; }
      if (lasso) moveLasso(e.clientX, e.clientY);
    });
    el.addEventListener('touchmove', e => { if (lasso) e.preventDefault(); }, { passive: false });
    ['pointerup', 'pointercancel'].forEach(t => el.addEventListener(t, endLasso));

    let lastTap = 0, lastId = '';
    el.addEventListener('click', e => {
      const n = e.target.closest('.ico');
      if (!n) { if (!lasso) { pick([]); OS.ql.hide(true); } return; }
      if (n.classList.contains('mail') || n.dataset.moved) return;
      if (n.dataset.go) return OS.go(n.dataset.go);
      const now = performance.now(), id = n.dataset.id;
      if (e.detail === 0 || (!fine && now - lastTap < 350 && id === lastId)) return OS.open(id);
      lastTap = now; lastId = id;
      pick([n], e.shiftKey || e.metaKey); OS.ql.show(n, true);
    });
    el.addEventListener('dblclick', e => { const n = e.target.closest('.ico[data-id]'); if (n) OS.open(n.dataset.id); });
    if (fine) {
      el.addEventListener('pointerover', e => { const n = e.target.closest('.ico[data-id]'); if (n && !n.classList.contains('drag') && !OS.selecting) OS.ql.show(n); });
      el.addEventListener('pointerout', e => { if (e.target.closest('.ico[data-id]')) OS.ql.hide(); });
    }
    el.addEventListener('focusin', e => { const n = e.target.closest('.ico[data-id]'); if (n && n.matches(':focus-visible')) OS.ql.show(n, true); });
  }

  /* quick look: the hover preview */
  const ql = $('#ql'); ql.classList.add('glass'); let qlT = 0, qlPinned = false, qlFor = null;
  OS.ql = {
    show(n, pin) {
      clearTimeout(qlT);
      if (pin) qlPinned = true;
      const go = () => {
        const p = byId[n.dataset.id]; qlFor = n;
        ql.innerHTML = `<div class="ql-pic" style="--bg:${p.bg}">${pic(p)}</div><div class="ql-body"><small>${p.kind}</small><h3>${p.name}</h3><p>${p.line}</p><p>${p.brief}</p><div class="ql-row"><a class="btn" href="#${p.id}" data-cur="Open">Open project</a><span>${fine ? 'or double-click the file' : 'or tap the file twice'}</span></div></div>`;
        ql.hidden = false;
        const r = n.getBoundingClientRect(), w = ql.offsetWidth, h = ql.offsetHeight;
        const right = r.right + 14 + w < innerWidth - 10;
        ql.style.left = (right ? r.right + 14 : Math.max(10, r.left - 14 - w)) + 'px';
        ql.style.top = clamp(r.top + r.height / 2 - h / 2, OS.barH() + 10, innerHeight - h - 96) + 'px';
        ql.style.setProperty('--ox', right ? '0%' : '100%');
        ql.style.animation = 'none'; void ql.offsetWidth; ql.style.animation = '';
      };
      if (pin || qlFor === n) go(); else qlT = setTimeout(go, 240);
    },
    hide(now) {
      clearTimeout(qlT);
      if (now) { qlPinned = false; qlFor = null; ql.hidden = true; return; }
      if (qlPinned) return;
      qlT = setTimeout(() => { if (!ql.matches(':hover')) { ql.hidden = true; qlFor = null; } }, 220);
    }
  };
  ql.addEventListener('pointerleave', () => OS.ql.hide());

  /* ================= world clock ================= */
  const ICON = [
    '<svg viewBox="0 0 40 40"><path fill="#2b2bf0" d="M20 1l3.800 9.300 8.500-5.300-2.600 9.700 10 .7-7.700 6.400 7.700 6.400-10 .7 2.600 9.700-8.500-5.300L20 39l-3.800-5.700-8.500 5.300 2.600-9.700-10-.7 7.700-6.400L.3 15.400l10-.7-2.600-9.700 8.500 5.300z"/></svg>',
    '<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="18" fill="#ffd60a"/><circle cx="13.500" cy="15.500" r="2.300" fill="#0a0a0c"/><circle cx="26.500" cy="15.500" r="2.300" fill="#0a0a0c"/><path d="M11.500 23.500c3.500 6 13.500 6 17 0" fill="none" stroke="#0a0a0c" stroke-width="2.400" stroke-linecap="round"/></svg>',
    '<svg viewBox="0 0 40 40"><defs><linearGradient id="cg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#9aa0aa"/><stop offset="1" stop-color="#e9ebef"/></linearGradient></defs><path d="M6 4l28 12-12 4.500L17.500 33z" fill="url(#cg)" stroke="#5b6068" stroke-width="1.200" stroke-linejoin="round"/></svg>',
    '<svg viewBox="0 0 40 40"><path d="M3 27c0-3 1.500-4.500 4-5.500L15 10c1-1.600 3-1.400 3.800.2L20.500 14c1.700 3.300 5 5 8.500 6.200 4.500 1.500 8 3 8 6.800v1.500a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" fill="#fff" stroke="#0a0a0c" stroke-width="2" stroke-linejoin="round"/><path d="M3.500 27h33.500M19 17.500l-3.500 2M22 21l-3.500 2.300" fill="none" stroke="#0a0a0c" stroke-width="2" stroke-linecap="round"/></svg>',
    '<svg viewBox="0 0 40 40"><path d="M8 26c-4-9 3-18 10-12 2-8 13-6 12 3 7 1 6 13-3 12-3 6-12 5-13-1-3 1-5 0-6-2z" fill="none" stroke="#ff4fa3" stroke-width="3.400" stroke-linejoin="round"/></svg>',
    '<svg viewBox="0 0 40 40"><rect x="5" y="9" width="30" height="22" rx="11" fill="#c6ff4d" stroke="#0a0a0c" stroke-width="2"/><circle cx="14" cy="20" r="2" fill="#0a0a0c"/><circle cx="20" cy="20" r="2" fill="#0a0a0c"/><circle cx="26" cy="20" r="2" fill="#0a0a0c"/></svg>'
  ];
  function clock() {
    const el = $('.clock'), now = $('.time-now'), cities = $('.cities');
    let city = 0;
    el.innerHTML = Array.from({ length: 12 }, (_, i) => { const k = i + 1, a = k * Math.PI / 6; return `<span class="num" data-k="${k}" style="--px:${Math.sin(a).toFixed(4)};--py:${(-Math.cos(a)).toFixed(4)}"><span>${k}</span></span>`; }).join('') + '<i class="hand h"></i><i class="hand m"></i><i class="hand s"></i>';
    const nums = $$('.num', el), hh = $('.h', el), mm = $('.m', el), ss = $('.s', el);
    const swap = (n, icon) => { n.innerHTML = icon == null ? `<span>${n.dataset.k === '12' ? OS.CITIES[city][2] : n.dataset.k}</span>` : ICON[icon]; n.dataset.icon = icon == null ? '' : icon; n.classList.remove('pop'); void n.offsetWidth; n.classList.add('pop'); };
    [[3, 3], [6, 0], [9, 2]].forEach(([k, ic]) => swap(nums[k - 1], ic));
    swap(nums[11], null);
    el.addEventListener('click', e => { const n = e.target.closest('.num'); if (n && n.dataset.k !== '12') swap(n, Math.floor(Math.random() * ICON.length)); });
    cities.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      city = +b.dataset.c; $$('button', cities).forEach(x => x.setAttribute('aria-pressed', x === b));
      swap(nums[11], null); tick(true);
    });
    let turns = 0, lastS = -1;
    const tick = force => {
      const c = OS.CITIES[city], t = OS.timeIn(c[1]);
      if (t.s !== lastS) { if (t.s < lastS) turns++; lastS = t.s; }
      hh.style.rotate = ((t.h % 12) + t.m / 60) * 30 + 'deg';
      mm.style.rotate = (t.m + t.s / 60) * 6 + 'deg';
      ss.style.rotate = (turns * 360 + t.s * 6) + 'deg';
      const extra = city === 0 ? (t.h >= 8 && t.h < 23 ? ' A good time to say hello.' : ' Gahyun is asleep, and your email will be there in the morning.') : city === 3 ? ' Gahyun is from here.' : '';
      now.innerHTML = `It is <b>${t.text}</b> in ${c[0]}.${extra}`;
      if (!force && !still && t.s % 4 === 0 && awake && OS.view_ === 'home') {
        const n = nums[Math.floor(Math.random() * 11)];
        swap(n, n.dataset.icon ? null : Math.floor(Math.random() * ICON.length));
      }
    };
    tick(true); setInterval(() => tick(), 1000);
  }

  /* ================= work dial: turned like an aperture ring ================= */
  const dial = $('#dial'); let dIdx = 0, dShown = 0, dRaf = 0, dOpen = false;
  const DSTEP = 15; let dR = 0;
  const FSTOP = ['f/1.4', 'f/2', 'f/2.8', 'f/4', 'f/5.6', 'f/8', 'f/11', 'f/16', 'f/22'];
  function buildDial() {
    const ticks = Array.from({ length: 144 }, (_, i) => { const big = i % 6 === 0; return `<line x1="${big ? 478 : 486}" y1="0" x2="496" y2="0" transform="rotate(${i * 2.5})" stroke="#fff" stroke-opacity="${big ? .8 : .3}" stroke-width="${big ? 1.6 : 1}"/>`; }).join('');
    dial.innerHTML = `
      <div class="ring" data-cur="Turn"><svg viewBox="-500 -500 1000 1000" aria-hidden="true"><circle r="470" fill="none" stroke="#fff" stroke-opacity=".12"/><g>${ticks}</g></svg>
        <ol>${P.map((p, i) => `<li data-i="${i}"><button type="button">${p.name}</button></li>`).join('')}</ol><i class="ring-mark"></i></div>
      <div class="fno" aria-hidden="true"><svg class="blades" viewBox="-50 -50 100 100">${Array.from({ length: 6 }, () => '<polygon fill="rgba(255,255,255,.9)"/>').join('')}<circle r="47" fill="none" stroke="rgba(255,255,255,.3)"/></svg><b></b></div>
      <div class="show"><figure></figure><div><h2></h2><p></p></div><div class="show-row"><a class="btn light" data-cur="Open">Open project</a></div></div>
      <button type="button" class="dial-x">Close</button>`;
    const ring = $('.ring', dial);
    $('.dial-x', dial).onclick = () => OS.dial.close();
    $('ol', dial).addEventListener('click', e => { const li = e.target.closest('li'); if (!li) return; +li.dataset.i === dIdx ? OS.open(P[dIdx].id) : setD(+li.dataset.i); });
    $('figure', dial).addEventListener('click', () => OS.open(P[dIdx].id));
    let acc = 0, wt = 0;
    dial.addEventListener('wheel', e => {
      e.preventDefault(); acc += e.deltaY;
      if (Math.abs(acc) > 50 && !wt) { setD(dIdx + Math.sign(acc)); acc = 0; wt = setTimeout(() => (wt = 0), 170); }
    }, { passive: false });
    let py = null, base = 0;
    ring.addEventListener('pointerdown', e => { py = e.clientY; base = dIdx; ring.setPointerCapture(e.pointerId); });
    ring.addEventListener('pointermove', e => { if (py != null) setD(base + Math.round((py - e.clientY) / 56)); });
    ring.addEventListener('pointerup', () => (py = null));
    dial.addEventListener('keydown', e => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { e.preventDefault(); setD(dIdx + 1); }
      else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { e.preventDefault(); setD(dIdx - 1); }
    });
  }
  function setD(i, quiet) {
    i = clamp(i, 0, N - 1); if (i === dIdx && !quiet) return; dIdx = i;
    const p = P[i], fig = $('figure', dial);
    fig.innerHTML = pic(p); fig.dataset.cur = 'Open';
    fig.classList.remove('roll'); void fig.offsetWidth; fig.classList.add('roll');
    $('.show h2', dial).textContent = p.name; $('.show p', dial).textContent = `${p.kind}. ${p.line}`;
    $('.show .btn', dial).href = '#' + p.id;
    $('.fno b', dial).textContent = FSTOP[i] || 'f/2.8';
    $$('li', dial).forEach((li, k) => li.classList.toggle('on', k === i));
    if (!dRaf) dRaf = requestAnimationFrame(dFrame);
  }
  /* six aperture blades close as the f-number climbs */
  function blades(openK, spin) {
    const polys = $$('.blades polygon', dial), R = 46;
    const r = 10 + openK * 26;
    for (let b = 0; b < 6; b++) {
      const pts = [];
      for (const [rad, off] of [[R, -.62], [R, .52], [r, .52], [r, -.38]]) {
        const a = (b / 6) * Math.PI * 2 + off + spin;
        pts.push(`${(Math.cos(a) * rad).toFixed(1)},${(Math.sin(a) * rad).toFixed(1)}`);
      }
      polys[b].setAttribute('points', pts.join(' '));
    }
  }
  function dFrame() {
    dRaf = 0; if (!dOpen) return;
    dShown = still ? dIdx : lerp(dShown, dIdx, .16);
    if (Math.abs(dShown - dIdx) < .001) dShown = dIdx;
    const R = dR || (dR = $('.ring', dial).offsetWidth / 2);
    $$('li', dial).forEach((li, k) => { const a = (k - dShown) * DSTEP; li.style.transform = `rotate(${a}deg) translateX(${R}px)`; li.style.opacity = clamp(1.3 - Math.abs(a) / 70); });
    $('.ring svg', dial).style.transform = `rotate(${-dShown * DSTEP}deg)`;
    blades(1 - dShown / Math.max(1, N - 1) * .8, -dShown * .5);
    if (dShown !== dIdx) dRaf = requestAnimationFrame(dFrame);
  }
  OS.dial = {
    isOpen: () => dOpen,
    open() { dOpen = true; dial.hidden = false; dR = 0; document.body.classList.add('dial-open'); P.forEach(q => { const im = new Image(); im.src = OS.thumb(q); im.decode && im.decode().catch(() => {}); }); document.body.dataset.theme = 'dark'; OS.ql.hide(true); setD(dIdx, true); dShown = dIdx - 2; dFrame(); $('.dial-x', dial).focus({ preventScroll: true }); },
    close() { if (!dOpen) return; dOpen = false; dial.hidden = true; document.body.classList.remove('dial-open'); OS.theme(); },
    toggle() { dOpen ? this.close() : this.open(); }
  };
  addEventListener('resize', () => { dR = 0; if (dOpen && !dRaf) dRaf = requestAnimationFrame(dFrame); });

  function noteDrag() {
    const nt = $('.desk .note'); if (!nt) return;
    let sx, sy, bx, by, down = false, moved = false, pid = null;
    nt.addEventListener('pointerdown', e => {
      e.stopPropagation();
      if (e.button > 0 || e.target.closest('a')) return;
      down = true; moved = false; pid = e.pointerId; sx = e.clientX; sy = e.clientY;
      bx = parseFloat(nt.style.getPropertyValue('--dx')) || 0; by = parseFloat(nt.style.getPropertyValue('--dy')) || 0;
    });
    const move = e => {
      if (!down || e.pointerId !== pid) return;
      if (!e.buttons && e.pointerType === 'mouse') return up();
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if (!moved && Math.hypot(dx, dy) < 6) return;
      moved = true; nt.classList.add('drag');
      nt.style.setProperty('--dx', bx + dx + 'px'); nt.style.setProperty('--dy', by + dy + 'px');
    };
    const up = () => { if (!down) return; down = false; pid = null; nt.classList.remove('drag'); };
    addEventListener('pointermove', move);
    addEventListener('pointerup', up); addEventListener('pointercancel', up); addEventListener('blur', up);
    nt.addEventListener('click', e => { if (moved && !e.target.closest('a')) { e.preventDefault(); } });
  }


  /* read-me arrives like a notification */
  function ding() {
    try {
      const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
      const ctx = ding.ctx = ding.ctx || new C();
      const play = () => { const t = ctx.currentTime; [[1318.5, 0], [1760, .09]].forEach(([f, d]) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0, t + d); g.gain.linearRampToValueAtTime(.1, t + d + .02); g.gain.exponentialRampToValueAtTime(.0001, t + d + .5); o.connect(g); g.connect(ctx.destination); o.start(t + d); o.stop(t + d + .55); }); };
      if (ctx.state === 'suspended') addEventListener('pointerdown', () => { if (document.getElementById('ntf')) ctx.resume().then(play).catch(() => {}); }, { once: true });
      else play();
    } catch (e) {}
  }
  function notify() {
    if (document.getElementById('ntf')) return;
    /* first visit in a session (desktop): the note opens in the middle as a welcome card,
       then flies up into its corner when it is closed */
    let seen = false; try { seen = sessionStorage.getItem('gl-readme') === '1'; } catch (e) {}
    const intro = !seen && innerWidth > 760;
    const n = document.createElement('div');
    n.id = 'ntf'; n.className = 'glass' + (intro ? ' intro' : ''); n.setAttribute('role', intro ? 'dialog' : 'status');
    if (intro) { n.setAttribute('aria-modal', 'true'); n.setAttribute('aria-label', 'Read me'); }
    n.innerHTML = `<i aria-hidden="true"></i><div><b>Read me</b><p>${fine ? 'I hid little interactions all over this desk. Hover, drag and double-click around.' : 'Little interactions are hidden everywhere. Tap a file once to peek, twice to open.'}</p><p class="ntf-k">Short on time? Start here.</p><div class="ntf-go">${START.map(id => { const q = byId[id]; return `<button type="button" data-open="${q.id}"><img src="img/t-x-${q.cut}.webp" alt="" draggable="false"><span>${q.name.replace('Zenist ', '')}</span></button>`; }).join('')}</div><button type="button" class="ntf-ok">Look around</button></div><button type="button" class="ntf-x" aria-label="Close"><svg class="tuck" width="11" height="11" viewBox="0 0 11 11" aria-hidden="true"><path d="M2.2 7L5.5 3.8 8.8 7" stroke="currentColor" fill="none" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg><svg class="cross" width="11" height="11" viewBox="0 0 11 11" aria-hidden="true"><path d="M2.5 2.5l6 6M8.5 2.5l-6 6" stroke="currentColor" fill="none" stroke-width="1.7" stroke-linecap="round"/></svg></button>`;
    let veil = null;
    if (intro) { veil = document.createElement('div'); veil.id = 'ntfVeil'; document.body.appendChild(veil); }
    document.body.appendChild(n);
    if (!still) ding();
    const tab = document.createElement('button');
    tab.id = 'ntfTab'; tab.type = 'button'; tab.hidden = true; tab.setAttribute('aria-label', 'Show the read-me note');
    tab.innerHTML = '<i></i>Read me';
    document.body.appendChild(tab);

    const dock = () => {
      if (!n.classList.contains('intro')) return;
      try { sessionStorage.setItem('gl-readme', '1'); } catch (e) {}
      const a = n.getBoundingClientRect();
      n.style.animation = 'none'; n.classList.remove('intro'); n.setAttribute('role', 'status'); n.removeAttribute('aria-modal');
      const z = n.getBoundingClientRect();
      if (!still) n.animate([
        { transformOrigin: '0 0', transform: `translate(${a.left - z.left}px,${a.top - z.top}px) scale(${a.width / z.width})` },
        { transformOrigin: '0 0', transform: 'none' }
      ], { duration: 680, easing: 'cubic-bezier(.3,1.25,.4,1)' });
      if (veil) { veil.classList.add('out'); setTimeout(() => veil.remove(), still ? 0 : 400); }
      removeEventListener('keydown', esc);
    };
    const esc = e => { if (e.key === 'Escape') dock(); };
    if (intro) { addEventListener('keydown', esc); veil.addEventListener('click', dock); n.tabIndex = -1; setTimeout(() => n.focus({ preventScroll: true }), 300); }
    n.addEventListener('click', e => {
      const b = e.target.closest('[data-open]');
      if (b) { dock(); OS.open(b.dataset.open); return; }
      if (e.target.closest('.ntf-ok')) dock();
    });
    $('.ntf-x', n).onclick = () => {
      if (n.classList.contains('intro')) return dock();
      n.classList.add('gone'); setTimeout(() => { n.hidden = true; n.classList.remove('gone'); tab.hidden = false; }, 340);
    };
    tab.onclick = () => { tab.hidden = true; n.hidden = false; n.style.animation = 'none'; void n.offsetWidth; n.style.animation = ''; };
  }


  OS.home = { init, wake };
})();
