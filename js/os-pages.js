/* Inner pages: Work (a stack of folders), Story, Contact.
   Each function fills #page and may return a teardown function. Project pages open in the window (os-project.js). */
(() => {
  const { S, P, $, $$, clamp, lerp, still, fine, view } = OS;
  const N = P.length;

  /* ================= work: the archive — a clean row of folders ================= */
  OS.pages.work = page => {
    page.innerHTML = `<section class="arch">
      <h2 class="arch-t">Archive</h2>
      <div class="agrid">${P.map((p, i) => `<a class="af" style="--c:${p.bg};--d:${i}" href="#${p.id}" data-cur="Open" aria-label="${p.name} — ${p.kind}">
        <span class="af3"><span class="af-ph">${OS.pic(p, 'decoding="async"').replace('src="img/', 'src="img/t-')}</span><i class="af-back"></i><i class="af-front"></i></span>
        <span class="af-lab"><i>${String(i + 1).padStart(2, '0')}</i><b>${p.name}</b><small>${p.kind}</small></span></a>`).join('')}
      <div class="af soon" style="--c:#a7b0bf;--d:${N}" role="button" tabindex="0" data-cur="Soon" aria-label="PUMA SCADpro, coming soon">
        <span class="af3"><i class="af-back"></i><i class="af-front"></i></span>
        <span class="af-lab"><i>${String(N + 1).padStart(2, '0')}</i><b>PUMA &#215; SCADpro</b><small>Coming soon</small></span></div></div></section>`;
    page.addEventListener('click', e => { if (e.target.closest('.af.soon')) OS.toast('PUMA × SCADpro is still being filed. Coming soon.'); });
    if (!fine) page.addEventListener('click', e => {
      const a = e.target.closest('a.af'); if (!a) return;
      if (matchMedia('(max-width:760px)').matches) return;
      if (!a.classList.contains('peek')) { e.preventDefault(); $$('.af.peek', page).forEach(x => x.classList.remove('peek')); a.classList.add('peek'); }
    });
    return () => {};
  };

  /* ================= story ================= */
  const CH = [
    ['Seoul', 'I’m Gahyun. Some call me Emily. I’m from Seoul.', '#4b46e5', '#ff4fa3', '#c6ff4d'],
    ['China and Canada', 'I grew up across China and Canada, which taught me to understand a new place fast.', '#ff8a2a', '#ff4fa3', '#ffd60a'],
    ['London, Ontario', 'H.B. Beal Secondary School, Visual Arts. 2017 to 2020.', '#35c8ff', '#4b46e5', '#c6ff4d'],
    ['Visual effects', 'I trained in visual effects first. The visual storytelling stayed with me.', '#a78bfa', '#ff4fa3', '#35c8ff'],
    ['Brand design', 'During the pandemic I studied remotely and interned on a franchise brand design team.', '#a78bfa', '#35c8ff', '#ff4fa3'],
    ['Freelance', 'Freelance logo designer, 2021 to 2022, running clients and timelines on my own.', '#c6ff4d', '#35c8ff', '#4b46e5'],
    ['REALNEON', 'Senior staff, then design team lead, 2022 to 2024. I learned how things get made, priced and shipped.', '#ff2d8a', '#ffd60a', '#35e0ff'],
    ['SCAD Atlanta', 'B.F.A. Industrial Design with a minor in Sneaker Design. Expected 2028.', '#ff8a2a', '#a78bfa', '#4b46e5'],
    ['Footwear', 'Now I design shoes, starting with the person in them.', '#0a0a0c', '#4b46e5', '#c6ff4d']
  ];
  const KIT = {
    Digital: ['Rhino', 'Maya', 'ZBrush', 'SolidWorks', 'Substance 3D Painter', 'Vizcom', 'Weavy', 'Flora', 'Figma', 'Illustrator', 'Photoshop', 'InDesign', 'After Effects'],
    Shop: ['Woodworking', 'CNC machining', 'Laser cutting', '3D printing', 'Shop machinery', 'Hand prototyping'],
    Languages: ['Korean, native', 'English, fluent', 'Chinese, fluent', 'Japanese, conversational']
  };
  const GLOW = { Digital: '#4b46e5', Shop: '#ff8a2a', Languages: '#ff4fa3' };
  OS.pages.story = page => {
    const row = (a, b) => `<div><dt>${a}</dt><dd>${b}</dd></div>`;
    page.innerHTML = `
      <section class="wheel" aria-label="Story so far">
        <ol>${CH.map((c, i) => `<li data-i="${i}"><button type="button" data-cur="Pick">${c[0]}</button></li>`).join('')}</ol>
        <div class="orb" aria-hidden="true"><i class="b1"></i><i class="b2"></i><i class="b3"></i></div>
        <p class="say" aria-live="polite"></p>
        <p class="wheel-tip">${fine ? 'Scroll the list, or pick a word.' : 'Tap a word.'}</p>
      </section>
      <section class="about">
        <figure><img src="img/candid.webp" alt="Gahyun Lee reviewing sketches with her team at SCAD" data-zoom data-cur="Zoom" draggable="false"></figure>
        <div><h2>I design the thing and the system around it.</h2>
          <dl class="facts">${row('2017–2020', 'H.B. Beal Secondary School, Visual Arts, London, Ontario')}${row('2020–2021', 'Franchise brand design team, design intern')}${row('2021–2022', 'Freelance logo designer')}${row('2022–2024', 'REALNEON, senior staff then design team lead')}${row('Now', 'SCAD Atlanta, B.F.A. Industrial Design, minor in Sneaker Design, expected 2028')}</dl>
          <div class="vfxr"><img src="img/st-vfx1.webp" alt="A Maya environment I modeled, shaded and lit" data-zoom data-cur="Zoom" draggable="false" loading="lazy"><img src="img/st-vfx2.webp" alt="The same environment as a wireframe render" data-zoom data-cur="Zoom" draggable="false" loading="lazy"></div>
          <p class="vfx-cap">Where the renders come from: before industrial design I studied VFX — this environment was modeled, shaded and lit in Maya. Left, the final frame. Right, the wireframe underneath.</p>
        </div>
      </section>
      <section class="kit"><h2>Toolkit</h2>
        <div class="panel"><div class="cities kit-sw" role="group" aria-label="Toolkit">${Object.keys(KIT).map(k => `<button type="button" data-k="${k}" data-cur="Open" aria-pressed="false">${k}</button>`).join('')}</div><div class="chips" aria-live="polite"></div></div>
      </section>`;
    const wheel = $('.wheel', page), items = $$('li', wheel), say = $('.say', wheel), orb = $('.orb', wheel);
    let idx = 0, cur = -3, raf = 0, alive = true;
    const set = i => {
      i = clamp(i, 0, CH.length - 1); if (i === idx && say.textContent) return; idx = i;
      const c = CH[i];
      items.forEach((li, k) => li.classList.toggle('on', k === i));
      say.textContent = c[1]; say.classList.remove('swap'); void say.offsetWidth; say.classList.add('swap');
      orb.style.setProperty('--c1', c[2]); orb.style.setProperty('--c2', c[3]); orb.style.setProperty('--c3', c[4]);
      if (!raf) raf = requestAnimationFrame(frame);
    };
    const frame = () => {
      raf = 0; if (!alive) return;
      cur = still ? idx : lerp(cur, idx, .15); if (Math.abs(cur - idx) < .001) cur = idx;
      const wide = view.clientWidth > 760, R = wide ? 480 : 400;
      items.forEach((li, k) => {
        const d = k - cur, a = d * .105;
        li.style.transform = `translate(${(Math.cos(a) - 1) * R}px,${Math.sin(a) * R}px) translateY(-50%) rotate(${a}rad)`;
        li.style.opacity = clamp(1.2 - Math.abs(d) / 3.4);
      });
      if (wide) { const b = $('button', items[idx]); say.style.left = b.getBoundingClientRect().right - wheel.getBoundingClientRect().left + 22 + 'px'; say.style.top = '50%'; say.style.translate = '0 -50%'; say.style.maxWidth = '24ch'; }
      else say.removeAttribute('style');
      if (cur !== idx) raf = requestAnimationFrame(frame);
    };
    let acc = 0, wt = 0;
    wheel.addEventListener('wheel', e => {
      const dir = Math.sign(e.deltaY);
      if ((dir < 0 && idx === 0) || (dir > 0 && idx === CH.length - 1)) return;
      e.preventDefault(); acc += e.deltaY;
      if (Math.abs(acc) > 46 && !wt) { set(idx + dir); acc = 0; wt = setTimeout(() => (wt = 0), 190); }
    }, { passive: false });
    wheel.addEventListener('click', e => { const li = e.target.closest('li'); if (li) set(+li.dataset.i); });
    wheel.addEventListener('keydown', e => { if (e.key === 'ArrowDown') { e.preventDefault(); set(idx + 1); } else if (e.key === 'ArrowUp') { e.preventDefault(); set(idx - 1); } });
    const onResize = () => { if (!raf) raf = requestAnimationFrame(frame); };
    addEventListener('resize', onResize);
    set(0);

    const chips = $('.chips', page), knobs = $$('.kit-sw button', page);
    const light = k => {
      knobs.forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k));
      chips.innerHTML = KIT[k].map((t, i) => `<span class="chip${t === OS.kitHot ? ' hot' : ''}" style="--i:${i}">${t}</span>`).join('');
    };
    $('.kit-sw', page).addEventListener('click', e => { const b = e.target.closest('button'); if (b) light(b.dataset.k); });
    light('Digital');
    /* the line beside the portrait types itself in */
    const abH2 = $('.about h2', page), abText = abH2.textContent;
    const ioT = new IntersectionObserver(es => { if (!es[0].isIntersecting) return; ioT.disconnect(); abH2.style.minHeight = abH2.offsetHeight + 'px'; OS.typeIn(abH2, abText, 34); }, { root: view, threshold: .5 });
    ioT.observe(abH2);
    OS.pages.story.toKit = () => { const kit = $('.kit', page); if (!kit) return; light('Digital'); kit.scrollIntoView({ behavior: still ? 'auto' : 'smooth' }); setTimeout(() => (OS.kitHot = ''), 400); };
    if (OS.kitHot) setTimeout(OS.pages.story.toKit, 350);
    return () => { alive = false; ioT.disconnect(); removeEventListener('resize', onResize); OS.pages.story.toKit = null; };
  };

  /* ================= contact: message bubbles drop in and pile up. Grab one and throw it. ================= */
  const I = d => `<svg viewBox="0 0 24 24" fill="none" stroke="#1d1a4a" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const ICONS = {
    bell: I('<path d="M6 16V11a6 6 0 0 1 12 0v5l1.500 2h-15zM10 20.500a2.200 2.200 0 0 0 4 0"/>'),
    phone: I('<path d="M5 4.500l3.500-.5 1.500 4-2 1.500a11 11 0 0 0 6.500 6.500l1.500-2 4 1.500-.5 3.500a2 2 0 0 1-2 1.500A16 16 0 0 1 3.500 6.500a2 2 0 0 1 1.500-2z"/>'),
    mail: I('<rect x="3.500" y="6" width="17" height="12" rx="2"/><path d="M4 7l8 6 8-6"/>'),
    pic: I('<rect x="4" y="5" width="16" height="14" rx="2.500"/><circle cx="9" cy="10" r="1.600"/><path d="M5 17l5-4.500 3.500 3 2.500-2 3 3"/>'),
    wave: I('<path d="M3 12v0M6 9v6M9 6v12M12 10v4M15 7v10M18 10v4M21 12v0"/>')
  };
  /* [content, look, width, height, radius, font size] in px at a 1280px wide window */
  const BUBS = [
    ['Hi Gahyun', 'g1 tail', 210, 76, 38], ['Saw your portfolio', 'gw tailr', 300, 78, 39], ['안녕하세요', 'g2 tail', 200, 76, 38], ['LOL', 'gw', 128, 118, 30, 23],
    ['Coffee in Atlanta?', 'g4 tailr', 300, 80, 36], ['Internship?', 'g1 tail', 210, 76, 38], ['Right now', 'g2', 168, 120, 30], ['incoming call', 'g4 tail', 250, 72, 36],
    [ICONS.phone, 'g4', 110, 110, 28], ['+1 new message', 'g1 tailr', 270, 76, 38], ['see ya', 'g4 tail', 160, 128, 30], [ICONS.bell, 'g3', 118, 118, 28],
    ['Long time no see', 'gw tail', 330, 86, 43], ['', 'g3', 230, 84, 42], ['idk', 'gw tailr', 120, 96, 26], [ICONS.wave, 'g4', 200, 70, 35],
    ['To be honest', 'g4 tailr', 250, 72, 36], [ICONS.mail, 'g1', 104, 104, 34], ['BYE', 'g2 tail', 150, 74, 36], [ICONS.pic, 'g3', 106, 106, 28], ['Say hello', 'gw tail', 230, 82, 40, 22],
    ['Too much information', 'gw tailr', 340, 80, 40], ['+20 new messages', 'g1 tail', 300, 78, 39], ['Sup', 'g2', 130, 100, 28]
  ];
  OS.pages.contact = page => {
    const L = S.links;
    const link = (url, label) => `<a href="${url}" target="_blank" rel="noopener">${label}</a>`;
    const T = [
      [0, 'Hi Gahyun. Where can I reach you?'],
      [1, `<a href="mailto:${S.email}">${S.email}</a><button type="button" class="copy" data-cur="Copy">Copy</button>`],
      [0, 'Can I see your resume?'], [1, '<a href="files/GahyunLee_Resume.pdf?v=2026b" target="_blank" rel="noopener">Resume, PDF &#8599;</a>'],
      [0, 'Are you on LinkedIn?'], [1, L.linkedin ? link(L.linkedin, 'linkedin.com/in/emilygahyunlee') : '<i>LinkedIn is coming soon.</i>'],
      [0, 'Instagram?'], [1, L.instagram ? link(L.instagram, '@gahyun_in_design') : '<i>Instagram is coming soon.</i>'],
      [0, 'Where are you based?'], [1, 'Atlanta, Georgia. I study industrial design at SCAD.']
    ];
    page.innerHTML = `
      <section class="pile" aria-label="Say hello"><h1>Say hello<small>Scroll down for the details.</small></h1><p class="pile-hint">${fine ? 'Grab a bubble and throw it.' : ''}</p></section>
      <section class="thread"><ol>${T.map((m, i) => `<li class="msg${m[0] ? ' me' : ''}" style="--i:${i}">${m[1]}</li>`).join('')}</ol><p>Replies come from Atlanta time.</p></section>`;
    const pile = $('.pile', page), thread = $('.thread', page);
    const io = new IntersectionObserver(es => es.forEach(en => en.isIntersecting && thread.classList.add('seen')), { root: view, threshold: .25 });
    io.observe(thread);
    $('.copy', page).addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(S.email); OS.toast('Email address copied.'); } catch (err) { OS.toast('Copy did not work here. The address is ' + S.email); }
    });

    const M = window.Matter;
    if (!M) return () => io.disconnect();
    const { Engine, Bodies, Body, Composite, Constraint, Query, Runner } = M;
    const engine = Engine.create({ gravity: { y: 1.1 } }), world = engine.world;
    let W = pile.clientWidth, H = pile.clientHeight, walls = [];
    const k = () => clamp(W / 1150, .6, 1.2) * 1.1;
    const setWalls = () => {
      walls.forEach(w => Composite.remove(world, w));
      const t = 200;
      walls = [Bodies.rectangle(W / 2, H + t / 2, W * 3, t, { isStatic: true }), Bodies.rectangle(-t / 2, H / 2, t, H * 4, { isStatic: true }), Bodies.rectangle(W + t / 2, H / 2, t, H * 4, { isStatic: true })];
      Composite.add(world, walls);
    };
    setWalls();
    const items = [];
    const LIST = Array.from({ length: clamp(Math.round(W * H / 26000), 18, 34) }, (_, i) => BUBS[i % BUBS.length]);
    LIST.forEach((b, i) => {
      const s = k(), w = b[2] * s, h = b[3] * s, el = document.createElement('div');
      el.className = 'bub ' + b[1]; el.innerHTML = b[0]; el.dataset.cur = 'Grab';
      Object.assign(el.style, { width: w + 'px', height: h + 'px', '--rad': Math.min(b[4] * s, h / 2) + 'px', '--fs': (b[5] || 19) * Math.max(s, .8) + 'px' });
      el.style.setProperty('--rad', Math.min(b[4] * s, h / 2) + 'px'); el.style.setProperty('--fs', (b[5] || 19) * Math.max(s, .8) + 'px');
      pile.appendChild(el);
      const body = Bodies.rectangle(W * (.1 + .8 * ((i * 37) % 100) / 100), -h - i * 60 * s, w, h, { chamfer: { radius: Math.min(b[4] * s, h / 2) * .9 }, restitution: .25, friction: .5, density: .002, angle: ((i * 53) % 30 - 15) * Math.PI / 180 });
      items.push({ el, body, w, h, born: i * (still ? 0 : 90) });
    });
    const t0 = performance.now();
    let added = 0, raf = 0, alive = true, last = performance.now();
    const loop = now => {
      if (!alive) return;
      while (added < items.length && now - t0 > items[added].born) { Composite.add(world, items[added].body); items[added].el.classList.add('in'); added++; }
      Engine.update(engine, Math.min(32, now - last)); last = now;
      items.forEach(({ el, body, w, h }) => { el.style.transform = `translate(${body.position.x - w / 2}px,${body.position.y - h / 2}px) rotate(${body.angle}rad)`; });
      raf = requestAnimationFrame(loop);
    };
    /* run only while the pile is on screen */
    const vis = new IntersectionObserver(es => { const on = es[0].isIntersecting; if (on && !raf) { last = performance.now(); raf = requestAnimationFrame(loop); } else if (!on && raf) { cancelAnimationFrame(raf); raf = 0; } }, { root: view });
    vis.observe(pile);

    /* grab and throw */
    let grab = null, gEl = null;
    const local = e => { const r = pile.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    pile.addEventListener('pointerdown', e => {
      const el = e.target.closest('.bub'); if (!el) return;
      const it = items.find(x => x.el === el); if (!it) return;
      const p = local(e);
      grab = Constraint.create({ pointA: p, bodyB: it.body, pointB: { x: p.x - it.body.position.x, y: p.y - it.body.position.y }, stiffness: .2, damping: .1, length: 0 });
      Composite.add(world, grab); gEl = el; el.classList.add('grab'); el.setPointerCapture(e.pointerId);
    });
    pile.addEventListener('pointermove', e => { if (grab) grab.pointA = local(e); });
    const drop = () => { if (!grab) return; Composite.remove(world, grab); grab = null; gEl && gEl.classList.remove('grab'); gEl = null; };
    pile.addEventListener('pointerup', drop); pile.addEventListener('pointercancel', drop);
    /* tap empty space to drop one more bubble back in from the top */
    pile.addEventListener('click', e => {
      if (e.target.closest('.bub')) return;
      const it = items[Math.floor(Math.random() * items.length)], p = local(e);
      Body.setPosition(it.body, { x: clamp(p.x, it.w / 2, W - it.w / 2), y: -it.h }); Body.setVelocity(it.body, { x: 0, y: 4 }); Body.setAngularVelocity(it.body, (Math.random() - .5) * .2);
    });
    const onResize = () => { W = pile.clientWidth; H = pile.clientHeight; setWalls(); items.forEach(it => { if (it.body.position.x > W) Body.setPosition(it.body, { x: W - it.w, y: 0 }); }); };
    addEventListener('resize', onResize);
    return () => { alive = false; cancelAnimationFrame(raf); io.disconnect(); vis.disconnect(); removeEventListener('resize', onResize); Engine.clear(engine); };
  };
})();
