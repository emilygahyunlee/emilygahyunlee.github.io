/* Alias: a small spider lives under the outsole section.
   It drops in on a thread, follows the cursor with a real alternating gait
   (each leg plants, then steps when it falls too far behind), and leaves silk behind it.
   Drawn in code, no image. Runs only while the section is on screen. */
(() => {
  const OS = window.OS;
  const TAU = Math.PI * 2;
  const rot = (x, y, a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const ease = t => 1 - Math.pow(1 - t, 3);
  const angLerp = (a, b, t) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return a + d * t; };

  OS.spider = (sec, still) => {
    const cv = document.createElement('canvas');
    cv.className = 'spider-cv'; cv.setAttribute('aria-hidden', 'true');
    sec.appendChild(cv);
    const ctx = cv.getContext('2d');
    let W = 0, H = 0, dpr = 1, S = 1;

    /* legs in body space (x forward, y to the side): hip on the body, foot at rest */
    const HIPS = [[9, 5], [5, 7], [1, 7], [-3, 6]];
    const RESTS = [[40, 46], [16, 58], [-10, 58], [-34, 44]];
    const legs = [];
    for (let s = -1; s <= 1; s += 2) for (let i = 0; i < 4; i++) legs.push({ s, i, g: (i + (s > 0 ? 1 : 0)) % 2, foot: [0, 0], from: [0, 0], to: [0, 0], t: 1 });

    const sp = { x: 0, y: -80, h: Math.PI / 2, vx: 0, vy: 0 };
    let mode = 'drop', dropT = 0, dropY = 0, target = null, raf = 0, last = 0, onScreen = false, idle = 0;
    const silk = [], links = [];
    let lastAnchor = null, travelled = 0, top = [0, 0];

    const size = () => {
      dpr = Math.min(devicePixelRatio || 1, 1.75);
      W = sec.offsetWidth; H = sec.offsetHeight; /* layout size: ignores the window's opening scale */ S = W < 700 ? .72 : 1;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      cv.style.width = W + 'px'; cv.style.height = H + 'px';
      if (W && mode === 'drop' && dropT === 0) {
        /* drop in at the far left, beside the text, clear of the sketch */
        sp.x = dropX(); dropY = Math.min(H * .34, 260); top = [sp.x, 0]; }
    };

    const dropX = () => { const tx = sec.querySelector('.flip-txt'); return Math.max(44 * S, (tx ? tx.offsetLeft : 120) - 70 * S); };
    const restOf = l => { const [rx, ry] = RESTS[l.i]; const [x, y] = rot(rx * S, ry * S * l.s, sp.h); return [sp.x + x, sp.y + y]; };
    const hipOf = l => { const [hx, hy] = HIPS[l.i]; const [x, y] = rot(hx * S, hy * S * l.s, sp.h); return [sp.x + x, sp.y + y]; };
    const plantAll = () => legs.forEach(l => { l.foot = restOf(l); l.t = 1; });

    function anchor(p) {
      const a = [p[0], p[1]];
      if (lastAnchor) links.push([lastAnchor, a]);
      let best = null, bd = 190 * S;
      for (const o of silk) { if (o === lastAnchor) continue; const d = dist(o, a); if (d < bd && d > 30 * S) { bd = d; best = o; } }
      if (best) links.push([best, a]);
      silk.push(a); lastAnchor = a;
      if (silk.length > 70) { const old = silk.shift(); for (let k = links.length - 1; k >= 0; k--) if (links[k][0] === old || links[k][1] === old) links.splice(k, 1); }
    }
    const tail = () => { const [x, y] = rot(-34 * S, 0, sp.h); return [sp.x + x, sp.y + y]; };

    function step(dt) {
      let busy = false;
      if (mode === 'drop') {
        if (!W) return true;
        dropT = Math.min(1, dropT + dt / 1.5);
        sp.y = -80 + (dropY + 80) * ease(dropT);
        sp.h = Math.PI / 2 + Math.sin(dropT * 9) * .12 * (1 - dropT);
        plantAll();
        if (dropT >= 1) { mode = 'walk'; anchor(top); anchor(tail()); }
        return true;
      }
      /* walk toward the cursor */
      if (target) {
        const dx = target[0] - sp.x, dy = target[1] - sp.y, d = Math.hypot(dx, dy);
        const want = d > 8 ? Math.min(230 * S, d * 3) : 0;
        const tvx = d > 8 ? dx / d * want : 0, tvy = d > 8 ? dy / d * want : 0;
        sp.vx += (tvx - sp.vx) * Math.min(1, dt * 7); sp.vy += (tvy - sp.vy) * Math.min(1, dt * 7);
      } else { sp.vx *= .86; sp.vy *= .86; }
      const v = Math.hypot(sp.vx, sp.vy);
      if (v > 4) {
        sp.x += sp.vx * dt; sp.y += sp.vy * dt;
        sp.x = Math.max(30, Math.min(W - 30, sp.x)); sp.y = Math.max(30, Math.min(H - 30, sp.y));
        sp.h = angLerp(sp.h, Math.atan2(sp.vy, sp.vx), Math.min(1, dt * 8));
        travelled += v * dt;
        if (travelled > 70 * S) { travelled = 0; anchor(tail()); }
        busy = true;
      }
      /* gait: a leg steps when it falls behind, one diagonal group at a time */
      const moving = legs.filter(l => l.t < 1);
      const group = moving.length ? moving[0].g : null;
      for (const l of legs) {
        if (l.t < 1) {
          l.t = Math.min(1, l.t + dt / .09);
          const k = ease(l.t); l.foot = [l.from[0] + (l.to[0] - l.from[0]) * k, l.from[1] + (l.to[1] - l.from[1]) * k];
          busy = true; continue;
        }
        const r = restOf(l);
        const far = dist(l.foot, r);
        if (far > 20 * S && (group === null || group === l.g || far > 40 * S)) {
          l.from = l.foot.slice(); l.to = [r[0] + sp.vx * .09, r[1] + sp.vy * .09]; l.t = 0; busy = true;
        }
      }
      return busy;
    }

    function drawLeg(l) {
      const hip = hipOf(l);
      const rest = RESTS[l.i], hp = HIPS[l.i];
      const len = Math.hypot(rest[0] - hp[0], rest[1] - hp[1]) * S;
      const a = len * .56, b = len * .62;
      const raw = dist(hip, l.foot), d = Math.max(4, Math.min(raw, a + b - .5));
      const base = Math.atan2(l.foot[1] - hip[1], l.foot[0] - hip[0]);
      const f = [hip[0] + Math.cos(base) * d, hip[1] + Math.sin(base) * d]; /* never stretch past the leg's length */
      const al = Math.acos(Math.max(-1, Math.min(1, (a * a + d * d - b * b) / (2 * a * d))));
      /* the knee bends outward, away from the body */
      const k1 = [hip[0] + Math.cos(base + al) * a, hip[1] + Math.sin(base + al) * a];
      const k2 = [hip[0] + Math.cos(base - al) * a, hip[1] + Math.sin(base - al) * a];
      const knee = dist(k1, [sp.x, sp.y]) > dist(k2, [sp.x, sp.y]) ? k1 : k2;
      const lift = l.t < 1 ? Math.sin(l.t * Math.PI) * 3 * S : 0;
      ctx.strokeStyle = '#26262b'; ctx.lineCap = 'round';
      ctx.lineWidth = 4.6 * S; ctx.beginPath(); ctx.moveTo(hip[0], hip[1]); ctx.lineTo(knee[0], knee[1] - lift); ctx.stroke();
      ctx.lineWidth = 3.4 * S; ctx.beginPath(); ctx.moveTo(knee[0], knee[1] - lift); ctx.lineTo(f[0], f[1]); ctx.stroke();
      ctx.fillStyle = '#3a3a40'; ctx.beginPath(); ctx.arc(knee[0], knee[1] - lift, 2.6 * S, 0, TAU); ctx.fill();
    }

    function blob(x, y, rx, ry, a) {
      const g = ctx.createRadialGradient(x - rx * .3, y - ry * .35, 1, x, y, Math.max(rx, ry));
      g.addColorStop(0, '#4c4c53'); g.addColorStop(.6, '#232328'); g.addColorStop(1, '#141417');
      ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, a, 0, TAU); ctx.fill();
    }

    function draw() {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      /* silk */
      ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(255,236,240,.3)';
      ctx.beginPath();
      for (const [a, b] of links) { ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); }
      const t = tail();
      if (mode === 'drop') { ctx.moveTo(top[0], top[1]); ctx.lineTo(t[0], t[1]); }
      else if (lastAnchor) { ctx.moveTo(lastAnchor[0], lastAnchor[1]); ctx.lineTo(t[0], t[1]); }
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,240,244,.55)';
      for (const p of silk) { ctx.beginPath(); ctx.arc(p[0], p[1], 1.3, 0, TAU); ctx.fill(); }
      /* shadow, legs, body */
      ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.beginPath(); ctx.ellipse(sp.x + 6, sp.y + 10, 30 * S, 18 * S, sp.h, 0, TAU); ctx.fill();
      legs.forEach(drawLeg);
      const [ax, ay] = rot(-20 * S, 0, sp.h);
      blob(sp.x + ax, sp.y + ay, 19 * S, 15 * S, sp.h);
      blob(sp.x, sp.y, 12 * S, 11 * S, sp.h);
      /* eyes and fangs */
      ctx.fillStyle = '#5b5b62';
      for (const e of [-4.5, -1.5, 1.5, 4.5]) { const [ex, ey] = rot(10 * S, e * S, sp.h); ctx.beginPath(); ctx.arc(sp.x + ex, sp.y + ey, 1.5 * S, 0, TAU); ctx.fill(); }
      ctx.strokeStyle = '#1b1b1f'; ctx.lineWidth = 2 * S;
      for (const s of [-1, 1]) { const [f1x, f1y] = rot(11 * S, 2.5 * s * S, sp.h), [f2x, f2y] = rot(16 * S, 1.6 * s * S, sp.h); ctx.beginPath(); ctx.moveTo(sp.x + f1x, sp.y + f1y); ctx.lineTo(sp.x + f2x, sp.y + f2y); ctx.stroke(); }
    }

    function frame(now) {
      raf = 0;
      const dt = Math.min(.05, (now - (last || now)) / 1000); last = now;
      const busy = step(dt);
      draw();
      idle = busy ? 0 : idle + dt;
      if (onScreen && (busy || idle < .3)) raf = requestAnimationFrame(frame);
      else last = 0;
    }
    const kick = () => { if (!raf && onScreen) raf = requestAnimationFrame(frame); };

    const local = e => { const r = sec.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    const move = e => { if (mode !== 'walk') return; if (e.pointerType !== 'mouse' && e.buttons === 0 && e.type === 'pointermove') return; target = local(e); kick(); };
    const leave = () => { target = null; kick(); };
    sec.addEventListener('pointermove', move);
    sec.addEventListener('pointerdown', move);
    sec.addEventListener('pointerleave', leave);

    size();
    if (still) { mode = 'walk'; dropT = 1; sp.y = dropY; sp.h = Math.PI / 2; plantAll(); anchor(top); anchor(tail()); draw(); }
    const io = new IntersectionObserver(es => { onScreen = es[0].isIntersecting; if (onScreen) { if (!W) size(); if (!still) kick(); else draw(); } }, { threshold: .25 });
    io.observe(sec);
    /* the window may still be opening when this runs, so size again whenever the section changes size */
    const ro = new ResizeObserver(() => { const w0 = W; size(); if (still && !w0 && W) { sp.x = dropX(); sp.y = dropY; top = [sp.x, 0]; silk.length = 0; links.length = 0; lastAnchor = null; plantAll(); anchor(top); anchor(tail()); } draw(); });
    ro.observe(sec);
    const rs = () => { size(); draw(); };
    addEventListener('resize', rs);

    return () => { io.disconnect(); ro.disconnect(); cancelAnimationFrame(raf); removeEventListener('resize', rs); sec.removeEventListener('pointermove', move); sec.removeEventListener('pointerdown', move); sec.removeEventListener('pointerleave', leave); cv.remove(); };
  };
})();
