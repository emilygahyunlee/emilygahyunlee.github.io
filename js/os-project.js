/* Project pages, rendered inside the project window (.win-body).
   OS.project(p, root) builds the page for project p and returns a teardown function.
   Shoes share one template; REALNEON and Project Resonance have their own. */
(() => {
  const { P, byId, $, $$, clamp, still, fine } = OS;
  const IMG = window.IMG || {};
  const ratio = (n, fb = 1.5) => (IMG[n] ? IMG[n].w / IMG[n].h : fb);
  const im = (n, alt = '', zoom = true, r) => `<img src="img/${n}.webp" alt="${alt}" loading="lazy" draggable="false"${zoom ? ' data-zoom data-cur="Zoom"' : ''}${r ? ` style="aspect-ratio:${r}"` : ''}>`;
  const ARW = d => `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="${d}"/></svg>`;
  const split = t => [...t].map((c, i) => `<span style="--i:${i}">${c === ' ' ? '&nbsp;' : c}</span>`).join('');

  /* a sideways gallery; every project uses this same one */
  const slider = (list, alt, cls = '', cap) => `<div class="sl ${cls}"><div class="sl-track" tabindex="0" aria-label="${alt}">${list.map((n, i) => `<figure style="--r:${ratio(n)}">${im(n, `${alt} ${i + 1}`)}${cap ? `<figcaption>${cap[i]}</figcaption>` : ''}</figure>`).join('')}</div>
    <div class="sl-nav"><button type="button" data-sl="-1" aria-label="Previous">${ARW('M10 3L5 8l5 5')}</button><button type="button" data-sl="1" aria-label="Next">${ARW('M6 3l5 5-5 5')}</button></div></div>`;
  function wireSliders(root) {
    $$('.sl', root).forEach(sl => {
      const tr = $('.sl-track', sl), figs = $$('figure', tr);
      const at = () => { const x = tr.scrollLeft; let k = 0; figs.forEach((f, i) => { if (f.offsetLeft - tr.offsetLeft <= x + 10) k = i; }); return k; };
      const go = d => { const f = figs[clamp(at() + d, 0, figs.length - 1)]; tr.scrollTo({ left: f.offsetLeft - tr.offsetLeft, behavior: still ? 'auto' : 'smooth' }); };
      sl.addEventListener('click', e => { const b = e.target.closest('[data-sl]'); if (b) go(+b.dataset.sl); });
      tr.addEventListener('keydown', e => { if (e.key === 'ArrowRight') { e.preventDefault(); go(1); } if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); } });
    });
  }

  /* numbered points on a picture, with the list beside it */
  const hotspots = (key, src, r, spots, title, line, extra = '') => `<div class="hs" data-hs="${key}">
      <div class="hs-pic" style="aspect-ratio:${r}">${im(src, title, true, r)}${spots.map((s, i) => `<button type="button" class="dot" data-i="${i}" style="--x:${s[0]};--y:${s[1]}" aria-label="${s[2]}">${i + 1}</button>`).join('')}</div>
      <div class="hs-side"><h3></h3><p aria-live="polite"></p><ol class="hs-list">${spots.map((s, i) => `<li><button type="button" data-i="${i}"><i>${String(i + 1).padStart(2, '0')}</i>${s[2]}</button></li>`).join('')}</ol>${extra}</div></div>`;
  function wireHotspots(root, spotsByKey) {
    const stops = [];
    $$('[data-hs]', root).forEach(box => {
      const spots = spotsByKey[box.dataset.hs]; let cur = 0, touched = false;
      const show = i => {
        cur = i; $('.hs-side h3', box).textContent = spots[i][2]; $('.hs-side>p', box).textContent = spots[i][3];
        $$('[data-i]', box).forEach(b => b.setAttribute('aria-pressed', +b.dataset.i === i));
      };
      box.addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b) { touched = true; show(+b.dataset.i); } });
      box.addEventListener('pointerover', e => { const b = e.target.closest('.dot'); if (b) { touched = true; show(+b.dataset.i); } });
      show(0);
      const t = setInterval(() => { if (!touched && !still && box.getBoundingClientRect().top < innerHeight && box.getBoundingClientRect().bottom > 0) show((cur + 1) % spots.length); }, 3400);
      stops.push(() => clearInterval(t));
    });
    return () => stops.forEach(f => f());
  }

  /* things that happen once on arrival: pictures settle, numbers count */
  function arrive(root) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target; io.unobserve(el); el.classList.add('seen');
      if (el.classList.contains('exp')) setTimeout(() => el.classList.add('played'), 1700);
      if (el.dataset.count != null) count(el);
    }), { root, threshold: .15 });
    $$('.rv,[data-count]', root).forEach(el => io.observe(el));
    return () => io.disconnect();
  }
  function count(el) {
    const m = el.textContent.match(/^([^\d]*)(\d+(?:\.\d+)?)([^\d–]*)$/); if (!m || still) return;
    const end = parseFloat(m[2]), dec = (m[2].split('.')[1] || '').length, t0 = performance.now();
    const tick = now => { const k = clamp((now - t0) / 1100), v = end * (1 - Math.pow(1 - k, 3)); el.textContent = m[1] + v.toFixed(dec) + m[3]; if (k < 1) requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  }

  const next = p => { const i = P.indexOf(p), n = P[(i + 1) % P.length]; return `<a class="pj-next" href="#${n.id}" data-cur="Next" style="--na:${n.bg};--ni:${n.ink}"><div><small>Next project</small><strong>${n.name}</strong></div><img src="img/${n.cut ? 'x-' + n.cut : n.pane}.webp" alt="" draggable="false"></a>`; };
  const hero = p => `<header class="pj-hero"><p class="pj-kind">${p.kind}, ${p.year}</p><h1 aria-label="${p.name}">&nbsp;</h1><p class="pj-line">${p.line}</p>${p.facts ? `<dl class="pj-facts rv">${p.facts.map(f => `<div><dt>${f[0]}</dt><dd>${f[1]}</dd></div>`).join('')}</dl>` : ''}
      <figure class="pj-heroimg rv${p.heroR < 1 ? ' tall' : ''}">${im(p.hero, p.name + ', final render', true, p.heroR)}</figure></header>`;

  /* ================= shoes ================= */
  function shoe(p, root) {
    const cutR = ratio('x-' + p.cut, 2);
    const ways = p.ways ? `<div class="ways" role="group" aria-label="Version">${p.ways.map((w, i) => `<button type="button" data-way="${w[1]}" data-note="${w[2] || ''}" aria-pressed="${i === 0}">${w[0]}</button>`).join('')}</div>` : '';
    const scn = `<section class="scn">
      <div class="scn-pin" data-scene="mood">
        <nav class="tabs" role="group" aria-label="Sections">${['Mood', 'Color', 'Details'].map((t, i) => `<button type="button" data-go="${i}" aria-pressed="${i === 0}">${t}</button>`).join('')}</nav>
        <div class="scn-copy"><p class="k">${p.kind}</p><h2 class="scn-h">${p.moodLine}</h2></div>
        <div class="moods">${p.mood.map((m, i) => `<figure style="--r:${ratio(m)}">${im(m, 'Moodboard reference ' + (i + 1))}</figure>`).join('')}</div>
        <p class="scn-note">Reference images collected for the moodboard. They are not my work.</p>
        <div class="scn-shoe"><img class="cut" src="img/x-${p.cut}.webp" alt="${p.name}" draggable="false"><div class="dots">${p.dots.map((d, i) => `<button type="button" class="dot" data-i="${i}" style="--x:${d[0]};--y:${d[1]};--i:${i}" aria-label="${d[2]}">${i + 1}</button>`).join('')}</div></div>
        <div class="s-color">${ways}<ul class="swatches">${p.swatches.map((s, i) => `<li style="--c:${s[1]}"><i></i><b>${s[0]}</b><span>${s[2] || '&nbsp;'}</span></li>`).join('')}</ul><p class="cl">${p.colorLine || (p.ways && p.ways[0][2]) || ''}</p></div>
        <svg class="leader" aria-hidden="true"><path d="M0 0" pathLength="1"/></svg>
        <div class="anno"><div class="loupe" role="img" aria-label="Close-up of the selected detail"></div><div class="anno-text" aria-live="polite"><b></b><p></p></div><ol>${p.dots.map((d, i) => `<li><button type="button" data-pick="${i}"><i>${String(i + 1).padStart(2, '0')}</i>${d[2]}</button></li>`).join('')}</ol></div>
      </div></section>`;
    const duo = (i, alt) => {
      const n = p.research && p.research[i];
      if (!n) return '';
      const r = ratio(n, 1.5);
      return `<figure class="duo-im rv${r < 1 ? ' tallp' : ''}">${im(n, alt, true, r)}<figcaption>Photo: ${(p.researchBy || [])[i] || 'Unsplash'} / Unsplash</figcaption></figure>`;
    };
    const nums = p.numbers ? `<div class="nums">${p.numbers.map(n => `<div><b data-count>${n[0]}</b><span>${n[1]}</span></div>`).join('')}</div>` : '';
    let special = '';
    if (p.flow) special += `<section><h2>Dock. Release. Signal.</h2><p class="lead" style="margin-top:18px">Connected while you ride, separated the moment it matters.</p>
      <div class="play"><div class="steps" data-steps="flow">${p.flow.map((f, i) => `<button type="button" data-s="${i}" aria-pressed="${i === 0}"><b>${f[0]}</b><span>${f[1]}</span></button>`).join('')}</div>
      <div class="scene" data-s="0"><p class="tag">${p.flowNote}</p><i class="peg"></i>${im('x-' + p.cut, 'Marrow boot', false)}<i class="ring1"></i><i class="ring2"></i></div></div></section>`;
    if (p.mechanism) special += `<section class="mech" style="--bg:${p.bg};--ink:${p.ink}"><div class="mech-pin">
        <h2 class="mech-h">Rest, pull, send.</h2>
        <ol class="mech-steps">${p.mechanism.map((m, i) => `<li data-s="${i}"${i ? '' : ' class="on"'}><b>${m[0]}</b><span>${m[1]}</span></li>`).join('')}</ol>
        <div class="mexp">
          <img class="base" src="img/ix-base.webp" width="2560" height="1429" alt="Zenist Interval exploded view without the outsole" draggable="false">
          <img class="sole" src="img/ix-sole.webp" width="1670" height="404" alt="The split outsole, which moves between rest and send" draggable="false">
          <svg viewBox="0 0 100 55.82" aria-hidden="true">
            <g style="--mc:var(--mx1,0)"><circle class="pt" cx="20.2" cy="5.2" r="1.5"/><text class="tx" x="20.2" y="5.8" text-anchor="middle">1</text></g>
            <g style="--mc:var(--mx2,0)"><circle class="pt" cx="39" cy="44.6" r="1.5"/><text class="tx" x="39" y="45.2" text-anchor="middle">2</text></g>
            <g style="--mc:var(--mx3,0)"><circle class="pt" cx="74" cy="49.5" r="1.5"/><text class="tx" x="74" y="50.1" text-anchor="middle">3</text></g>
          </svg>
        </div></div></section>
      <section>${slider(p.proto, 'Mechanism prototype photo')}<p class="small note-s">${p.protoNote}</p></section>`;
    if (p.flip) special += `<section class="flip" style="--fb:${p.bg};--fi:${p.ink}"><div class="flip-in">
        <div class="flip-txt"><h2>Flip it over.</h2><p class="lead">${p.flip.line}</p>
          <ol>${p.flip.points.map(f => `<li><b>${f[0]}</b><span>${f[1]}</span></li>`).join('')}</ol></div>
        <figure class="flip-fig">${im(p.flip.img, p.name + ' outsole sketch, drawn by hand', false, p.flip.r)}<figcaption>Outsole sketch, by hand.</figcaption></figure>
      </div></section>`;
    if (p.eyes) special += `<section><h2>Three kinds of eyes.</h2><div class="eyes">${p.eyes.map(e => `<div class="eye"><i></i><h3>${e[0]}</h3><p>${e[1]}</p></div>`).join('')}</div></section>`;

    root.innerHTML = `<article class="pj" style="--a:${p.bg};--ai:${p.ink}">
      ${hero(p)}
      <section class="pj-q rv"><p>${p.q.split(' ').map((w, i) => `<span style="--i:${i}">${w}</span>`).join(' ')}</p></section>
      ${scn}
      ${p.sole ? `<section class="pj-sole"><h2>The outsole</h2><p class="lead" style="margin-top:18px">${p.sole.line}</p>${hotspots('sole', p.sole.img, p.sole.r, p.sole.spots, p.name + ' outsole')}</section>` : ''}
      ${special}
      ${p.video ? `<section class="film"><div class="two"><div><h2>In motion</h2><p class="lead" style="margin-top:18px">Hanging between bananas. Gentle outside, monkey inside.</p></div><video src="media/${p.video}.mp4" poster="media/${p.video}.jpg" muted loop playsinline preload="metadata" aria-label="${p.name} hanging between bananas"></video></div></section>` : ''}
      ${p.campaign ? `<section><h2>Campaign</h2><p class="lead" style="margin-top:18px">The 2027 Banana Collection concept for Gentle Monster.</p>${slider(p.campaign, 'Campaign image')}</section>` : ''}
      ${p.timeline ? `<section><h2>Storyboard</h2><p class="lead" style="margin-top:18px">${p.timelineNote}</p>${slider(p.timeline.map(t => t[2]), 'Storyboard frame', 'sb', p.timeline.map(t => t[0]))}</section>` : ''}
      <section class="two"><h2>Why I made it</h2><div>${p.why.map(t => `<p class="lead">${t}</p>`).join('')}${nums}${duo(0, 'Research reference')}</div></section>
      <section><h2>What gets in the way</h2><div class="pains">${p.pains.map(x => `<div class="pain"><h3>${x[0]}</h3><p>${x[1]}</p></div>`).join('')}</div>${duo(1, 'Research reference')}</section>
      <section class="two"><h2>Who it’s for</h2><div><p class="lead">${p.who}</p>${duo(2, 'Research reference')}</div></section>
      <section class="pj-idea"><h2>The idea</h2><p class="lead">${p.idea}</p></section>
      ${p.renders.length ? `<section><h2>Renders</h2>${slider(p.renders, p.name + ' render')}</section>` : ''}
      ${p.process.length ? `<section><h2>Process</h2>${slider(p.process, p.name + ' process sheet')}</section>` : ''}
      ${p.then ? `<section class="two"><h2>What I\u2019d do next</h2><div><p class="lead">${p.then}</p></div></section>` : ''}
      ${next(p)}
    </article>`;

    const stops = [arrive(root), wireHotspots(root, { sole: p.sole ? p.sole.spots : [] }), scenes(p, root)];
    if (p.flip && OS.spider) stops.push(OS.spider($('.flip', root), still));
    stops.push(mechanism(root));
    wireSliders(root);
    stops.push(OS.typeIn($('.pj-hero h1', root), p.name, 55));
    if (!still) {
      const hs = $$('.pj > section > h2, .pj .two > h2', root).filter(h => !h.closest('.scn'));
      const hio = new IntersectionObserver(es => es.forEach(e => {
        if (!e.isIntersecting) return; const h = e.target; hio.unobserve(h);
        h.style.minHeight = h.offsetHeight + 'px';
        stops.push(OS.typeIn(h, h.textContent, 24));
      }), { root, threshold: .6 });
      hs.forEach(h => hio.observe(h));
      stops.push(() => hio.disconnect());
    }
    /* steps that play on their own until touched */
    $$('[data-steps]', root).forEach(st => {
      const view = st.nextElementSibling, btns = $$('button', st); let s = 0, touched = false;
      const set = i => { s = i; view.dataset.s = i; btns.forEach((b, k) => b.setAttribute('aria-pressed', k === i)); $$('.pt', view).forEach((pt, k) => pt.classList.toggle('on', k <= i)); };
      st.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { touched = true; set(+b.dataset.s); } });
      set(0);
      const t = setInterval(() => { if (!touched && !still) set((s + 1) % btns.length); }, 2600);
      stops.push(() => clearInterval(t));
    });
    const vid = $('video', root);
    if (vid) { const io = new IntersectionObserver(es => es.forEach(e => (e.isIntersecting ? vid.play().catch(() => {}) : vid.pause())), { root, threshold: .3 }); io.observe(vid); stops.push(() => io.disconnect()); }
    return () => stops.forEach(f => f());
  }


  /* ================= Interval: the exploded mechanism, pinned and driven by scroll ================= */
  function mechanism(root) {
    const sec = $('.mech', root);
    if (!sec) return () => {};
    const pin = $('.mech-pin', sec), exp = $('.mexp', sec), lis = $$('.mech-steps li', sec);
    const sm = (x, a, b) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
    let vh = root.clientHeight, raf = 0, last = -1;
    const size = () => { vh = root.clientHeight; sec.style.setProperty('--wvh', vh + 'px'); sec.style.height = Math.round(vh * 3.2) + 'px'; };
    const frame = () => {
      raf = 0;
      const top = sec.getBoundingClientRect().top - root.getBoundingClientRect().top;
      const pr = clamp(-top / Math.max(1, sec.offsetHeight - vh));
      pin.style.setProperty('--k', (still ? 1 : sm(pr, .2, .72)).toFixed(3));
      exp.style.setProperty('--mx1', sm(pr, .22, .3).toFixed(2));
      exp.style.setProperty('--mx2', sm(pr, .45, .53).toFixed(2));
      exp.style.setProperty('--mx3', sm(pr, .72, .8).toFixed(2));
      const st = pr < .34 ? 0 : pr < .68 ? 1 : 2;
      if (st !== last) { last = st; lis.forEach((l, i) => l.classList.toggle('on', i === st)); }
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };
    const rs = () => { size(); kick(); };
    size(); frame();
    root.addEventListener('scroll', kick, { passive: true });
    addEventListener('resize', rs);
    return () => { root.removeEventListener('scroll', kick); removeEventListener('resize', rs); cancelAnimationFrame(raf); };
  }

  /* ================= the scene flow: mood, color, details in one pinned bar ================= */
  function scenes(p, root) {
    const sec = $('.scn', root), pin = $('.scn-pin', sec);
    if (!sec) return () => {};
    const SCN = ['mood', 'color', 'details'];
    const tabs = $$('.tabs button', sec), h2 = $('.scn-h', sec);
    const figs = $$('.moods figure', sec), cut = $('.cut', sec);
    const loupe = $('.loupe', sec), path = $('.leader path', sec), leader = $('.leader', sec);
    const txt = $('.anno-text', sec), dots = $$('.dot', sec), picks = $$('[data-pick]', sec);
    const TITLES = { mood: p.moodLine, color: 'Color and material', details: 'Up close' };
    let vh = root.clientHeight, cur = '', sel = 0, way = p.cut, touched = false, lineUntil = 0, lraf = 0, raf = 0;

    const rnd = i => { const x = Math.sin(i * 91.7 + p.mood.length * 13.1) * 43758.5453; return x - Math.floor(x); };
    const layMood = () => {
      const W = pin.clientWidth, H = pin.clientHeight;
      if (W < 60 || H < 60) return;
      const copy = $('.scn-copy', sec);
      const guard = { r: copy.offsetLeft + copy.offsetWidth + 30, b: copy.offsetTop + copy.offsetHeight + 34 };
      const top0 = 20, bot = 58, n = figs.length, placed = [];
      /* size the cards from the room that is actually there, so they never pile up */
      const freeA = W * H - guard.r * guard.b;
      const scale = clamp(Math.sqrt(freeA * .32 / Math.max(1, n)), 92, W > 760 ? 236 : 148);
      const fits = a => a.x >= 8 && a.y >= top0 && a.x + a.w <= W - 8 && a.y + a.h <= H - bot
        && !(a.x < guard.r && a.y < guard.b)
        && !placed.some(b => a.x < b.x + b.w + 16 && b.x < a.x + a.w + 16 && a.y < b.y + b.h + 44 && b.y < a.y + a.h + 44);
      figs.forEach((f, i) => {
        const r = parseFloat(f.style.getPropertyValue('--r')) || 1;
        let put = null;
        for (let t = 0; t < 150 && !put; t++) {
          const w = scale * (0.84 + rnd(i * 7 + t) * .5) * (1 - t / 190) * Math.sqrt(r), h = w / r;
          const a = { w, h, x: 8 + rnd(i * 13 + t * 3) * Math.max(0, W - w - 16), y: top0 + rnd(i * 17 + t * 5) * Math.max(0, H - bot - top0 - h) };
          if (fits(a)) put = a;
        }
        if (!put) {
          const w = scale * .55 * Math.sqrt(r), y0 = Math.min(Math.max(guard.b, top0), H - bot - w / r);
          put = { w, h: w / r, x: 8 + rnd(i * 13) * Math.max(0, W - w - 16), y: y0 + rnd(i * 17) * Math.max(0, H - bot - y0 - w / r) };
        }
        placed.push(put);
        f.style.width = put.w + 'px'; f.style.height = put.h + 'px';
        f.style.left = put.x + 'px'; f.style.top = put.y + 'px';
        f.style.setProperty('--rr', ((rnd(i + 5) - .5) * 5).toFixed(2) + 'deg');
        f.style.setProperty('--fl', (rnd(i + 17) * 2 - 1).toFixed(2));
      });
    };
    const setR = () => { if (cut && cut.naturalWidth) sec.style.setProperty('--sr', (cut.naturalWidth / cut.naturalHeight).toFixed(3)); };
    if (cut) { cut.addEventListener('load', setR); setR(); }
    const size = () => {
      vh = root.clientHeight;
      sec.style.setProperty('--wvh', vh + 'px');
      sec.style.height = Math.round(vh * (SCN.length * 1.2 + .2)) + 'px';
      leader.setAttribute('viewBox', `0 0 ${pin.clientWidth} ${pin.clientHeight}`);
      layMood(); zoom();
    };

    const drawLine = () => {
      if (!dots[sel]) return;
      const a = dots[sel].getBoundingClientRect(), b = loupe.getBoundingClientRect(), o = pin.getBoundingClientRect();
      const cx = a.left + a.width / 2 - o.left, cy = a.top + a.height / 2 - o.top;
      const x2 = b.left - o.left - 8, y2 = b.top + b.height / 2 - o.top;
      const mx = x2 - Math.max(18, (x2 - cx) * .16);
      const dx = mx - cx, dy = y2 - cy, len = Math.hypot(dx, dy) || 1, rim = 19;
      path.setAttribute('d', `M${cx + dx / len * rim} ${cy + dy / len * rim} L${mx} ${y2} L${x2} ${y2}`);
    };
    const track = () => { drawLine(); lraf = performance.now() < lineUntil ? requestAnimationFrame(track) : 0; };
    const follow = () => { lineUntil = performance.now() + 1100; if (!lraf) lraf = requestAnimationFrame(track); };
    const zoom = () => {
      if (!loupe.clientWidth) return;
      const d = p.dots[sel], s = loupe.clientWidth, w = s * 5.2, h = w / ratio('x-' + way, 2);
      loupe.style.backgroundImage = `url("img/x-${way}.webp")`;
      loupe.style.backgroundSize = `${w}px ${h}px`;
      loupe.style.backgroundPosition = `${s / 2 - d[0] / 100 * w}px ${s / 2 - d[1] / 100 * h}px`;
    };
    let DOTS = p.dots;
    const pick = i => {
      sel = i;
      dots.forEach((x, j) => x.setAttribute('aria-pressed', j === i));
      picks.forEach((x, j) => x.setAttribute('aria-pressed', j === i));
      txt.querySelector('b').textContent = DOTS[i][2];
      txt.querySelector('p').textContent = DOTS[i][3];
      txt.classList.remove('go'); void txt.offsetWidth; txt.classList.add('go');
      path.classList.remove('go'); void path.getBoundingClientRect(); path.classList.add('go');
      zoom(); follow();
    };
    const setShoe = n => {
      if (cut.getAttribute('src') === `img/x-${n}.webp`) return;
      cut.classList.add('swap');
      const nx = new Image();
      nx.onload = nx.onerror = () => { cut.src = nx.src; cut.classList.remove('swap'); zoom(); follow(); };
      nx.src = `img/x-${n}.webp`;
    };

    const topOf = () => sec.getBoundingClientRect().top - root.getBoundingClientRect().top;
    const frame = () => {
      raf = 0;
      const span = sec.offsetHeight - vh;
      const prog = clamp(-topOf() / span);
      const idx = Math.min(SCN.length - 1, Math.floor(prog * SCN.length));
      pin.style.setProperty('--p', (prog * SCN.length % 1).toFixed(3));
      follow();
      const s = SCN[idx];
      if (s === cur) return;
      cur = s; pin.dataset.scene = s;
      tabs.forEach((t, k) => t.setAttribute('aria-pressed', k === idx));
      h2.textContent = TITLES[s];
      h2.classList.remove('swap'); void h2.offsetWidth; h2.classList.add('swap');
      if (s === 'details') pick(sel);
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };
    const goScene = i => {
      const span = sec.offsetHeight - vh;
      root.scrollTo({ top: root.scrollTop + topOf() + span * (i + .5) / SCN.length, behavior: still ? 'auto' : 'smooth' });
    };

    sec.addEventListener('click', e => {
      const go = e.target.closest('[data-go]'), w = e.target.closest('[data-way]'), d = e.target.closest('.dot'), li = e.target.closest('[data-pick]');
      if (go) goScene(+go.dataset.go);
      if (w) {
        way = w.dataset.way;
        $$('[data-way]', sec).forEach(b => b.setAttribute('aria-pressed', b === w));
        const cl = $('.cl', sec); if (w.dataset.note) cl.textContent = w.dataset.note;
        setShoe(way);
        /* the up-close notes follow the season */
        if (p.dots2) {
          DOTS = way === p.ways[0][1] ? p.dots : p.dots2;
          picks.forEach((b, j) => { b.innerHTML = `<i>${String(j + 1).padStart(2, '0')}</i>${DOTS[j][2]}`; });
          dots.forEach((x, j) => x.setAttribute('aria-label', DOTS[j][2]));
          pick(sel);
        }
      }
      if (d || li) { touched = true; pick(+(d ? d.dataset.i : li.dataset.pick)); }
    });
    sec.addEventListener('pointerover', e => { const d = e.target.closest('.dot'); if (d) { touched = true; if (+d.dataset.i !== sel) pick(+d.dataset.i); } });
    const tour = setInterval(() => { if (cur === 'details' && !touched && !still && !document.hidden) pick((sel + 1) % p.dots.length); }, 3400);
    root.addEventListener('scroll', kick, { passive: true });
    addEventListener('resize', size);
    size(); pick(0); frame();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => layMood());
    const relay = setTimeout(layMood, 600);
    return () => { clearInterval(tour); clearTimeout(relay); cancelAnimationFrame(raf); cancelAnimationFrame(lraf); root.removeEventListener('scroll', kick); removeEventListener('resize', size); };
  }

  /* ================= REALNEON: a finder of case studies, each opens as its own window ================= */
  const RN = [
    ['Overview', 4, `<h3>Design to fabrication framework</h3><p>Built a scalable production system for a high-risk custom LED fabrication studio during a rapid growth phase.</p>
      <dl class="kv"><dt>Role</dt><dd>Design team lead, Apr 2023 to Dec 2024. Senior staff, Apr 2022 to Apr 2023.</dd><dt>Industry</dt><dd>Custom LED signage fabrication</dd><dt>Team</dt><dd>30+ production staff</dd><dt>Revenue</dt><dd>About $33K–40K to about $70K a month</dd><dt>Setting</dt><dd>High customization, tight deadlines, outdoor installations</dd></dl>`],
    ['Material limits', 5, `<h3>Material and fabrication constraints</h3><p>Design decisions were shaped by material physics, electrical logic and installation safety.</p>
      <ul><li>Spacing of at least 10 mm, so the acrylic doesn’t fracture</li><li>The bending radius of silicone tubing</li><li>Wiring logic for even LED brightness, and power supply sizing</li><li>Surface quality: fingerprints and adhesive residue</li><li>Outdoor durability: UV print stability, moisture resistance, 8T acrylic</li></ul>`],
    ['Production data', 6, `<h3>From client files to production data</h3><p>Proposal files were restructured to carry fabrication-critical information, not just customer-facing visuals. Internal production data and what the customer sees were separated, which cut ambiguity across design, fabrication and dispatch.</p>
      <ul><li>Neon type and thickness</li><li>Wiring, acrylic notes, added accessories</li><li>Order channel</li><li>Delivery date and shipping method</li><li>Included components</li><li>Waterproof specification</li><li>Overall size including acrylic</li><li>Power capacity</li><li>Final approved color</li></ul>`],
    ['Workflow and QC', 7, `<h3>Workflow and error prevention</h3><p>A step-by-step workflow connected client approval, cutting files, material checks, fabrication, QC and dispatch, with checkpoints against omissions, delays and errors.</p>
      <ol class="flow"><li>Client request</li><li>Design proposal</li><li>Client approval</li><li>Production file setup</li><li>Cutting file preparation</li><li>Material check</li><li>Pre-fabrication QC</li><li>Fabrication</li><li>Final QC</li><li>Dispatch</li></ol><p style="margin-top:14px"><b>Error rate: about 30–40% down to under 1%.</b></p>`],
    ['The pricing problem', 8, `<h3>Pricing depended on whoever was at the desk that day.</h3><p>For nearly two years REALNEON ran on custom orders with no shared pricing logic. Three storefronts, REALNEON, NeonDoctor and Lowest-Price Neon, fed one production line, and every quote was built from scratch.</p>
      <ul><li>No shared cost logic across material, labor and packaging</li><li>OEM, business and individual orders priced the same way</li><li>No record of past quotes to check against</li><li>Slow replies during peak hours</li></ul>`],
    ['Quotation logic', 9, `<h3>I designed the rule the spreadsheet runs on.</h3><p>Cost components: silicone neon, acrylic board, wiring and connectors, power supply, installation parts, labor, optional UV printing and packaging.</p>
      <ul><li>OEM and high-volume clients: 1.2×</li><li>Business clients: 1.2–1.4×</li><li>Individual customers: 1.7–1.8×</li><li>Simple products kept at lower margins, about 1.2×</li></ul>
      <p class="formula">Base cost = material + labor + components<br>Final price = base cost × margin + additional costs</p><p style="margin-top:12px">The OEM channel is the clearest proof it’s a system: its data arrives in a different scale, unit and sizing convention, and the logic absorbs all three.</p>`],
    ['Automation', 10, `<h3>The logic came first. The tool just runs it faster.</h3><p>The pricing rules were built into a Google Sheets and Apps Script tool that calculates quotes and logs the data automatically.</p><ul><li>Consistent pricing across every channel</li><li>15+ minutes saved daily on quoting</li><li>A system that scales without needing more hands</li></ul>`],
    ['Vendors and contracts', 11, `<h3>I built the relationships under the supply chain.</h3><p>When REALNEON needed new manufacturing partners, I traveled to China to vet and onboard them in person. As the only bilingual contact with our Chinese partners, I negotiated disputes in Chinese.</p>
      <p>On an 800+ unit order for pharmacies nationwide, a sample didn’t fit its housing because the factory started before the file was confirmed. After days of negotiation, the factory remade the full order at its own expense.</p>
      <ul><li>Government procurement bids, won on price, with material, size and finish chosen back from a fixed budget</li><li>Trade-show agreements billed per 1×1 m module, closed early to get more space</li><li>A domestic subcontractor network for steel, painting and acrylic</li><li>A payment rule: smaller amounts by Alipay, larger by international wire</li></ul>`],
    ['Standardization', 12, `<h3>From one-off problem solving to a product line.</h3><p>Custom requests were narrowed to a line of 28 standardized neon designs. The size ceiling came from the largest parcel Korean convenience-store delivery accepts, REALNEON’s retail channel.</p>
      <ul><li>Several vendors and sample sizes tested to land on two box sizes for all 28 designs</li><li>Margins set as low as the math allowed, below the individual-client tier</li><li>VAT, payment and platform fees built into cost before the margin</li><li>A monthly subscription and short-term event rental, with damage checks before a unit goes back out</li></ul>`],
    ['Exhibitions', 13, `<h3>A trade show presence is a space that has to tell a story.</h3><p>Every exhibition started as a feeling the company wanted clients to leave with. I owned the concept, fabrication coordination, print, on-site installation and booth staffing, prepared over two months of nights after full days of orders.</p>
      <ul><li>Competitor booths studied first: sightlines, traffic flow, the first three seconds</li><li>3D floor plans to sequence what a visitor sees first, second and last</li><li>Material and lighting planned with the spatial sequence</li></ul>`, [14, 15]],
    ['Reflection', 16, `<h3>The hardest design problem wasn’t the object.</h3><p>The hardest part was never the neon sign. It was building systems that worked even when I wasn’t the one running them. Pricing, 28 standardized products, vendor relationships, booth design: they all came down to one question. How do I make this not depend on me?</p><p style="margin-top:14px"><a href="https://realneon.co.kr/" target="_blank" rel="noopener" style="border-bottom:1px solid">realneon.co.kr</a></p>`]
  ];
  function realneon(p, root) {
    root.innerHTML = `<article class="pj rn" style="--a:#2f6fe8;--ai:#fff">
      <header class="pj-hero"><p class="pj-kind">${p.year}</p><h1 aria-label="REALNEON"><i class="wordmark"></i></h1><p class="pj-line rn-q">${p.line}</p><p class="lead rn-brief">${p.brief}</p><p class="rv" style="margin-top:18px"><a class="btn light" href="https://realneon.co.kr" target="_blank" rel="noopener" data-cur="Visit">Visit realneon.co.kr &#8599;</a></p>
        <dl class="role-list">${[['Role', 'Design team lead, 2023–24', 'Senior staff, 2022–23'], ['Industry', 'Custom LED signage fabrication', ''], ['Team', '30+ production staff', ''], ['Revenue phase', 'About $40K to $70K a month', ''], ['Setting', 'High customization, tight deadlines, outdoor installs', '']].map((r, i) => `<div class="rv" style="transition-delay:${i * 70}ms"><dt>${r[0]}</dt><dd>${r[1]}${r[2] ? `<span>${r[2]}</span>` : ''}</dd></div>`).join('')}</dl>
        <figure class="pj-heroimg rv">${im(p.hero, 'Laser cutting at the REALNEON studio', true, p.heroR)}</figure>
        <ul class="rn-nums">${[['30–40% → <1%', 'error rate'], ['$40K → $70K', 'monthly revenue'], ['28', 'standardized designs'], ['15+ min', 'saved daily on quoting'], ['30+', 'production staff']].map((n, i) => `<li class="rv" style="transition-delay:${i * 70}ms"><b${/^[0-9]/.test(n[0]) && n[0].length < 8 ? ' data-count' : ''}>${n[0]}</b><span>${n[1]}</span></li>`).join('')}</ul></header>
      <section style="padding-top:0"><h2>Case files</h2><p class="lead" style="margin-top:14px;color:rgba(255,255,255,.7)">Each folder opens as its own window.</p>
        <div class="finder"><nav class="side" aria-label="Case files"><p>REALNEON</p>${RN.map((t, i) => `<button type="button" data-t="${i}" data-cur="Open">${t[0]}</button>`).join('')}</nav><div class="desk2" aria-live="polite"></div></div></section>
      <section><h2>The studio</h2>${slider(['rn-pink', 'rn-rainbow', 'rn-machine', 'rn-cnc', 'rn-laser', 'rn-tape'], 'REALNEON studio photo')}</section>
      ${next(p)}</article>`;
    const deskEl = $('.desk2', root), side = $('.side', root);
    let stack = [];
    const open = (i, from) => {
      const t = RN[i], w = document.createElement('div');
      const pages = [t[1], ...(t[3] || [])].map(n => `<figure>${im('rn-p' + String(n).padStart(2, '0'), `${t[0]}, slide from my portfolio`, true, 16 / 9)}</figure>`).join('');
      w.className = 'w2 new';
      w.innerHTML = `<header><div class="lights"><button type="button" class="l-close" aria-label="Close window"></button><button type="button" class="l-min" aria-label="Close window"></button><button type="button" class="l-full" aria-label="Close window"></button></div>${t[0]}</header><div class="in">${still ? '' : '<div class="w2ld"><b></b></div>'}<div>${t[2]}</div><div>${pages}</div></div>`;
      if (!still) setTimeout(() => { const l = w.querySelector('.w2ld'); l && l.remove(); }, 760);
      if (from) { const a = from.getBoundingClientRect(), b = deskEl.getBoundingClientRect(); w.style.setProperty('--ox', `${a.left - b.left}px`); w.style.setProperty('--oy', `${a.top - b.top}px`); }
      deskEl.appendChild(w); stack.push(w); restack();
      $$('.side button', root).forEach(b => b.setAttribute('aria-current', +b.dataset.t === i));
      $('.lights', w).addEventListener('click', () => close(w));
    };
    const close = w => { if (stack.length < 2) return; w.classList.add('gone'); stack = stack.filter(x => x !== w); setTimeout(() => w.remove(), 400); restack(); const top = stack[stack.length - 1]; $$('.side button', root).forEach(b => b.setAttribute('aria-current', RN[+b.dataset.t][0] === top.querySelector('header').textContent)); };
    const restack = () => { while (stack.length > 4) stack.shift().remove(); stack.forEach((w, k) => { const d = stack.length - 1 - k; w.classList.toggle('back1', d === 1); w.classList.toggle('back2', d >= 2); w.style.zIndex = k; w.style.visibility = d > 2 ? 'hidden' : ''; }); };
    side.addEventListener('click', e => { const b = e.target.closest('[data-t]'); if (b) open(+b.dataset.t, b); });
    open(0);
    const stops = [arrive(root)]; wireSliders(root);
    return () => stops.forEach(f => f());
  }

  /* ================= Project Resonance ================= */
  const SYS = [['res-03', 'Core Interface Matrix', 'Balances the flow between wearer and Core to prevent overload.'], ['res-04', 'Containment Cell', 'Each hex cell isolates one Core fragment in stabilizing gel.'], ['res-05', 'Thermal Regulation', 'Cooling gel circulates the moment the Core raises body heat.'], ['res-06', 'Bio-Electronic Network', 'Energy and data flow from the Core like a circulatory system.'], ['res-07', 'Adaptive Medical', 'Injectors deploy the instant trauma is detected.'], ['res-08', 'Voice Interface', 'Speech is captured at the throat. No visible device.'], ['res-09', 'Communication Array', 'Encrypted transmission concealed within the shoulder structure.']];
  const STAGES = ['Heat absorption', 'Neural amplification', 'Energy release', 'Overheating and neural overload'];
  const FRAME = ['Sketch as structure', 'Presentation format', 'Silhouette goals', 'CMF direction', 'Garment construction', 'Style and mood', 'Negative prompt'];
  function resonance(p, root) {
    root.innerHTML = `<article class="pj rs" style="--a:#1ec8ff;--ai:#05070a">
      <header class="pj-hero rs-hero"><canvas aria-hidden="true"></canvas><p class="pj-kind">${p.kind}, ${p.year}</p><h1 aria-label="Project Resonance">${split('Project')}<br>${split('Resonance')}</h1><p class="pj-line">${p.line}</p>
        <figure class="pj-heroimg rv">${im('res-00', 'Operatives in white armored suits with hexagonal chest cells', true, ratio('res-00', .75))}</figure></header>
      <section class="two"><h2>The world</h2><div><p class="lead">In a world shaped by the Core, a material accidentally created by Project Resonance, most people can’t safely interact with its power. Only a rare few can form a resonance with it.</p>
        <p class="lead">The Authority of Resonance Control, A.R.C., recruits them and equips them with bio-electronic suits built to contain and control their abilities.</p></div></section>
      <section class="film"><div class="two"><div><h2>The world, in motion</h2><p class="lead" style="margin-top:18px">A minute inside the Resonance world — the Core, the suits, and the people who carry them.</p></div><video src="media/resonance.mp4" poster="media/resonance.jpg" muted loop playsinline preload="metadata" aria-label="Project Resonance concept film"></video></div></section>
      <section><h2>Concept shots</h2><p class="lead" style="margin-top:18px">Stills from the same world: the base, the vaults, SAM on the bench.</p>${slider(['rs-c1', 'rs-c2', 'rs-c3', 'rs-c4', 'rs-c5', 'rs-c6'], 'Project Resonance concept shot')}</section>
      <section><h2>Hold the Core.</h2><p class="lead" style="margin-top:14px">Press and hold to resonate. Let go before it overloads.</p>
        <div class="core-box"><div><div class="core" role="button" tabindex="0" aria-label="Hold to resonate" data-cur="Hold"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="48" pathLength="100" stroke-dasharray="0 100"/></svg><b>Hold</b></div></div>
        <div><ol class="stages">${STAGES.map(s => `<li><i></i>${s}</li>`).join('')}</ol><p class="core-msg" aria-live="polite"></p></div></div></section>
      <section class="two"><h2>Cells and rank</h2><div><p class="lead">Each hexagonal cell on the chest seals a single Core fragment. The number of cells shows the wearer’s resonance capacity and rank.</p>
        <div class="hexes" role="group" aria-label="Chest cells">${Array.from({ length: 12 }, (_, i) => `<button type="button" aria-pressed="${i < 3}" aria-label="Cell ${i + 1}" data-cur="Seal"></button>`).join('')}</div><p class="cap-out" aria-live="polite"></p></div></section>
      <section><h2>Seven systems in one suit</h2><div class="scan"><div class="scan-list">${SYS.map((s, i) => `<button type="button" data-i="${i}" aria-pressed="${i === 0}"><b>${s[1]}</b><span>${s[2]}</span></button>`).join('')}</div>
        <div class="scan-view">${im(SYS[0][0], SYS[0][1], true)}</div></div></section>
      <section class="two"><h2>Method</h2><div><p class="lead">My hand sketch set the silhouette, proportion, panel placement and garment layout. Across 30 prompts only the content changed; the 7-part structure stayed the same, so every decision stayed mine and every result stayed comparable.</p>
        <div class="prompt">${FRAME.map(f => `<span>${f}</span>`).join('')}</div><p style="margin-top:20px"><button type="button" class="btn" data-build data-cur="Build">Build a prompt</button></p><p class="small" style="margin-top:16px">Images created with Nano Banana Pro.</p></div></section>
      <section><h2>Frames</h2>${slider(['res-01', 'res-02', 'res-00'], 'Project Resonance image')}</section>
      ${next(p)}</article>`;
    const stops = [arrive(root)]; wireSliders(root);
    const vid = $('video', root);
    if (vid) { const vio = new IntersectionObserver(es => es.forEach(e => (e.isIntersecting ? vid.play().catch(() => {}) : vid.pause())), { root, threshold: .3 }); vio.observe(vid); stops.push(() => vio.disconnect()); }

    /* drifting core fragments in the hero; the pointer pushes them */
    const cv = $('canvas', root), ctx = cv.getContext('2d'), hero = $('.rs-hero', root);
    let frags = [], mx = -999, my = -999, raf = 0, alive = true;
    const fit = () => { const k = Math.min(devicePixelRatio || 1, 2); cv.width = hero.clientWidth * k; cv.height = hero.clientHeight * k; ctx.setTransform(k, 0, 0, k, 0, 0);
      frags = Array.from({ length: 34 }, (_, i) => ({ x: Math.random() * hero.clientWidth, y: Math.random() * hero.clientHeight * .5, r: 6 + Math.random() * 14, a: Math.random() * 6, va: (Math.random() - .5) * .01, vx: 0, vy: 0, s: 3 + (i % 5), ph: Math.random() * 6 })); };
    fit();
    hero.addEventListener('pointermove', e => { const r = hero.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; });
    hero.addEventListener('pointerleave', () => (mx = my = -999));
    const draw = t => {
      if (!alive) return;
      ctx.clearRect(0, 0, hero.clientWidth, hero.clientHeight);
      frags.forEach(f => {
        const dx = f.x - mx, dy = f.y - my, d = Math.hypot(dx, dy);
        if (d < 140) { f.vx += dx / d * .6; f.vy += dy / d * .6; }
        f.vx *= .92; f.vy *= .92; f.x += f.vx + Math.sin(t / 1600 + f.ph) * .2; f.y += f.vy + Math.cos(t / 1900 + f.ph) * .15; f.a += f.va;
        ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.a); ctx.beginPath();
        for (let k = 0; k < f.s + 3; k++) { const q = k / (f.s + 3) * Math.PI * 2, rr = f.r * (.7 + .3 * Math.sin(k * 7 + f.ph)); ctx.lineTo(Math.cos(q) * rr, Math.sin(q) * rr); }
        ctx.closePath(); ctx.fillStyle = '#1b1f24'; ctx.fill();
        ctx.strokeStyle = `rgba(30,200,255,${.5 + .5 * Math.sin(t / 500 + f.ph)})`; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(-f.r * .4, 0); ctx.lineTo(f.r * .1, f.r * .3); ctx.lineTo(f.r * .4, -f.r * .2); ctx.stroke();
        ctx.restore();
      });
      raf = requestAnimationFrame(draw);
    };
    if (!still) raf = requestAnimationFrame(draw);
    addEventListener('resize', fit);

    /* hold the core */
    const core = $('.core', root), ring = $('circle', core), lis = $$('.stages li', root), msg = $('.core-msg', root), lbl = $('b', core);
    let k = 0, holding = false, cRaf = 0, last = 0, cool = false;
    const paint = () => {
      core.style.setProperty('--k', k.toFixed(3)); ring.setAttribute('stroke-dasharray', `${k * 100} 100`);
      const st = Math.min(3, Math.floor(k * 4)); lis.forEach((li, i) => { li.classList.toggle('on', k > 0 && i <= st); li.classList.toggle('red', k >= 1 && i === 3); });
    };
    const loop = now => {
      const dt = Math.min(50, now - last); last = now;
      k = clamp(k + (holding ? dt / 4200 : -dt / 900));
      paint();
      if (k >= 1 && !cool) { cool = true; holding = false; core.classList.add('hot'); lbl.textContent = 'Overload'; msg.textContent = 'Overload. This is what the suit is built to prevent.'; setTimeout(() => { core.classList.remove('hot'); lbl.textContent = 'Hold'; cool = false; }, 1400); }
      cRaf = (holding || k > 0) ? requestAnimationFrame(loop) : 0;
    };
    const down = e => { if (cool) return; e.preventDefault(); holding = true; msg.textContent = ''; lbl.textContent = 'Resonating'; last = performance.now(); if (!cRaf) cRaf = requestAnimationFrame(loop); };
    const up = () => { if (!holding) return; holding = false; lbl.textContent = 'Hold'; const st = Math.floor(k * 4); msg.textContent = k > .02 ? `Released at ${STAGES[Math.min(3, st)].toLowerCase()}. Stable.` : ''; };
    core.addEventListener('pointerdown', down); addEventListener('pointerup', up); core.addEventListener('pointercancel', up);
    core.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) down(e); });
    core.addEventListener('keyup', e => { if (e.key === ' ' || e.key === 'Enter') up(); });

    /* cells */
    const hexes = $$('.hexes button', root), out = $('.cap-out', root);
    const tally = () => { const n = hexes.filter(h => h.getAttribute('aria-pressed') === 'true').length; out.textContent = `${n} ${n === 1 ? 'fragment' : 'fragments'} sealed. ${n > 8 ? 'A rare capacity.' : n > 4 ? 'Higher capacity, higher rank.' : 'An entry-level suit.'}`; };
    $('.hexes', root).addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); tally(); });
    tally();

    /* scanner */
    const view = $('.scan-view', root), vimg = $('img', view), sbt = $$('.scan-list button', root);
    let si = 0, touched = false;
    const scan = i => { si = i; sbt.forEach((b, j) => b.setAttribute('aria-pressed', j === i)); vimg.src = `img/${SYS[i][0]}.webp`; vimg.alt = SYS[i][1]; view.classList.remove('go'); void view.offsetWidth; view.classList.add('go'); };
    $('.scan-list', root).addEventListener('click', e => { const b = e.target.closest('button'); if (b) { touched = true; scan(+b.dataset.i); } });
    const st = setInterval(() => { if (!touched && !still) scan((si + 1) % SYS.length); }, 3600);

    /* prompt builder */
    const parts = $$('.prompt span', root); let bt = [];
    $('[data-build]', root).addEventListener('click', () => { bt.forEach(clearTimeout); parts.forEach(s => s.classList.remove('on')); bt = parts.map((s, i) => setTimeout(() => s.classList.add('on'), 140 * i + 60)); });

    return () => { alive = false; cancelAnimationFrame(raf); cancelAnimationFrame(cRaf); clearInterval(st); bt.forEach(clearTimeout); removeEventListener('resize', fit); removeEventListener('pointerup', up); stops.forEach(f => f()); };
  }

  OS.project = (p, root) => {
    const down = p.id === 'realneon' ? realneon(p, root) : p.id === 'resonance' ? resonance(p, root) : shoe(p, root);
    if (still) return down;
    /* a short, project-colored loading screen, like an app starting */
    const bg = p.id === 'realneon' ? '#0b1024' : p.id === 'resonance' ? '#05070a' : p.bg;
    const ink = p.cut ? p.ink : '#fff';
    const face = p.id === 'realneon' ? '<i class="wordmark" style="width:min(60%,420px)"></i>' : `<b>${p.name}</b>`;
    const ld = document.createElement('div');
    ld.className = 'pj-load' + (p.id === 'realneon' ? ' rn' : '');
    ld.style.background = bg; ld.style.color = ink;
    ld.innerHTML = `${face}<i class="plbar"><b></b></i>`;
    root.prepend(ld);
    const t = setTimeout(() => ld.remove(), 1350);
    return () => { clearTimeout(t); ld.remove(); down && down(); };
  };
})();
