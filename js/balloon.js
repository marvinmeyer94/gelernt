/* Der Ballon: parametrische Form (aufpusten / schrumpeln), Federphysik,
 * Schnur als Verlet-Seil, Hand, "Gedanken"-Partikel. Gerendert als SVG im 1280×720-Raster. */
window.GIG = window.GIG || {};

GIG.Actors = function (svg, assetBase) {
  const NS = 'http://www.w3.org/2000/svg';
  const el = (tag, attrs = {}, parent) => {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  };

  /* ---------- Defs ---------- */
  const defs = el('defs', {}, svg);
  const grad = el('radialGradient', { id: 'bGrad', cx: '38%', cy: '30%', r: '75%' }, defs);
  const st0 = el('stop', { offset: '0%', 'stop-color': '#e9827c' }, grad);
  const st1 = el('stop', { offset: '45%', 'stop-color': '#cf5552' }, grad);
  const st2 = el('stop', { offset: '100%', 'stop-color': '#a43a3b' }, grad);
  const hl = el('radialGradient', { id: 'bHl', cx: '50%', cy: '50%', r: '50%' }, defs);
  el('stop', { offset: '0%', 'stop-color': '#fff', 'stop-opacity': '0.75' }, hl);
  el('stop', { offset: '100%', 'stop-color': '#fff', 'stop-opacity': '0' }, hl);
  const pg = el('radialGradient', { id: 'pGrad' }, defs);
  el('stop', { offset: '0%', 'stop-color': '#fffbe8', 'stop-opacity': '1' }, pg);
  el('stop', { offset: '60%', 'stop-color': '#ffe08a', 'stop-opacity': '.9' }, pg);
  el('stop', { offset: '100%', 'stop-color': '#ffd25e', 'stop-opacity': '0' }, pg);
  const sh = el('radialGradient', { id: 'bShadow' }, defs);
  el('stop', { offset: '0%', 'stop-color': '#3a2a25', 'stop-opacity': '.22' }, sh);
  el('stop', { offset: '100%', 'stop-color': '#3a2a25', 'stop-opacity': '0' }, sh);

  /* ---------- Ebenen ---------- */
  const gShadow = el('ellipse', { rx: 60, ry: 9, fill: 'url(#bShadow)' }, svg);
  const gParticlesBack = el('g', {}, svg);
  const hand2G = el('g', { class: 'hand' }, svg);
  const hand2Img = el('image', {}, hand2G);
  const handG = el('g', { class: 'hand' }, svg);
  const handImg = el('image', { href: assetBase + 'hand.svg', width: 414, height: 623, x: -207, y: -311.5 }, handG);
  const rope = el('path', { fill: 'none', stroke: '#3b3433', 'stroke-width': 1.3, 'stroke-linecap': 'round', opacity: 0.85 }, svg);
  const gagImg = el('image', { href: assetBase + 'Unbenannt-1-01.png', width: 31, height: 62, opacity: 0 }, svg);
  const balloonG = el('g', { class: 'balloon', tabindex: 0, role: 'button', 'aria-label': 'Ballon' }, svg);
  const body = el('path', { fill: 'url(#bGrad)' }, balloonG);
  const rim = el('path', { fill: 'none', stroke: '#8f2f31', 'stroke-opacity': 0.25, 'stroke-width': 1.2 }, balloonG);
  const shine = el('ellipse', { fill: 'url(#bHl)' }, balloonG);
  const shine2 = el('ellipse', { fill: '#fff', opacity: 0.35 }, balloonG);
  const creases = el('path', { fill: 'none', stroke: '#6e2426', 'stroke-width': 1.4, 'stroke-linecap': 'round', opacity: 0 }, balloonG);
  const teenImg = el('image', { href: assetBase + 'pupertaet.svg', opacity: 0, preserveAspectRatio: 'none' }, balloonG);
  const stache = el('path', { fill: '#7d7672', opacity: 0 }, balloonG);
  const hatG = el('g', { opacity: 0 }, balloonG);
  el('image', { href: assetBase + 'hut_1.svg', width: 385, height: 157, x: -192, y: -150 }, hatG);
  el('image', { href: assetBase + 'hut_2.svg', width: 36, height: 206, x: 146, y: -112 }, hatG);
  const knot = el('path', { fill: '#a43a3b' }, balloonG);
  const gParticles = el('g', {}, svg);
  const hit = el('circle', { r: 60, fill: 'transparent', style: 'cursor:pointer' }, balloonG);

  /* ---------- Zustand ---------- */
  const B = {
    x: 607, y: 360, vx: 0, vy: 0,       // Physik-Position
    tx: 607, ty: 360,                   // Ziel aus der Zeitleiste
    size: 0, sizeV: 0, tsize: 0,
    rot: 0, rotV: 0,
    squash: 0, squashV: 0,
    wrinkle: 0,
    wind: 0,
    hx: 754, hy: 686, hr: -33, handExtraY: 0,
    gag: 0,
    pointer: null, pointerV: { x: 0, y: 0 },
    tilt: 0, sleep: 0,
    // Lebenslauf
    hand: 'parent',            // parent | old | nurse | none
    h2: 'none', h2x: 0, h2y: 0, h2r: 0,   // zweite Hand (Übergabe), ohne Schnur
    age: 0, mustache: 0, hat: 0, teen: 0, lie: 0, ghost: 1
  };
  const api = {};
  // Seil
  const N = 18;
  const pts = Array.from({ length: N }, () => ({ x: 607, y: 500, px: 607, py: 500 }));
  // Hände: Bild, Größe, Skalierung, Griffpunkt (lokal, Ursprung = Bildmitte)
  const HANDS = {
    parent: { img: 'hand.svg', w: 414, h: 623, s: 0.45977, fist: { x: 70, y: -230 } },
    old: { img: 'hand_alt.svg', w: 481, h: 235, s: 0.6, fist: { x: 180, y: -88 } },
    nurse: { img: 'hand_pfleger.svg', w: 710, h: 858, s: 0.35, fist: { x: 119, y: -321 } }
  };
  let shownHand = 'parent', shownH2 = null;

  function handWorld() {
    const H = HANDS[B.hand] || HANDS.parent;
    const s = H.s, r = B.hr * Math.PI / 180;
    const lx = H.fist.x * s, ly = H.fist.y * s;
    return {
      x: B.hx + lx * Math.cos(r) - ly * Math.sin(r),
      y: B.hy + B.handExtraY + lx * Math.sin(r) + ly * Math.cos(r)
    };
  }
  // Schnur abschneiden: das untere Stück fällt mit der Hand nach unten
  let gagMode = 'knot';
  function setGag(kind) {
    if (kind === gagMode) return;
    gagMode = kind;
    if (kind === 'top') { gagImg.setAttribute('href', assetBase + 'spaghetti.svg'); gagImg.setAttribute('width', 116); gagImg.setAttribute('height', 132); }
    else { gagImg.setAttribute('href', assetBase + 'Unbenannt-1-01.png'); gagImg.setAttribute('width', 31); gagImg.setAttribute('height', 62); }
  }
  function cutFx() {
    const piece = rope.cloneNode(); piece.removeAttribute('visibility');
    svg.insertBefore(piece, rope);
    piece.animate([{ transform: 'translateY(0)', opacity: 0.85 }, { transform: 'translateY(260px)', opacity: 0 }], { duration: 1100, easing: 'cubic-bezier(.5,0,.8,.6)' }).onfinish = () => piece.remove();
  }

  /* ---------- Form ---------- */
  function noise1(a, seed) { return Math.sin(a * 3 + seed) * 0.5 + Math.sin(a * 7 + seed * 1.7) * 0.3 + Math.sin(a * 13 + seed * 2.3) * 0.2; }

  function shapePoints(R, squash, wrinkle) {
    const pts = [], M = 72;
    const sx = 1 + squash * 0.18, sy = 1 - squash * 0.16;
    for (let i = 0; i < M; i++) {
      const th = (i / M) * Math.PI * 2;
      let x = Math.sin(th), y = -Math.cos(th);
      const low = Math.max(0, -Math.cos(th));      // 0 oben … 1 unten
      y = y > 0 ? y * 1.48 : y * 1.08;
      x *= 1 - 0.38 * Math.pow(low, 2.2);
      let rr = 1;
      if (wrinkle > 0) {
        rr -= wrinkle * (0.07 * noise1(th, 1.3) + 0.05);
        x *= 1 - wrinkle * 0.35; y *= 1 + wrinkle * 0.25;
      }
      pts.push([x * R * rr * sx, y * R * rr * sy]);
    }
    return pts;
  }
  function smoothPath(p) {
    let d = '';
    const n = p.length;
    for (let i = 0; i < n; i++) {
      const p0 = p[(i - 1 + n) % n], p1 = p[i], p2 = p[(i + 1) % n], p3 = p[(i + 2) % n];
      if (i === 0) d += `M${p1[0].toFixed(1)},${p1[1].toFixed(1)}`;
      const c1x = p1[0] + (p2[0] - p0[0]) / 6, c1y = p1[1] + (p2[1] - p0[1]) / 6;
      const c2x = p2[0] - (p3[0] - p1[0]) / 6, c2y = p2[1] - (p3[1] - p1[1]) / 6;
      d += `C${c1x.toFixed(1)},${c1y.toFixed(1)} ${c2x.toFixed(1)},${c2y.toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
    }
    return d + 'Z';
  }

  /* ---------- Partikel (Gedanken) ---------- */
  const particles = [];
  function emit(x, y, dir = 1) {
    if (particles.length > 60) return;
    const c = el('circle', { r: 3, fill: 'url(#pGrad)' }, Math.random() < 0.5 ? gParticles : gParticlesBack);
    const p = {
      c, t: 0, life: 0.9 + Math.random() * 0.7, dir,
      sx: x, sy: y,
      cx: x + (Math.random() - 0.5) * 260, cy: y - 80 - Math.random() * 160,
      r: 2 + Math.random() * 3.5
    };
    particles.push(p);
  }
  function burst(n = 10) { for (let i = 0; i < n; i++) emit(B.x + (Math.random() - 0.5) * 30, B.y + (Math.random() - 0.5) * 30, -1); }

  /* ---------- Interaktion ---------- */
  function poke(strength = 1, fromX = null) {
    B.squashV += 9 * strength;
    B.vx += (fromX === null ? (Math.random() - 0.5) : Math.sign(B.x - fromX)) * 140 * strength;
    B.vy -= 40 * strength;
    B.rotV += (Math.random() - 0.5) * 120 * strength;
  }
  function levelUp() { B.squashV -= 14; burst(14); }

  /* ---------- Simulation ---------- */
  let last = performance.now(), time = 0;
  function step(dt, reduced) {
    time += dt;
    // Größe: Feder mit leichtem Überschwingen (aufpusten)
    const ks = 60, ds = 11;
    B.sizeV += ((B.tsize - B.size) * ks - B.sizeV * ds) * dt;
    B.size += B.sizeV * dt;
    if (B.size < 0) { B.size = 0; B.sizeV = 0; }

    // Position: Feder zum Ziel + Schweben + Wind
    const bob = reduced ? 0 : Math.sin(time * 1.3) * 4 + Math.sin(time * 0.7) * 2;
    const sway = reduced ? 0 : Math.sin(time * 0.9) * 6;
    let fx = 0, fy = 0, cx = 0, cy = 0;
    const Rb = 44 * Math.max(B.size, 0.3);
    if (B.pointer && !reduced && B.sleep < 0.5) {
      const dx = B.pointer.x - B.x, dy = B.pointer.y - B.y, d = Math.hypot(dx, dy) || 1;
      // Neugier: Der Ballon neigt sich sanft zur Maus hin
      const reach = 460;
      if (d < reach) {
        const fall = 1 - d / reach;
        cx = Math.max(-38, Math.min(38, dx * 0.16)) * fall;
        cy = Math.max(-20, Math.min(20, dy * 0.08)) * fall;
      }
      // Zu nah: weicher Stups weg vom Cursor
      if (d < Rb * 1.25) { const f = (1 - d / (Rb * 1.25)) * 1400; fx -= dx / d * f; fy -= dy / d * f; }
      // Wind: schnelle Mausbewegung in Ballonnähe schubst ihn an
      const sp = Math.hypot(B.pointerV.x, B.pointerV.y);
      if (sp > 250 && d < Rb * 3.2) {
        const fall = 1 - d / (Rb * 3.2);
        fx += B.pointerV.x * 1.6 * fall; fy += B.pointerV.y * 0.8 * fall;
        B.rotV += B.pointerV.x * 0.05 * fall;
      }
    }
    B.pointerV.x *= Math.exp(-dt * 6); B.pointerV.y *= Math.exp(-dt * 6);
    const sleepDrop = B.sleep * 24;
    const k = 26, damp = 6.5;
    B.vx += ((B.tx + sway + B.wind + B.tilt * 1.4 + cx - B.x) * k - B.vx * damp + fx) * dt;
    B.vy += ((B.ty + bob * (1 - B.sleep * 0.7) + cy + sleepDrop - B.y) * k - B.vy * damp + fy) * dt;
    B.x += B.vx * dt; B.y += B.vy * dt;

    // Rotation folgt Geschwindigkeit + Seilzug
    const hw = handWorld();
    B.lieBoost = Math.max(0, (B.lieBoost || 0) - dt * 0.25);
    const L = B.lie * (1 - 0.6 * B.lieBoost); // Musik richtet den liegenden Ballon kurz auf
    const free = B.hand === 'none';
    const lean = free ? 0 : Math.atan2(B.x - hw.x, hw.y - B.y) * 180 / Math.PI * 0.35;
    const trot = Math.max(-40, Math.min(40, B.vx * 0.06 + lean + B.sleep * 14)) * (1 - L) - 78 * L;
    B.rotV += ((trot - B.rot) * 40 - B.rotV * 7) * dt;
    B.rot += B.rotV * dt;

    // Squash
    B.squashV += (-B.squash * 160 - B.squashV * 9) * dt;
    B.squash += B.squashV * dt;

    // Seil (Verlet)
    const R = 44 * B.size;
    const kn = knotWorld(R);
    const dist = Math.hypot(kn.x - hw.x, kn.y - hw.y);
    // frei: nur noch ein kurzes Stück Schnur baumelt am Knoten
    const seg = free ? 46 / (N - 1) : Math.max(dist * 1.06, 60) / (N - 1);
    pts[0].x = kn.x; pts[0].y = kn.y;
    if (!free) { pts[N - 1].x = hw.x; pts[N - 1].y = hw.y; }
    const g = 600 * dt * dt;
    for (let i = 1; i < (free ? N : N - 1); i++) {
      const p = pts[i];
      const vx = (p.x - p.px) * 0.96, vy = (p.y - p.py) * 0.96;
      p.px = p.x; p.py = p.y;
      p.x += vx; p.y += vy + g;
    }
    for (let it = 0; it < 12; it++) {
      for (let i = 0; i < N - 1; i++) {
        const a = pts[i], b = pts[i + 1];
        const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 0.001;
        const diff = (d - seg) / d;
        const wa = i === 0 ? 0 : 0.5, wb = (i + 1 === N - 1 && !free) ? 0 : 0.5;
        const tot = wa + wb || 1;
        a.x += dx * diff * (wa / tot); a.y += dy * diff * (wa / tot);
        b.x -= dx * diff * (wb / tot); b.y -= dy * diff * (wb / tot);
      }
      pts[0].x = kn.x; pts[0].y = kn.y;
      if (!free) { pts[N - 1].x = hw.x; pts[N - 1].y = hw.y; }
    }

    // Partikel
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.t += dt / p.life;
      if (p.t >= 1) { p.c.remove(); particles.splice(i, 1); if (p.dir > 0) { B.squashV -= 1.2; if (api.onThought) api.onThought(); } continue; }
      let t = p.t, ex = B.x, ey = B.y - 6;
      let x, y;
      if (p.dir > 0) {
        const e = t * t * (3 - 2 * t);
        x = (1 - e) * (1 - e) * p.sx + 2 * (1 - e) * e * p.cx + e * e * ex;
        y = (1 - e) * (1 - e) * p.sy + 2 * (1 - e) * e * p.cy + e * e * ey;
      } else {
        x = p.sx + (p.cx - p.sx) * t * 1.2; y = p.sy + (p.cy - p.sy) * t * 1.2 - 40 * t;
      }
      p.c.setAttribute('cx', x.toFixed(1)); p.c.setAttribute('cy', y.toFixed(1));
      p.c.setAttribute('r', (p.r * (p.dir > 0 ? (1 - t * 0.6) : (1 - t))).toFixed(2));
      p.c.setAttribute('opacity', (Math.min(1, t * 5) * (p.dir > 0 ? 1 : 1 - t)).toFixed(2));
    }
  }

  function knotWorld(R) {
    const a = B.rot * Math.PI / 180;
    const ly = R * 1.48 * (1 - B.squash * 0.16) * (1 + B.wrinkle * 0.25) + 5;
    return { x: B.x - Math.sin(a) * ly, y: B.y + Math.cos(a) * ly };
  }

  function render() {
    const R = Math.max(0.001, 44 * B.size);
    const visible = B.size > 0.015;
    balloonG.setAttribute('visibility', visible ? 'visible' : 'hidden');
    rope.setAttribute('visibility', visible ? 'visible' : 'hidden');
    balloonG.setAttribute('transform', `translate(${B.x.toFixed(1)},${B.y.toFixed(1)}) rotate(${B.rot.toFixed(2)})`);
    const sp = shapePoints(R, B.squash, B.wrinkle);
    const d = smoothPath(sp);
    body.setAttribute('d', d); rim.setAttribute('d', d);
    shine.setAttribute('cx', (-R * 0.36).toFixed(1)); shine.setAttribute('cy', (-R * 0.42).toFixed(1));
    shine.setAttribute('rx', (R * 0.32).toFixed(1)); shine.setAttribute('ry', (R * 0.46).toFixed(1));
    shine.setAttribute('transform', `rotate(28 ${(-R * 0.36).toFixed(1)} ${(-R * 0.42).toFixed(1)})`);
    shine2.setAttribute('cx', (-R * 0.42).toFixed(1)); shine2.setAttribute('cy', (-R * 0.56).toFixed(1));
    shine2.setAttribute('rx', (R * 0.07).toFixed(1)); shine2.setAttribute('ry', (R * 0.13).toFixed(1));
    shine2.setAttribute('transform', `rotate(28 ${(-R * 0.42).toFixed(1)} ${(-R * 0.56).toFixed(1)})`);
    const ky = R * 1.48 * (1 - B.squash * 0.16) * (1 + B.wrinkle * 0.25);
    const kw = Math.max(2.5, R * 0.1);
    knot.setAttribute('d', `M${-kw * 0.5},${ky - 1} L${kw * 0.5},${ky - 1} L${kw},${ky + 6} L${-kw},${ky + 6}Z`);
    hit.setAttribute('r', (R * 1.3 + 10).toFixed(1));

    // Hand(e)
    const H = HANDS[B.hand];
    if (B.hand !== shownHand) {
      if (H) { handImg.setAttribute('href', assetBase + H.img); handImg.setAttribute('width', H.w); handImg.setAttribute('height', H.h); handImg.setAttribute('x', -H.w / 2); handImg.setAttribute('y', -H.h / 2); }
      shownHand = B.hand;
    }
    handG.setAttribute('visibility', H ? 'visible' : 'hidden');
    if (H) handG.setAttribute('transform', `translate(${B.hx.toFixed(1)},${(B.hy + B.handExtraY).toFixed(1)}) rotate(${B.hr.toFixed(2)}) scale(${H.s})`);
    const H2 = HANDS[B.h2];
    if (B.h2 !== shownH2) {
      if (H2) { hand2Img.setAttribute('href', assetBase + H2.img); hand2Img.setAttribute('width', H2.w); hand2Img.setAttribute('height', H2.h); hand2Img.setAttribute('x', -H2.w / 2); hand2Img.setAttribute('y', -H2.h / 2); }
      shownH2 = B.h2;
    }
    hand2G.setAttribute('visibility', H2 ? 'visible' : 'hidden');
    if (H2) hand2G.setAttribute('transform', `translate(${B.h2x.toFixed(1)},${(B.h2y + B.handExtraY).toFixed(1)}) rotate(${B.h2r.toFixed(2)}) scale(${H2.s})`);

    // Altern: Farbe verblasst, Falten, Schnurrbart; Jugend: Pickel; Abschluss: Doktorhut
    const a = Math.max(0, Math.min(1, B.age));
    const mix = (c1, c2) => '#' + [0, 2, 4].map(i => Math.round(parseInt(c1.substr(i + 1, 2), 16) * (1 - a) + parseInt(c2.substr(i + 1, 2), 16) * a).toString(16).padStart(2, '0')).join('');
    if (api._lastAge !== a.toFixed(2)) {
      api._lastAge = a.toFixed(2);
      st0.setAttribute('stop-color', mix('#e9827c', '#cfa29c'));
      st1.setAttribute('stop-color', mix('#cf5552', '#b07673'));
      st2.setAttribute('stop-color', mix('#a43a3b', '#865656'));
    }
    if (B.wrinkle > 0.05) {
      const w = B.wrinkle;
      creases.setAttribute('d', `M${-R * 0.35},${-R * 0.1} q${R * 0.15},${R * 0.25} ${R * 0.05},${R * 0.6} M${R * 0.25},${-R * 0.45} q${-R * 0.1},${R * 0.3} ${R * 0.08},${R * 0.55} M${-R * 0.05},${R * 0.55} q${R * 0.1},${R * 0.3} ${-R * 0.04},${R * 0.6} M${-R * 0.6},${R * 0.35} q${R * 0.2},${R * 0.1} ${R * 0.3},${R * 0.35}`);
      creases.setAttribute('opacity', (Math.min(1, w * 1.4) * 0.35).toFixed(2));
    } else creases.setAttribute('opacity', 0);
    teenImg.setAttribute('opacity', (B.teen * 0.85).toFixed(2));
    teenImg.setAttribute('x', (-R * 0.9).toFixed(1)); teenImg.setAttribute('y', (-R * 1.15).toFixed(1));
    teenImg.setAttribute('width', (R * 1.8).toFixed(1)); teenImg.setAttribute('height', (R * 1.7).toFixed(1));
    stache.setAttribute('opacity', B.mustache.toFixed(2));
    stache.setAttribute('fill', mix('#6f6460', '#e6e2df')); // Schnurrbart wird grau
    if (B.mustache > 0.01) {
      const sw = R * 0.42, sy = R * 0.42;
      stache.setAttribute('d', `M0,${sy - R * 0.03} C${-sw * 0.25},${sy - R * 0.12} ${-sw * 0.75},${sy - R * 0.1} ${-sw},${sy + R * 0.06} C${-sw * 0.8},${sy + R * 0.02} ${-sw * 0.5},${sy + R * 0.09} ${-sw * 0.25},${sy + R * 0.07} C${-sw * 0.1},${sy + R * 0.06} 0,${sy + R * 0.02} 0,${sy + R * 0.02} C0,${sy + R * 0.02} ${sw * 0.1},${sy + R * 0.06} ${sw * 0.25},${sy + R * 0.07} C${sw * 0.5},${sy + R * 0.09} ${sw * 0.8},${sy + R * 0.02} ${sw},${sy + R * 0.06} C${sw * 0.75},${sy - R * 0.1} ${sw * 0.25},${sy - R * 0.12} 0,${sy - R * 0.03}Z`);
    }
    hatG.setAttribute('opacity', B.hat.toFixed(2));
    hatG.setAttribute('transform', `translate(0,${(-R * 1.0).toFixed(1)}) rotate(-8) scale(${(R * 1.55 / 385).toFixed(4)})`);
    balloonG.setAttribute('opacity', B.ghost.toFixed(2));
    rope.setAttribute('opacity', (0.85 * B.ghost).toFixed(2));

    let pd = `M${pts[0].x.toFixed(1)},${pts[0].y.toFixed(1)}`;
    for (let i = 1; i < N; i++) {
      const a = pts[i - 1], b = pts[i];
      pd += ` Q${a.x.toFixed(1)},${a.y.toFixed(1)} ${((a.x + b.x) / 2).toFixed(1)},${((a.y + b.y) / 2).toFixed(1)}`;
    }
    pd += ` L${pts[N - 1].x.toFixed(1)},${pts[N - 1].y.toFixed(1)}`;
    rope.setAttribute('d', pd);

    // Gag im Bad (Original-Grafik aus 2016) hängt am Knoten
    const kn = knotWorld(R);
    gagImg.setAttribute('opacity', B.gag.toFixed(2));
    if (gagMode === 'top') {
      // z. B. Spaghetti auf dem Kopf
      const a2 = B.rot * Math.PI / 180, top = R * 1.02;
      const tx = B.x + Math.sin(a2) * top, ty = B.y - Math.cos(a2) * top;
      gagImg.setAttribute('transform', `translate(${(tx - 35).toFixed(1)},${(ty - 42).toFixed(1)}) rotate(${B.rot.toFixed(1)} 35 42) scale(${(0.5 + 0.1 * B.gag).toFixed(2)})`);
    } else gagImg.setAttribute('transform', `translate(${(kn.x - 15.5).toFixed(1)},${(kn.y - 4).toFixed(1)}) rotate(${(B.rot * 0.6).toFixed(1)} 15.5 0) scale(${(0.6 + 0.4 * B.gag).toFixed(2)})`);

    // Schatten am Boden
    gShadow.setAttribute('cx', B.x.toFixed(1));
    gShadow.setAttribute('cy', (B.floorY || 640).toFixed(1));
    gShadow.setAttribute('rx', (R * 1.1).toFixed(1));
    gShadow.setAttribute('opacity', visible ? '1' : '0');
  }

  return Object.assign(api, {
    B, emit, burst, poke, levelUp, step, render, handWorld, cutFx, setGag,
    balloonEl: balloonG
  });
};
