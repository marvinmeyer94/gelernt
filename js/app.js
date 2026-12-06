/* Gelernt ist gelernt – Engine
 * Scrollen = Lebenszeit. Alles ist eine Funktion der (geglätteten) Zeit T,
 * dadurch funktioniert Vor- und Zurückscrollen exakt. Physik & Mikroanimationen laufen obendrauf. */
(function () {
  'use strict';
  const ASSET = 'assets/img/';
  const W = 1280, H = 720;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const EASE = {
    linear: t => t,
    out: t => 1 - Math.pow(1 - t, 3),
    inout: t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2,
    back: t => { const c1 = 1.5, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); }
  };

  /* ---------------------------------------------------------- Sprache */
  let lang = 'de';
  try { lang = localStorage.getItem('gig-lang') || (/^de\b/i.test(navigator.language || 'de') ? 'de' : 'en'); } catch (e) { }
  const t = k => (GIG.ui[lang] && GIG.ui[lang][k]) || GIG.ui.de[k] || '';
  const tr = o => o ? (o[lang] || o.de) : '';

  /* ---------------------------------------------------------- Szenen aufbauen */
  const scenesRoot = $('#scenes');
  const SC = [];           // Laufzeit-Szenen
  let total = 0;
  const END_PAD = 2.2;

  // Edge-Daten mit Szenen-Ergänzungen zusammenführen (Interaktionen per Edge-ID, auch verschachtelt)
  const EDGE = GIG.edge;
  // Endlos laufende Symbol-Animationen (Uhr, Mobile, Ente …) vs. an die Zeitleiste gekoppelte
  const SYNCED_SYMBOLS = ['badewanne', 'nachthimmel'];   // laufen ab Erscheinen mit der Zeitleiste
  const STOPPED_SYMBOLS = ['toilette'];                   // starten erst per Klick
  const SYNC_END = { nachthimmel: 1000 };               // Edge hielt hier an (Nacht bleibt)
  function patchTree(node, patch) {
    const p = patch[node.id];
    const out = Object.assign({}, node, p || {});
    delete out.addChildren;
    if (out.retrack) { out.track = out.retrack(node.track || []); delete out.retrack; }
    let kids = (node.children || []).map(c => patchTree(c, patch));
    if (p && p.children) kids = kids.concat(p.children);
    if (p && p.addChildren) kids = kids.concat(p.addChildren);
    if (kids.length) out.children = kids;
    return out;
  }
  GIG.scenes.forEach((def, i) => {
    const ed = EDGE.scenes[def.id];
    def.dur = ed.dur;
    def.edge = ed;
    const drop = def.drop || [];
    def.items = (def.bgImg ? [Object.assign({ id: 'bgimg', s: 1, r: 0 }, def.bgImg)] : [])
      .concat(ed.items.filter(o => !drop.includes(o.id)).map(o => patchTree(o, def.patch || {})))
      .concat(def.extra || []);
    // Ballon: Flugbahn/Hände aus Edge + Lebenslauf-Attribute (t als Anteil 0–1)
    def.balloon = ed.balloon.concat((def.attrs || []).map(a => Object.assign({}, a, { t: a.t * ed.dur })));
    def.levelUp = def.levelUp || (i <= 12 ? [ed.dur * 0.88] : []);
    def.fx = (def.fx || []).map(x => Object.assign({}, x, { at: x.f * ed.dur }));
    def.emitters = (def.emitters || []).map(e => ({ x: e.x, y: e.y, from: e.f[0] * ed.dur, to: e.f[1] * ed.dur }));
    if (def.gag && def.gag.f) def.gag = Object.assign({}, def.gag, { from: def.gag.f[0] * ed.dur, to: def.gag.f[1] * ed.dur });

    const root = document.createElement('div');
    root.className = 'scene';
    root.dataset.id = def.id;
    const bg = document.createElement('div'); bg.className = 'bg';
    const set = document.createElement('div'); set.className = 'set';
    const stars = document.createElement('div'); stars.className = 'stars';
    const dim = document.createElement('div'); dim.className = 'dim';
    root.append(bg, stars, set, dim);
    scenesRoot.appendChild(root);
    const items = [];
    def.items.forEach(it => build(it, set, items, def, root, true, null));
    // Symbol-Zeit beginnt, wenn das Objekt in der Edge-Spur sichtbar wird
    items.forEach(r => {
      if (!r.top || !r.it.track) return;
      const f = r.it.track.find(fr => fr.op > 0);
      const ap = f ? f.o * def.dur : 0;
      items.forEach(c => { if (c.symSync && r.el.contains(c.el)) c.appear = ap; });
    });
    const chapter = GIG.chapters.find(c => c.id === def.id);
    SC.push({ def, root, bg, set, items, dimEl: dim, start: total, end: total + def.dur, chapter, index: i });
    total += def.dur;
  });
  const TOTAL = total + END_PAD;

  function build(it, parent, list, def, sceneRoot, top, symName) {
    const symAnim = symName && EDGE.symbols[symName] && EDGE.symbols[symName].anims[it.id];
    if (it.hidden && !symAnim) return null;
    const o = document.createElement('div');
    o.className = 'it' + (it.cls ? ' ' + it.cls : '') + (it.id ? ' ' + it.id : '');
    o.style.left = it.x + 'px'; o.style.top = it.y + 'px';
    if (it.w != null) o.style.width = it.w + 'px';
    if (it.h != null) o.style.height = it.h + 'px';
    // Edge-Masken waren meist mitten in einer (nicht übernommenen) Masken-Animation eingefroren → nur wo nötig
    if (it.clip && /^ballon_kind_|^ampel_farben$/.test(it.id || '')) o.style.clip = it.clip;
    if (it.eo) o.style.transformOrigin = it.eo;
    if (!top && it.o != null) o.style.opacity = it.o;
    const idle = document.createElement('div'); idle.className = 'idle';
    const tap = document.createElement('div'); tap.className = 'tap';
    const org = it.origin || it.eo;
    if (org) { idle.style.transformOrigin = org; tap.style.transformOrigin = org; }
    o.appendChild(idle); idle.appendChild(tap);
    if (it.img) {
      const img = new Image(); img.src = ASSET + it.img; img.alt = ''; img.decoding = 'async'; img.draggable = false;
      tap.appendChild(img);
    }
    if (it.shape === 'line') { const d = document.createElement('div'); d.style.cssText = `position:absolute;inset:0;background:${it.color};border-radius:2px`; tap.appendChild(d); }
    if (it.shape === 'dot') { const d = document.createElement('div'); d.className = 'dot'; d.style.background = it.color; tap.appendChild(d); }
    if (it.shape === 'glow') { const d = document.createElement('div'); d.className = 'glow'; d.style.background = `radial-gradient(closest-side, ${it.color}, transparent)`; tap.appendChild(d); }
    if (it.shape === 'bubbles') { o.dataset.bubbles = '1'; }
    if (it.shape === 'rect' || it.shape === 'ellipse') { const d = document.createElement('div'); d.style.cssText = `position:absolute;inset:0;background:${it.color};border-radius:${it.shape === 'ellipse' ? '50%' : (it.radius || 0)}`; tap.appendChild(d); }
    if (it.text != null) { const d = document.createElement('div'); d.className = 'it-text' + (it.textCls ? ' ' + it.textCls : ''); d.textContent = it.text; tap.appendChild(d); }
    parent.appendChild(o);
    const sx = Array.isArray(it.s) ? it.s[0] : (it.s ?? 1), sy = Array.isArray(it.s) ? it.s[1] : (it.s ?? 1);
    const rec = { it, el: o, idleEl: idle, tapEl: tap, sx, sy, r: it.r || 0, o: it.o ?? 1, top, scene: def.id, sceneRoot };
    list.push(rec);
    // Statische Grundform (Edge: Drehung/Skalierung um den Drehpunkt)
    o.style.transform = `rotate(${rec.r}deg) scale(${sx},${sy})`;
    const kf = fr => {
      const k = { offset: fr.o, left: fr.x + 'px', top: fr.y + 'px', transform: `rotate(${fr.r}deg) scale(${fr.sx},${fr.sy})`, opacity: fr.op };
      // Edge-Maske rect(oben rechts unten links) → clip-path: inset()
      if (fr.cp) k.clipPath = `inset(${fr.cp[0]}px ${(it.w || 0) - fr.cp[1]}px ${(it.h || 0) - fr.cp[2]}px ${fr.cp[3]}px)`;
      return k;
    };
    // Edge-Spur der Szene: wird beim Scrollen exakt nachgespielt
    if (top && it.track && it.track.length > 1) {
      try { rec.anim = o.animate(it.track.map(kf), { duration: 1000, fill: 'both' }); rec.anim.pause(); rec.anim.currentTime = 0; } catch (e) { }
    }
    // Animation innerhalb eines Symbols
    if (symAnim) {
      const sy0 = EDGE.symbols[symName];
      try {
        rec.symAnim = o.animate(symAnim.map(kf), { duration: sy0.dur, fill: 'both', iterations: SYNCED_SYMBOLS.includes(symName) ? 1 : Infinity });
        rec.symName = symName;
        if (SYNCED_SYMBOLS.includes(symName)) { rec.symAnim.pause(); rec.symSync = sy0.dur; }
        else if (STOPPED_SYMBOLS.includes(symName)) { rec.symAnim.pause(); rec.symAnim.currentTime = 0; rec.symStopped = true; }
        else if (reduced) rec.symAnim.pause();
      } catch (e) { console.warn("symAnim", it.id, e); }
    }
    if (it.tap) {
      o.classList.add('tappable');
      o.setAttribute('role', 'button');
      o.tabIndex = -1;
      const fire = (e) => { e.stopPropagation(); onTap(rec, e); };
      o.addEventListener('pointerdown', fire);
    }
    if (it.children) it.children.forEach(c => build(c, tap, list, def, sceneRoot, false, it.sym || null));
    if (it.id) rec.key = def.id + ':' + it.id;
    return rec;
  }
  const findItem = (sceneId, id) => { for (const s of SC) if (s.def.id === sceneId) return s.items.find(r => r.it.id === id); };

  /* ---------------------------------------------------------- Ballon */
  const actorsSvg = $('#actors');
  const A = GIG.Actors(actorsSvg, ASSET);
  const B = A.B;

  /* ---------------------------------------------------------- Layout */
  let vw = 0, vh = 0, S = 1, setTop = 0, portrait = false, unitPx = 400;
  function layout() {
    vw = window.innerWidth; vh = window.innerHeight;
    portrait = vw / vh < 1.0 || vw < 720;
    if (portrait) {
      S = Math.min(vw / 580, (vh * 0.6) / H);
      const horizon = 575;
      setTop = vh * 0.66 - horizon * S;
    } else {
      S = Math.min(vw / W, vh / H);
      setTop = (vh - H * S) / 2;
    }
    unitPx = Math.max(260, vh * (portrait ? 0.5 : 0.55));
    $('#scroller').style.height = (TOTAL * unitPx + vh) + 'px';
    // Hand in Hochformat nach unten verlängern, damit der Arm aus dem Bildrand kommt
    // Faust soll knapp über dem unteren Rand (bzw. dem Wissens-Sheet) sitzen
    B.handExtraY = portrait ? Math.max(0, (vh - 250 - setTop) / S - 586) : Math.max(0, (vh - 40 - setTop) / S - 720);
    SC.forEach(s => paintBg(s));
  }
  function paintBg(s) {
    const b = s.def.bg, hz = setTop + b.horizon * S;
    s.bg.style.background = `linear-gradient(to bottom, ${b.wall} 0, ${b.wall} ${hz}px, ${b.floor} ${hz}px, ${b.floor} 100%)`;
  }
  window.addEventListener('resize', () => { layout(); }, { passive: true });

  /* ---------------------------------------------------------- Keyframe-Helfer */
  function sample(keys, tt, props) {
    const out = {};
    // vorwärts auffüllen
    const filled = []; let prev = {};
    keys.forEach(k => { prev = Object.assign({}, prev, k); filled.push(prev); });
    if (tt <= filled[0].t) { props.forEach(p => out[p] = filled[0][p]); return out; }
    const lastK = filled[filled.length - 1];
    if (tt >= lastK.t) { props.forEach(p => out[p] = lastK[p]); return out; }
    for (let i = 0; i < filled.length - 1; i++) {
      const a = filled[i], b = filled[i + 1];
      if (tt >= a.t && tt <= b.t) {
        const e = EASE.inout((tt - a.t) / (b.t - a.t || 1));
        // Zahlen werden interpoliert, Texte (z. B. welche Hand) springen
        props.forEach(p => out[p] = typeof a[p] === 'number' ? lerp(a[p], b[p] ?? a[p], e) : (tt >= b.t ? b[p] : a[p]));
        return out;
      }
    }
    return out;
  }
  // Ballon-Keyframes: jede Szene erbt den Endzustand der vorherigen
  // Jede Eigenschaft hat ihre eigene Keyframe-Liste – so stören sich Edge-Flugbahn und Lebenslauf nicht.
  const BDEF = { x: 640, y: 340, size: 0, hx: 754, hy: 1500, hr: -79, hand: 'parent', h2: 'none', h2x: 640, h2y: 1200, h2r: 0, age: 0, mustache: 0, hat: 0, teen: 0, lie: 0, rot: 0, wrinkle: 0, ghost: 1 };
  const BPROPS = Object.keys(BDEF);
  const carry = Object.assign({}, BDEF);
  SC.forEach(s => {
    const keys = s.def.balloon.slice().sort((a, b) => a.t - b.t);
    s.bprops = {};
    BPROPS.forEach(p => {
      let list = keys.filter(k => k[p] !== undefined).map(k => [k.t, k[p]]);
      if (!list.length || list[0][0] > 0) list.unshift([0, carry[p]]);
      s.bprops[p] = list;
      carry[p] = list[list.length - 1][1];
    });
  });
  function sampleProp(list, tt) {
    if (tt <= list[0][0]) return list[0][1];
    const last = list[list.length - 1];
    if (tt >= last[0]) return last[1];
    let lo = 0, hi = list.length - 1;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (list[m][0] <= tt) lo = m; else hi = m; }
    const a = list[lo], b = list[hi];
    if (typeof a[1] !== 'number') return a[1];
    const span = b[0] - a[0] || 1, k = (tt - a[0]) / span;
    return lerp(a[1], b[1], span > 0.6 ? EASE.inout(k) : k);
  }
  function sampleBalloon(s, tt) { const o = {}; for (const p of BPROPS) o[p] = sampleProp(s.bprops[p], tt); return o; }
  let lastHand = 'parent', lastPhase = null;

  /* ---------------------------------------------------------- Mikroanimationen (Dauer) */
  const boost = {};      // vorübergehende Verstärker
  const bump = (k, v = 1) => { boost[k] = Math.max(boost[k] || 0, v); };
  let clockStopped = false, clockDeg = 0;
  const IDLE = {
    clockHour: () => ({ r: clockDeg / 12 }),
    clockMinute: () => ({ r: Math.floor(clockDeg / 6) * 6 }),
    drip: (time) => ({ r: Math.sin(time * 1.2) * 2 }),
    pendulum: (time) => ({ r: Math.sin(time * 1.6) * (3 + (boost.pendulum || 0) * 18) }),
    blink1: (time) => ({ o: 0.75 + 0.25 * Math.sin(time * 2.1) }),
    blink2: (time) => ({ o: clockStopped ? 1 : 0.55 + 0.45 * (Math.sin(time * 5) > 0 ? 1 : 0.2) }),
    blink3: (time) => ({ o: 0.8 + 0.2 * Math.sin(time * 1.3 + 1) }),
    blabla: (time) => ({ x: Math.sin(time * 9) * 1.2, s: 1 + Math.sin(time * 6) * 0.04 }),
    boat1: (time) => ({ r: Math.sin(time * 1.1) * (5 + (boost.mobile || 0) * 14) }),
    boat2: (time) => ({ r: Math.sin(time * 1.3 + 1) * (5 + (boost.mobile || 0) * 14) }),
    boat3: (time) => ({ r: Math.sin(time * 0.9 + 2) * (6 + (boost.mobile || 0) * 14) }),
    boat4: (time) => ({ r: Math.sin(time * 1.2 + 3) * (5 + (boost.mobile || 0) * 14) }),
    mobile: (time) => ({ r: Math.sin(time * 0.6) * 2.5 + Math.sin(time * 2.4) * (boost.mobile || 0) * 9 }),
    water: (time) => ({ x: Math.sin(time * 1.5) * 4, y: Math.sin(time * 2.2) * 1 }),
    duck: (time) => ({ y: Math.sin(time * 2) * 3, r: Math.sin(time * 2 + 1) * 5 }),
    cloud: (time) => ({ x: Math.sin(time * 0.12) * 28 + (boost.cloud || 0) * 10 }),
    cloud2: (time) => ({ x: Math.sin(time * 0.1 + 2) * 22 }),
    cloud3: (time) => ({ x: Math.sin(time * 0.14 + 4) * 26 }),
    rock: (time) => ({ r: Math.sin(time * 1.8) * (3 + (boost.rock || 0) * 14) }),
    swing1: (time) => ({ r: Math.sin(time * 1.4) * (3 + (boost.swing || 0) * 26) }),
    swing2: (time) => ({ r: Math.sin(time * 1.25 + 2) * (2 + (boost.swing || 0) * 18) }),
    friend: (time) => ({ r: Math.sin(time * 1.1) * 3, y: Math.sin(time * 1.3) * 4 }),
    // ab Kindergarten
    garland: (time) => ({ r: Math.sin(time * 0.8) * 1.2 }),
    teacher: (time) => ({ r: Math.sin(time * 0.7) * 1.5 + (boost.teacher || 0) * Math.sin(time * 14) * 3 }),
    kid1: (time) => ({ r: Math.sin(time * 1.1) * 3, y: Math.sin(time * 1.4) * 4 }),
    kid2: (time) => ({ r: Math.sin(time * 0.9 + 1) * 3, y: Math.sin(time * 1.2 + 2) * 4 }),
    kid3: (time) => ({ r: Math.sin(time * 1.3 + 2) * 3, y: Math.sin(time * 1.1 + 1) * 4 }),
    curtain: (time) => ({ r: Math.sin(time * 0.9) * 1.5 }),
    curtain2: (time) => ({ r: Math.sin(time * 0.9 + 1.4) * 1.5 }),
    sunspin: (time) => ({ r: time * 6 + (boost.sun || 0) * 180, s: 1 + Math.sin(time * 1.5) * 0.02 + (boost.sun || 0) * 0.12 }),
    car: (time) => ({ y: Math.abs(Math.sin(time * 9)) * -1.2, x: -(boost.drive || 0) * 400 }),
    truck: (time) => ({ y: Math.abs(Math.sin(time * 6)) * -1.5 }),
    partner: (time) => ({ r: Math.sin(time * 0.95 + 0.5) * 4, y: Math.sin(time * 1.25 + 1) * 6 - (boost.love || 0) * 30 }),
    heart0: (time) => ({ y: -((time * 22) % 90), s: 0.8 + Math.sin(time * 4) * 0.15 }),
    heart1: (time) => ({ y: -((time * 18 + 30) % 90), s: 0.8 + Math.sin(time * 4 + 1) * 0.15 }),
    heart2: (time) => ({ y: -((time * 26 + 60) % 90), s: 0.8 + Math.sin(time * 4 + 2) * 0.15 }),
    snipA: (time) => ({ r: Math.sin(time * 12) * 12 }),
    snipB: (time) => ({ r: -Math.sin(time * 12) * 12 }),
    fly1: (time) => ({ x: Math.sin(time * 3.1) * 40 + Math.sin(time * 7) * 8, y: Math.cos(time * 2.3) * 25 }),
    fly2: (time) => ({ x: Math.cos(time * 2.7) * 35, y: Math.sin(time * 3.3) * 22 + Math.sin(time * 9) * 5 }),
    fly3: (time) => ({ x: Math.sin(time * 2.2 + 1) * 50, y: Math.sin(time * 4.1) * 18 }),
    q1: (time) => ({ r: Math.sin(time * 1.2) * 2.5, y: Math.sin(time * 1.5) * 3 }),
    q2: (time) => ({ r: Math.sin(time * 1.0 + 1) * 2.5, y: Math.sin(time * 1.3 + 2) * 3 }),
    q3: (time) => ({ r: Math.sin(time * 1.4 + 2) * 2.5, y: Math.sin(time * 1.1 + 1) * 3 }),
    beer: (time) => ({ r: (boost.beer || 0) * Math.sin(time * 8) * 6 }),
    twinkle: (time) => ({ o: 0.75 + 0.25 * Math.sin(time * 2) }),
    dog: (time) => ({ r: Math.sin(time * 2) * 1.5 + (boost.dog || 0) * Math.sin(time * 20) * 4, y: -(boost.dog || 0) * Math.abs(Math.sin(time * 10)) * 12 }),
    weight1: (time) => ({ y: Math.sin(time * 0.6) * 4 }),
    weight2: (time) => ({ y: Math.cos(time * 0.6) * 4 }),
    kuHour: (time, T) => ({ r: (T * 50 + time * 3) % 360 }),
    kuMin: (time, T) => ({ r: (T * 600 + time * 30) % 360 }),
    confused: (time) => ({ r: Math.sin(time * 2.2) * 8, y: Math.sin(time * 1.7) * 4, s: 1 + Math.sin(time * 3) * 0.05 }),
    lamp: (time) => ({ r: Math.sin(time * 0.8) * 1 }),
    flower: (time) => ({ r: Math.sin(time * 1.1) * 3 + (boost.bloom || 0) * Math.sin(time * 9) * 6, s: 1 + (boost.bloom || 0) * 0.25 }),
    heaven1: (time) => ({ r: Math.sin(time * 0.9) * 4, y: Math.sin(time * 1.2) * 7 }),
    heaven2: (time) => ({ r: Math.sin(time * 0.8 + 1) * 4, y: Math.sin(time * 1.1 + 1.5) * 7 })
  };

  /* ---------------------------------------------------------- Interaktionen (Tippen) */
  const anim = (el, frames, opts) => el.animate(frames, Object.assign({ duration: 600, easing: 'cubic-bezier(.34,1.56,.64,1)' }, opts));
  function toward(rec, strength = 1) {
    const r = rec.el.getBoundingClientRect();
    const p = toWorld(r.left + r.width / 2, r.top + r.height / 2);
    A.poke(strength, p.x);
    return p;
  }
  function thoughtsFrom(rec, n = 6) {
    const r = rec.el.getBoundingClientRect();
    const p = toWorld(r.left + r.width / 2, r.top + r.height / 2);
    for (let i = 0; i < n; i++) setTimeout(() => A.emit(p.x + (Math.random() - .5) * 40, p.y + (Math.random() - .5) * 40, 1), i * 60);
    if (n) setTimeout(() => GIG.Sound.play('thought'), 400);
  }
  const TAP = {
    wiggle(rec) { anim(rec.tapEl, [{ transform: 'rotate(0)' }, { transform: 'rotate(-4deg)' }, { transform: 'rotate(3deg)' }, { transform: 'rotate(-1.5deg)' }, { transform: 'rotate(0)' }], { duration: 650, easing: 'ease-out' }); GIG.Sound.play('click'); },
    tilt(rec) { rec.tapEl.style.transformOrigin = '50% 0%'; anim(rec.tapEl, [{ transform: 'rotate(0)' }, { transform: 'rotate(7deg)' }, { transform: 'rotate(-4deg)' }, { transform: 'rotate(2deg)' }, { transform: 'rotate(0)' }], { duration: 1100, easing: 'ease-out' }); GIG.Sound.play('click'); },
    hop(rec) { anim(rec.tapEl, [{ transform: 'translateY(0)' }, { transform: 'translateY(-40px) rotate(-6deg)' }, { transform: 'translateY(0)' }, { transform: 'translateY(-10px)' }, { transform: 'translateY(0)' }], { duration: 700, easing: 'ease-out' }); GIG.Sound.play('boing'); },
    clockSpin(rec) {
      SC[0].items.filter(r => r.it.id === 'clock_1' || r.it.id === 'clock_2').forEach(h =>
        anim(h.tapEl, [{ transform: 'rotate(0)' }, { transform: `rotate(${h.it.id === 'clock_1' ? 360 : 1440}deg)` }], { duration: 1400, easing: 'cubic-bezier(.6,0,.2,1)' }));
      anim(rec.tapEl, [{ transform: 'scale(1)' }, { transform: 'scale(1.06)' }, { transform: 'scale(1)' }], { duration: 500 });
      for (let i = 0; i < 8; i++) setTimeout(() => GIG.Sound.play('tick'), i * 150);
      thoughtsFrom(rec, 3);
      egg('spinClock');
    },
    buttonRed(rec) {
      clockStopped = !clockStopped;
      GIG.Sound.play(clockStopped ? 'alarm' : 'beep');
      const board = findItem('geburt', 'board_med');
      SC[0].items.forEach(r => { if (r.symName === 'clock' && r.symAnim) { if (clockStopped) r.symAnim.pause(); else r.symAnim.play(); } });
      anim(board.tapEl, [{ transform: 'translateX(0)' }, { transform: 'translateX(-4px)' }, { transform: 'translateX(4px)' }, { transform: 'translateX(-2px)' }, { transform: 'translateX(0)' }], { duration: 400, easing: 'linear' });
      if (clockStopped) egg('stopTime'); else toast(lang === 'de' ? 'Die Zeit läuft weiter.' : 'Time moves on.');
    },
    buttonBlue(rec) { GIG.Sound.play('beep'); anim(rec.tapEl, [{ transform: 'scale(1)' }, { transform: 'scale(1.6)' }, { transform: 'scale(1)' }]); },
    buttonYellow(rec) { GIG.Sound.play('beep'); anim(rec.tapEl, [{ transform: 'scale(1)' }, { transform: 'scale(1.6)' }, { transform: 'scale(1)' }]); thoughtsFrom(rec, 2); },
    swingHard() {
      bump('pendulum', 1); GIG.Sound.play('heart'); setTimeout(() => GIG.Sound.play('heart'), 900);
      // der Ballon "pocht" im Herzschlag mit
      [0, 180, 900, 1080].forEach(d => setTimeout(() => { B.squashV -= 7; }, d));
      egg('heartbeat');
    },
    blabla(rec) { anim(rec.tapEl, [{ transform: 'scale(1)' }, { transform: 'scale(1.18) rotate(-3deg)' }, { transform: 'scale(1)' }], { duration: 700 }); GIG.Sound.play('babble'); thoughtsFrom(rec, 8); setTimeout(() => A.poke(0.5), 500); egg('babble'); },
    drawer(rec) {
      anim(rec.tapEl, [{ transform: 'translateX(0)' }, { transform: 'translateX(8px)' }, { transform: 'translateX(-3px)' }, { transform: 'translateX(0)' }], { duration: 500, easing: 'ease-out' }); GIG.Sound.play('drawer');
      if (count(rec) % 3 === 0) { toys(rec); egg('blocks'); }
    },
    lamp(rec) {
      const night = rec.sceneRoot.classList.toggle('night'); GIG.Sound.play('lamp');
      anim(rec.tapEl, [{ transform: 'rotate(0)' }, { transform: 'rotate(-3deg)' }, { transform: 'rotate(0)' }], { duration: 400 });
      if (night) { egg('goodnight'); setTimeout(() => GIG.Sound.play('musicBox'), 300); }
    },
    mobileSpin(rec) { bump('mobile', 1); GIG.Sound.play('musicBox'); thoughtsFrom(rec, 7); notes(rec); egg('musicBox'); },
    duck(rec) { anim(rec.tapEl, [{ transform: 'translateY(0) rotate(0)' }, { transform: 'translateY(-46px) rotate(-18deg)' }, { transform: 'translateY(4px) rotate(6deg)' }, { transform: 'translateY(0) rotate(0)' }], { duration: 800, easing: 'ease-out' }); GIG.Sound.play('squeak'); setTimeout(() => GIG.Sound.play('splash'), 520); spawnBubbles(findInScene(rec, 'badewanne2') || findInScene(rec, 'badewanne'), 6); thoughtsFrom(rec, 3); egg('duck'); },
    flush(rec) {
      const lid = rec.el.querySelector('.toilette_deckel .tap') || rec.tapEl;
      // Original-Animation der Toilette (Deckel) einmal abspielen
      sceneOf(rec).items.forEach(r => { if (r.symStopped && rec.el.contains(r.el)) { r.symAnim.currentTime = 0; r.symAnim.play(); } });
      anim(lid, [{ transform: 'rotate(0)' }, { transform: 'rotate(-12deg)' }, { transform: 'rotate(0)' }], { duration: 600 });
      anim(rec.tapEl, [{ transform: 'translateX(0)' }, { transform: 'translateX(-2px)' }, { transform: 'translateX(2px)' }, { transform: 'translateX(-1px)' }, { transform: 'translateX(0)' }], { duration: 900, iterations: 2, easing: 'linear' });
      GIG.Sound.play('flush');
      setTimeout(() => toward(rec, -0.8), 250);
      egg('flush');
    },
    shower(rec) { GIG.Sound.play('drip'); drops(rec); },
    paper(rec) {
      anim(rec.tapEl, [{ transform: 'rotate(0)' }, { transform: 'rotate(-30deg)' }, { transform: 'rotate(10deg)' }, { transform: 'rotate(0)' }], { duration: 800, easing: 'ease-out' }); GIG.Sound.play('paper');
      if (count(rec) % 3 === 0) {
        const p = document.createElement('div'); p.className = 'paperstrip'; rec.tapEl.appendChild(p);
        setTimeout(() => p.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 800 }).onfinish = () => p.remove(), 5000);
        for (let i = 0; i < 4; i++) setTimeout(() => GIG.Sound.play('paper'), i * 250);
        egg('paperRoll');
      }
    },
    rock(rec) {
      bump('rock', 1); GIG.Sound.play('boing'); thoughtsFrom(rec, 3);
      if (count(rec) % 5 === 0) {
        const pferd = findInScene(rec, '_4feder2') || rec;
        anim(pferd.tapEl, [{ transform: 'translateY(0) rotate(0)' }, { transform: 'translateY(-90px) rotate(-180deg)' }, { transform: 'translateY(-40px) rotate(-330deg)' }, { transform: 'translateY(0) rotate(-360deg)' }, { transform: 'translateY(-12px) rotate(-360deg)' }, { transform: 'translateY(0) rotate(-360deg)' }], { duration: 1300, easing: 'ease-in-out' });
        setTimeout(() => GIG.Sound.play('laugh'), 500);
        egg('rodeo');
      }
    },
    swing(rec) {
      sceneOf(rec).items.filter(r => rec.el.contains(r.el) && /^schaukel_bank/.test(r.it.id || '')).forEach((r, i) =>
        anim(r.tapEl, [{ transform: 'rotate(0)' }, { transform: `rotate(${i ? -28 : 32}deg)` }, { transform: `rotate(${i ? 22 : -26}deg)` }, { transform: 'rotate(10deg)' }, { transform: 'rotate(0)' }], { duration: 2400, easing: 'ease-in-out' }));
      bump('swing', 1); GIG.Sound.play('creak'); setTimeout(() => GIG.Sound.play('creak'), 900); setTimeout(() => GIG.Sound.play('laugh'), 400); thoughtsFrom(rec, 3); },
    friend(rec) {
      const k = rec;
      anim(k.tapEl, [{ transform: 'translateX(0) rotate(0)' }, { transform: 'translateX(-70px) rotate(-10deg)' }, { transform: 'translateX(4px) rotate(3deg)' }, { transform: 'translateX(0) rotate(0)' }], { duration: 1100, easing: 'cubic-bezier(.34,1.3,.64,1)' });
      setTimeout(() => { A.poke(0.9, 2000); GIG.Sound.play('rubber'); A.burst(6); GIG.Sound.play('laugh'); }, 330);
      thoughtsFrom(rec, 5);
      egg('friends');
    },
    cloud(rec) {
      bump('cloud', 1); anim(rec.tapEl, [{ transform: 'scale(1)' }, { transform: 'scale(1.12, .92)' }, { transform: 'scale(.96, 1.05)' }, { transform: 'scale(1)' }], { duration: 900 }); GIG.Sound.play('whoosh'); B.wind += 25; setTimeout(() => B.wind -= 25, 1200);
      if (count(rec) % 2 === 0) { rain(rec); egg('rain'); }
    },

    /* ---------- ab Kindergarten ---------- */
    hands(rec) { shake(rec, 3); GIG.Sound.play('laugh'); thoughtsFrom(rec, 4); },
    abacus(rec) {
      const k = rec.tapEl.querySelectorAll('.kugeln .tap, .tap')[1] || rec.tapEl;
      anim(k, [{ transform: 'translateX(0)' }, { transform: 'translateX(12px)' }, { transform: 'translateX(-6px)' }, { transform: 'translateX(0)' }], { duration: 600 });
      for (let i = 0; i < 5; i++) setTimeout(() => GIG.Sound.play('click'), i * 90);
      bubbleText(rec, ['1 + 1 = 2', '2 + 2 = 4', '3 × 3 = 9'][count(rec) % 3]);
      thoughtsFrom(rec, 4); egg('abacus');
    },
    paint(rec) {
      const a = findInScene(rec, 'ausmalung');
      if (a) anim(a.el, [{ filter: 'saturate(1) hue-rotate(0deg)' }, { filter: 'saturate(2.2) hue-rotate(160deg)' }, { filter: 'saturate(1) hue-rotate(360deg)' }], { duration: 1400, easing: 'ease-in-out' });
      GIG.Sound.play('paper'); thoughtsFrom(rec, 5);
      if (count(rec) >= 2) egg('paint');
    },
    chalk(rec) { bubbleText(rec, ['A B C', '1 + 1 = 2', 'Hallo!'][count(rec) % 3], 'chalk'); GIG.Sound.play('chalk'); thoughtsFrom(rec, 5); },
    globe(rec) { shake(rec, 2); GIG.Sound.play('whoosh'); thoughtsFrom(rec, 4); },
    teacher(rec) {
      bump('teacher', 1); GIG.Sound.play('shush');
      bubbleText(rec, lang === 'de' ? ['Ruhe bitte!', 'Setzen, sechs!', 'Hausaufgaben!'][count(rec) % 3] : ['Quiet please!', 'Sit down!', 'Homework!'][count(rec) % 3]);
      if (count(rec) >= 3) egg('teacher');
    },
    kid(rec) { anim(rec.tapEl, [{ transform: 'translateY(0)' }, { transform: 'translateY(-30px) rotate(-6deg)' }, { transform: 'translateY(0)' }], { duration: 700 }); GIG.Sound.play('laugh'); A.poke(0.4); },
    guitar(rec) { shake(rec, 4); GIG.Sound.play('guitar'); for (let i = 0; i < 3; i++) setTimeout(() => { B.squashV += 8; B.rotV += (i % 2 ? 1 : -1) * 200; }, i * 220); egg('airguitar'); },
    tv(rec) {
      const s = findInScene(rec, '_7TV_Bild') || rec;
      anim(s.tapEl, [{ filter: 'none' }, { filter: 'contrast(3) grayscale(1) blur(1px)' }, { filter: 'none' }], { duration: 400 });
      GIG.Sound.play('static');
    },
    cactus(rec) {
      shake(rec, 2); A.poke(1.6, toWorld(...centerOf(rec)).x); GIG.Sound.play('squeak');
      speech(lang === 'de' ? 'Autsch!' : 'Ouch!'); egg('cactus');
    },
    game(rec) { GIG.Sound.play('game'); shake(rec, 1); thoughtsFrom(rec, 3); },
    sun(rec) { bump('sun', 1); GIG.Sound.play('levelUp'); thoughtsFrom(rec, 6); },
    honk(rec) { GIG.Sound.play('honk'); shake(rec, 1); if (count(rec) >= 3) egg('honk'); },
    tree(rec) { anim(rec.tapEl, [{ transform: 'rotate(0)' }, { transform: 'rotate(4deg)' }, { transform: 'rotate(-3deg)' }, { transform: 'rotate(0)' }], { duration: 900, easing: 'ease-out' }); GIG.Sound.play('leaves'); },
    couch(rec) { anim(rec.tapEl, [{ transform: 'scaleY(1)' }, { transform: 'scaleY(.92)' }, { transform: 'scaleY(1.03)' }, { transform: 'scaleY(1)' }], { duration: 500 }); GIG.Sound.play('boing'); },
    pizza(rec) { anim(rec.tapEl, [{ transform: 'translateY(0)' }, { transform: 'translateY(-14px) rotate(-8deg)' }, { transform: 'translateY(0)' }], { duration: 500 }); GIG.Sound.play('paper'); },
    partner(rec) {
      bump('love', 1); GIG.Sound.play('kiss');
      heartsFrom(rec, 6); A.poke(0.5); B.squashV -= 10;
      egg('love');
    },
    flies(rec) { GIG.Sound.play('swat'); anim(rec.tapEl, [{ transform: 'scale(1)' }, { transform: 'scale(3)' }, { transform: 'scale(1)' }], { duration: 300 }); if (count(rec) >= 2) egg('flies'); },
    bill(rec) {
      anim(rec.tapEl, [{ transform: 'scale(1) rotate(0)' }, { transform: 'scale(1.15) rotate(-3deg)' }, { transform: 'scale(1) rotate(0)' }], { duration: 600 });
      GIG.Sound.play('paper'); toast(lang === 'de' ? 'Miete, Strom, Rundfunkbeitrag … willkommen im Erwachsenenleben.' : 'Rent, power, TV licence … welcome to adulthood.'); egg('bill');
    },
    dishes(rec) { shake(rec, 1); GIG.Sound.play('clink'); },
    typing(rec) { for (let i = 0; i < 10; i++) setTimeout(() => GIG.Sound.play('click'), i * 70); thoughtsFrom(rec, 3); },
    ticket(rec) {
      shake(rec, 1); GIG.Sound.play('ticket');
      const n = 200 + ((Math.random() * 300) | 0);
      toast(lang === 'de' ? `Ihre Wartenummer: ${n}. Aktuell aufgerufen: 17.` : `Your number: ${n}. Now serving: 17.`); egg('ticket');
    },
    queue(rec) { anim(rec.tapEl, [{ transform: 'translateX(0)' }, { transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'translateX(0)' }], { duration: 400 }); GIG.Sound.play('sigh'); },
    beer(rec) {
      bump('beer', 1); GIG.Sound.play('cork'); setTimeout(() => GIG.Sound.play('splash'), 200);
      // der Ballon wird etwas beschwipst
      for (let i = 0; i < 6; i++) setTimeout(() => { B.rotV += (i % 2 ? 1 : -1) * 260; B.vx += (i % 2 ? 1 : -1) * 60; }, i * 260);
      speech(lang === 'de' ? 'Prost!' : 'Cheers!'); egg('beer');
    },
    todo(rec) { bubbleText(rec, '✓ ✓ ✗'); GIG.Sound.play('chalk'); },
    desklamp(rec) { rec.el.classList.toggle('off'); GIG.Sound.play('lamp'); },
    camera(rec) {
      FX.photoFlash(sceneOf(rec));
      egg('camera');
    },
    house(rec) { shake(rec, 1); GIG.Sound.play('knock'); },
    dog(rec) { bump('dog', 1); GIG.Sound.play('bark'); setTimeout(() => GIG.Sound.play('bark'), 260); bubbleText(rec, lang === 'de' ? 'Wuff!' : 'Woof!'); egg('dog'); },
    fire(rec) { shake(rec, 1); GIG.Sound.play('fire'); for (let i = 0; i < 6; i++) setTimeout(() => A.emit(B.x + (Math.random() - .5) * 40, B.y, -1), i * 80); },
    photos(rec) {
      anim(rec.tapEl, [{ transform: 'rotate(0)' }, { transform: 'rotate(2deg)' }, { transform: 'rotate(-2deg)' }, { transform: 'rotate(0)' }], { duration: 700 });
      toast(lang === 'de' ? 'Wer ist das noch mal auf dem Foto …?' : 'Who is that in the photo again …?'); GIG.Sound.play('sigh');
    },
    cuckoo(rec) { GIG.Sound.play('cuckoo'); setTimeout(() => GIG.Sound.play('cuckoo'), 600); shake(rec, 1); bubbleText(rec, lang === 'de' ? 'Kuckuck!' : 'Cuckoo!'); egg('cuckoo'); },
    trafficlight(rec) {
      const f = rec.el.querySelector('.ampel_farben img');
      if (f) { const n = count(rec) % 3; f.style.transform = `translateY(${[-77, 0, 77][n]}px)`; f.style.transition = 'transform .3s'; }
      GIG.Sound.play('beep'); if (count(rec) >= 3) egg('traffic');
    },
    signpost(rec) { anim(rec.tapEl, [{ transform: 'rotate(0)' }, { transform: 'rotate(25deg)' }, { transform: 'rotate(-20deg)' }, { transform: 'rotate(10deg)' }, { transform: 'rotate(0)' }], { duration: 1200, easing: 'ease-in-out' }); GIG.Sound.play('creak'); egg('signpost'); },
    stairlift(rec) {
      anim(rec.tapEl, [{ transform: 'translate(0,0)' }, { transform: 'translate(150px,260px)' }, { transform: 'translate(150px,260px)' }, { transform: 'translate(0,0)' }], { duration: 4200, easing: 'ease-in-out' });
      GIG.Sound.play('motor'); egg('stairlift');
    },
    grandkid(rec) {
      const names = lang === 'de' ? ['Lisa? … Laura?', 'Paul! Nein … Peter?', 'Wie hieß sie noch?'] : ['Lisa? … Laura?', 'Paul! No … Peter?', 'What was her name?'];
      kidHop(rec); speech(names[count(rec) % 3]); egg('names');
    },
    mirror(rec) {
      anim(rec.tapEl, [{ filter: 'brightness(1)' }, { filter: 'brightness(1.4)' }, { filter: 'brightness(1)' }], { duration: 600 });
      speech(lang === 'de' ? 'Wer ist das?' : 'Who is that?'); egg('mirror');
    },
    flushOld(rec) { GIG.Sound.play('flush'); shake(rec, 2); },
    bus(rec) { GIG.Sound.play('honk'); bubbleText(rec, lang === 'de' ? 'Bus fällt aus.' : 'Bus cancelled.'); },
    song(rec) {
      GIG.Sound.play('song'); notes(rec);
      // Musik erreicht den Ballon noch: er richtet sich kurz auf
      B.lieBoost = 1; B.squashV -= 8; heartsFrom(rec, 3);
      toast(lang === 'de' ? 'Das alte Lieblingslied – er summt mit.' : 'The old favourite song – he hums along.'); egg('song');
    },
    flower(rec) { shake(rec, 1); GIG.Sound.play('drip'); },
    rollator(rec) { anim(rec.tapEl, [{ transform: 'translateX(0)' }, { transform: 'translateX(40px)' }, { transform: 'translateX(0)' }], { duration: 1600, easing: 'ease-in-out' }); GIG.Sound.play('creak'); },
    bloom(rec) { bump('bloom', 1); GIG.Sound.play('levelUp'); heartsFrom(rec, 4); egg('bloom'); }
  };
  function centerOf(rec) { const r = rec.el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }
  function sceneOf(rec) { return SC.find(x => x.root === rec.sceneRoot); }
  function findInScene(rec, id) { const s = SC.find(x => x.root === rec.sceneRoot); return s && s.items.find(r => r.it.id === id); }
  function shake(rec, n = 1) { anim(rec.tapEl, [{ transform: 'translateX(0)' }, { transform: `translateX(${-3 * n}px)` }, { transform: `translateX(${3 * n}px)` }, { transform: `translateX(${-1.5 * n}px)` }, { transform: 'translateX(0)' }], { duration: 420, easing: 'linear' }); }
  function kidHop(rec) { anim(rec.tapEl, [{ transform: 'translateY(0)' }, { transform: 'translateY(-24px)' }, { transform: 'translateY(0)' }], { duration: 600 }); }
  function bubbleText(rec, text, cls = '') {
    const [cx, cy] = centerOf(rec);
    const s = document.createElement('div'); s.className = 'speech small ' + cls; s.textContent = text;
    s.style.left = (cx - 10) + 'px'; s.style.top = (cy - rec.el.getBoundingClientRect().height / 2 - 50) + 'px';
    stage.appendChild(s); setTimeout(() => s.remove(), 2300);
  }
  function heartsFrom(rec, n) {
    const [cx, cy] = centerOf(rec);
    for (let i = 0; i < n; i++) {
      const h = document.createElement('span'); h.className = 'note heart'; h.textContent = '♥';
      h.style.left = (cx + (Math.random() - .5) * 60) + 'px'; h.style.top = cy + 'px';
      h.style.setProperty('--dx', ((Math.random() - .5) * 90) + 'px'); h.style.setProperty('--rot', ((Math.random() - .5) * 30) + 'deg');
      h.style.animationDelay = (i * 0.1) + 's'; h.style.position = 'fixed'; h.style.zIndex = 4;
      stage.appendChild(h); setTimeout(() => h.remove(), 2400);
    }
  }
  /* ---------- Szenen-Effekte (zeitbasiert, beim Vorwärtsscrollen ausgelöst) ---------- */
  const toScreen = (x, y) => [setLeft + x * S, setTop + y * S];
  const FX = {
    // Abschlussfoto: Blitz aus dem Objektiv, Kamera zuckt, Ballon kneift die Augen zu, "NO SD-CARD"
    photoFlash(s) {
      const cam = s.items.find(r => r.it.id === 'kamera');
      const lcd = s.items.find(r => r.it.id === 'lcd');
      const [ox, oy] = toScreen(640, 440), [gx, gy] = toScreen(628, 486);
      const f = document.createElement('div'); f.className = 'flashbloom';
      f.style.setProperty('--x', ox + 'px'); f.style.setProperty('--y', oy + 'px');
      stage.appendChild(f);
      f.animate([{ opacity: 0 }, { opacity: 1, offset: 0.06 }, { opacity: 0.85, offset: 0.2 }, { opacity: 0 }], { duration: 1100, easing: 'cubic-bezier(.2,.7,.3,1)' }).onfinish = () => f.remove();
      const g = document.createElement('div'); g.className = 'glint';
      g.style.left = gx + "px"; g.style.top = gy + "px";
      stage.appendChild(g);
      g.animate([{ transform: 'translate(-50%,-50%) scale(0) rotate(0)', opacity: 1 }, { transform: 'translate(-50%,-50%) scale(1.6) rotate(45deg)', opacity: 1, offset: 0.35 }, { transform: 'translate(-50%,-50%) scale(.4) rotate(90deg)', opacity: 0 }], { duration: 700, easing: 'ease-out' }).onfinish = () => g.remove();
      if (cam) anim(cam.tapEl, [{ transform: 'translateY(0) scale(1)' }, { transform: 'translateY(5px) scale(.97)', offset: 0.15 }, { transform: 'translateY(-2px) scale(1.01)', offset: 0.45 }, { transform: 'translateY(0) scale(1)' }], { duration: 650, easing: 'ease-out' });
      stage.animate([{ transform: 'translate(0,0)' }, { transform: 'translate(-3px,2px)' }, { transform: 'translate(2px,-1px)' }, { transform: 'translate(0,0)' }], { duration: 260 });
      B.squashV -= 14; B.rotV += 60;
      GIG.Sound.play('shutter');
      if (lcd) setTimeout(() => lcd.tapEl.animate([{ opacity: 0 }, { opacity: 1, offset: .08 }, { opacity: 1, offset: .3 }, { opacity: 0, offset: .38 }, { opacity: 1, offset: .46 }, { opacity: 1, offset: .7 }, { opacity: 0, offset: .78 }, { opacity: 1, offset: .86 }, { opacity: 0 }], { duration: 2400 }), 380);
      if (lcd) setTimeout(() => GIG.Sound.play('beep'), 420);
    },
    // Letzter Atemzug: die letzten Gedanken steigen leise auf
    lastBreath() {
      for (let i = 0; i < 22; i++) setTimeout(() => A.emit(B.x + (Math.random() - .5) * 30, B.y - 10 + (Math.random() - .5) * 30, -1), i * 70);
      B.squashV -= 5;
      GIG.Sound.play('breath');
    },
    // Ausmalbild fertig: kurzes Funkeln
    paintDone(s) {
      const a = s.items.find(r => r.it.id === 'ausmalung');
      if (!a) return;
      anim(a.tapEl, [{ filter: 'brightness(1) saturate(1)' }, { filter: 'brightness(1.25) saturate(1.5)', offset: 0.3 }, { filter: 'brightness(1) saturate(1)' }], { duration: 900, easing: 'ease-out' });
      const r = a.el.getBoundingClientRect();
      for (let i = 0; i < 8; i++) {
        const sp = document.createElement('span'); sp.className = 'sparkle'; sp.textContent = '✦';
        sp.style.left = (r.left + Math.random() * r.width) + 'px'; sp.style.top = (r.top + Math.random() * r.height) + 'px';
        sp.style.color = ['#f2b84a', '#e2678a', '#5cc489', '#6d9ee0'][i % 4];
        sp.style.animationDelay = (i * 0.06) + 's';
        stage.appendChild(sp); setTimeout(() => sp.remove(), 1400);
      }
      GIG.Sound.play('sparkle');
      setTimeout(() => thoughtsFrom(a, 6), 200);
    }
  };
  function flash() {
    const f = document.createElement('div'); f.className = 'flash'; stage.appendChild(f);
    f.animate([{ opacity: 0.95 }, { opacity: 0 }], { duration: 700, easing: 'ease-out' }).onfinish = () => f.remove();
  }
  const taps = new Map();
  function count(rec) { const n = (taps.get(rec) || 0) + 1; taps.set(rec, n); return n; }
  function onTap(rec, e) {
    const fn = TAP[rec.it.tap];
    if (fn) fn(rec, e);
    hintDone(); wake();
  }
  function toys(rec) {
    ['wuerfel.svg', 'dreieck.svg', 'zylinder.svg', 'wuerfel.svg'].forEach((f, i) => {
      const t = new Image(); t.src = ASSET + f; t.className = 'toy'; t.alt = '';
      t.style.left = (30 + i * 12) + '%'; t.style.top = '30%';
      t.style.setProperty('--dx', ((i - 1.5) * 70 + (Math.random() - .5) * 30) + 'px');
      t.style.setProperty('--rot', ((Math.random() - .5) * 200) + 'deg');
      t.style.setProperty('--fy', (220 + Math.random() * 40) + 'px');
      t.style.animationDelay = (i * 0.12) + 's';
      rec.tapEl.appendChild(t);
      setTimeout(() => GIG.Sound.play('click'), 900 + i * 120);
      setTimeout(() => { t.classList.add('fade'); setTimeout(() => t.remove(), 900); }, 6000);
    });
  }
  function rain(rec) {
    for (let i = 0; i < 40; i++) {
      const d = document.createElement('span'); d.className = 'rain';
      d.style.left = (15 + Math.random() * 70) + '%'; d.style.top = '60%'; d.style.animationDelay = (Math.random() * 1.6) + 's';
      rec.tapEl.appendChild(d); setTimeout(() => d.remove(), 2600);
    }
    for (let i = 0; i < 6; i++) setTimeout(() => GIG.Sound.play('drip'), i * 260);
  }

  /* ---------------------------------------------------------- Easter Eggs */
  const EGG_IDS = Object.keys(GIG.eggs || {});
  let found = new Set();
  try { found = new Set(JSON.parse(localStorage.getItem('gig-eggs') || '[]')); } catch (e) { }
  function egg(id) {
    if (!GIG.eggs[id] || found.has(id)) return;
    found.add(id);
    try { localStorage.setItem('gig-eggs', JSON.stringify([...found])); } catch (e) { }
    renderEggs();
    const btn = $('#eggBtn'); btn.classList.remove('pop'); void btn.offsetWidth; btn.classList.add('pop');
    toast(`✦ ${t('eggToast')}: ${tr(GIG.eggs[id]).replace(/\s*\(.*\)$/, '')} · ${found.size}/${EGG_IDS.length}`);
    setTimeout(() => GIG.Sound.play('levelUp'), 150);
  }
  function renderEggs() {
    $('#eggCount').textContent = `${found.size}/${EGG_IDS.length}`;
    $('#eggBtn').setAttribute('aria-label', `${t('discovered')}: ${found.size}/${EGG_IDS.length}`);
    $('#eggList').innerHTML = EGG_IDS.map(id => found.has(id) ? `<div class="got">${tr(GIG.eggs[id]).replace(/\s*\(.*\)$/, '')}</div>`
      : `<div class="no">${id === 'firstWord' ? tr(GIG.eggs[id]).replace(/^[^(]*\(/, '').replace(/\)$/, '') : '???'}</div>`).join('');
  }
  $('#eggBtn').addEventListener('click', () => { const l = $('#eggList'); l.hidden = !l.hidden; GIG.Sound.play('click'); });

  // Ballon kitzeln (5× schnell antippen)
  let tickles = [];
  function tickle() {
    const now = performance.now();
    tickles = tickles.filter(x => now - x < 2200); tickles.push(now);
    if (tickles.length >= 5) {
      tickles = [];
      B.rotV += 1400; B.squashV += 18; A.burst(16);
      GIG.Sound.play('laugh'); setTimeout(() => GIG.Sound.play('laugh'), 300);
      speech(lang === 'de' ? 'Hihi!' : 'Hehe!');
      egg('tickle');
    }
  }
  // Erstes Wort: "mama" / "papa" tippen
  let keys = '';
  window.addEventListener('keydown', e => {
    wake();
    if (e.key.length !== 1) return;
    keys = (keys + e.key.toLowerCase()).slice(-4);
    if (keys === 'mama' || keys === 'papa') {
      speech(keys === 'mama' ? 'Mama!' : 'Papa!');
      GIG.Sound.play('babble'); A.poke(0.6); A.burst(10);
      egg('firstWord'); keys = '';
    }
  });
  function speech(text) {
    const s = document.createElement('div'); s.className = 'speech'; s.textContent = text;
    const R = 44 * B.size;
    s.style.left = (setLeft + (B.x + R * 0.7) * S) + 'px';
    s.style.top = (setTop + (B.y - R * 1.4) * S - 40) + 'px';
    stage.appendChild(s); setTimeout(() => s.remove(), 2300);
  }
  // Mittagsschlaf: 14 s ohne Eingabe
  let lastInput = performance.now(), sleeping = false, zzzTimer = 0;
  function wake() {
    lastInput = performance.now();
    if (sleeping) { sleeping = false; B.sleep = 0; A.poke(0.7); GIG.Sound.play('pop'); }
  }
  ['pointermove', 'pointerdown', 'wheel', 'touchstart'].forEach(ev => window.addEventListener(ev, wake, { passive: true }));
  function spawnBubbles(rec, n) {
    if (!rec) return;
    const host = rec.el.querySelector('[data-bubbles]') || rec.el;
    for (let i = 0; i < n; i++) {
      const b = document.createElement('span'); b.className = 'bubble';
      const sz = 8 + Math.random() * 22;
      b.style.cssText = `width:${sz}px;height:${sz}px;left:${Math.random() * 90}%;top:${40 + Math.random() * 40}%;--dx:${(Math.random() - .5) * 60}px;animation-delay:${Math.random() * .5}s`;
      host.appendChild(b); setTimeout(() => b.remove(), 4200);
    }
  }
  function drops(rec) {
    for (let i = 0; i < 26; i++) {
      const d = document.createElement('span'); d.className = 'drop';
      d.style.left = (66 + Math.random() * 26) + '%'; d.style.top = '70%'; d.style.animationDelay = (Math.random() * 0.9) + 's';
      rec.tapEl.appendChild(d); setTimeout(() => d.remove(), 1800);
    }
  }
  function notes(rec) {
    '♪♫♪♩'.split('').forEach((c, i) => {
      const n = document.createElement('span'); n.className = 'note'; n.textContent = c;
      n.style.left = (20 + i * 18) + '%'; n.style.top = '70%';
      n.style.setProperty('--dx', ((Math.random() - .5) * 80) + 'px'); n.style.setProperty('--rot', ((Math.random() - .5) * 40) + 'deg');
      n.style.animationDelay = (i * 0.15) + 's';
      rec.tapEl.appendChild(n); setTimeout(() => n.remove(), 2600);
    });
  }

  // Ballon antippen
  A.balloonEl.addEventListener('pointerdown', (e) => {
    e.stopPropagation();
    A.poke(1, toWorld(e.clientX, e.clientY).x);
    A.burst(8);
    GIG.Sound.play('rubber');
    hintDone(); wake(); tickle();
  });

  /* ---------------------------------------------------------- Koordinaten + Maus */
  let setLeft = 0, camX = 640;
  function toWorld(cx, cy) { return { x: (cx - setLeft) / S, y: (cy - setTop) / S }; }
  const stage = $('#stage');
  let lastPM = null;
  window.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    const p = toWorld(e.clientX, e.clientY), now = performance.now();
    if (lastPM) {
      const dt = Math.max(8, now - lastPM.t) / 1000;
      // Mausgeschwindigkeit (Welt-Einheiten/s), geglättet → "Wind" für den Ballon
      B.pointerV.x = B.pointerV.x * 0.6 + ((p.x - lastPM.x) / dt) * 0.4;
      B.pointerV.y = B.pointerV.y * 0.6 + ((p.y - lastPM.y) / dt) * 0.4;
    }
    lastPM = { x: p.x, y: p.y, t: now };
    B.pointer = p;
  }, { passive: true });
  document.addEventListener('pointerleave', () => { B.pointer = null; lastPM = null; });
  // Handy: Neigen bewegt den Ballon (wo ohne Erlaubnis verfügbar)
  window.addEventListener('deviceorientation', e => { if (e.gamma != null) B.tilt = clamp(e.gamma, -30, 30); }, { passive: true });

  /* ---------------------------------------------------------- UI */
  const ui = {
    chip: $('#chapterChip'), kn: $('#knowledge'), kList: $('#kList'), kChapter: $('#kChapter'), kCount: $('#kCount'),
    learn: $('#learn'), lcFill: $('#lcFill'), lcPlus: $('#lcPlus'), meterVal: $('#meterVal'), kLeben: $('#kLeben'), kChips: $('#kChips'), stations: $('.stations'), ct: $('#chapterTitle'),
    intro: $('#intro'), end: $('#endcard'), toast: $('#toast')
  };
  const ICONS = {
    ear: '<path d="M7 9a5 5 0 0110 0c0 3-3 4-3 7a3 3 0 01-5.5 1.6"/><path d="M10 10a2 2 0 014 0c0 1.3-1.5 1.8-1.5 3"/>',
    eye: '<path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12z"/><circle cx="12" cy="12" r="2.8"/>',
    spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M18.4 5.6l-2.8 2.8M8.4 15.6l-2.8 2.8"/>',
    heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.6-7 10-7 10z"/>',
    speech: '<path d="M4 6h16v10H10l-4 3v-3H4z"/><path d="M8 10h8M8 13h5"/>',
    drop: '<path d="M12 3s6 6.5 6 11a6 6 0 01-12 0c0-4.5 6-11 6-11z"/>',
    body: '<circle cx="12" cy="5" r="2.2"/><path d="M12 8v7M8 10l4 1 4-1M9 21l3-6 3 6"/>',
    people: '<circle cx="8.5" cy="8" r="2.5"/><circle cx="16" cy="9" r="2"/><path d="M3.5 19a5 5 0 0110 0M13.5 18.5a4 4 0 017 0"/>',
    hand: '<path d="M8 13V6.5a1.5 1.5 0 013 0V11M11 10V4.5a1.5 1.5 0 013 0V11M14 10.5V6a1.5 1.5 0 013 0v7c0 4-2.5 7-6 7-2.5 0-4-1.2-5.2-3L4 13.6a1.5 1.5 0 012.4-1.8L8 13.5"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3.5 2"/>',
    mirror: '<path d="M7 7h10l-3-3M17 17H7l3 3"/>'
  };
  const icon = n => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[n] || ICONS.spark}</svg>`;

  // Alle Infos (auch künftiger Kapitel) indizieren – für die Spiegel-Verweise
  const infoIndex = {};
  GIG.chapters.forEach(c => c.infos.forEach(inf => infoIndex[inf.id] = { inf, chapter: c }));

  // Lebenslinie: spielbare Kapitel + gesperrte künftige
  function buildStations() {
    ui.stations.innerHTML = '';
    GIG.chapters.forEach((c, i) => {
      const s = SC.find(x => x.def.id === c.id);
      const li = document.createElement('li');
      if (!s) li.className = 'locked';
      li.innerHTML = `<button ${s ? '' : 'disabled'} aria-label="${tr(c.title)}, ${tr(c.age)}"><span class="dot"></span><span class="lbl">${tr(c.title)} · ${tr(c.age)}</span></button>`;
      if (s) li.querySelector('button').addEventListener('click', () => jumpTo(s));
      ui.stations.appendChild(li);
    });
  }
  function jumpTo(s) { bypassGates(3500); window.scrollTo({ top: (s.start + 1.6) * unitPx, behavior: reduced ? 'auto' : 'smooth' }); }

  let shownChapter = null;
  function renderKnowledge(s, animate) {
    const c = s.chapter;
    ui.kChapter.textContent = tr(c.title);
    ui.kCount.textContent = c.infos.length;
    const missingEn = lang === 'en' && c.infos.some(i => !i.title.en);
    const fb = $('#kFallback'); fb.hidden = !missingEn; fb.textContent = t('enFallback');
    ui.kList.innerHTML = '';
    c.infos.forEach((inf, i) => {
      const li = document.createElement('li');
      li.dataset.info = inf.id;
      if (animate) { li.className = 'k-anim'; li.style.animationDelay = (i * 0.07) + 's'; }
      const m = inf.mirror && infoIndex[inf.mirror];
      const later = m && GIG.chapters.indexOf(m.chapter) > GIG.chapters.indexOf(c);
      const mLabel = later ? (lang === 'de' ? 'Später im Leben' : 'Later in life') : (lang === 'de' ? 'Gelernt mit' : 'Learned at');
      const mirror = m ? `<span class="k-mirror">${icon('mirror')}${mLabel}${later ? ':' : ''} ${later ? tr(m.inf.title) + ' · ' + tr(m.chapter.age) : tr(m.chapter.age) + ': ' + tr(m.inf.title)}</span>` : '';
      const src = (inf.sources || []).map(x => `<a href="${x.url}" target="_blank" rel="noopener">${x.label}</a>`).join(' · ');
      li.innerHTML = `<button class="k-item" aria-expanded="false">
          <span class="k-icon">${icon(inf.icon)}</span>
          <span><span class="k-title">${tr(inf.title)}</span><p class="k-short">${tr(inf.short)}</p><span class="k-toggle">${t('readMore')}</span></span>
        </button>
        <div class="k-more"><div style="padding:0 8px 12px 52px"><p class="k-text">${tr(inf.body)}</p>${mirror}${src ? `<p class="k-src">${t('source')}: ${src}</p>` : ''}</div></div>`;
      const btn = li.querySelector('.k-item');
      btn.addEventListener('click', () => {
        const open = li.classList.toggle('open');
        btn.setAttribute('aria-expanded', open);
        li.querySelector('.k-toggle').textContent = open ? t('readLess') : t('readMore');
        GIG.Sound.play('click');
      });
      ui.kList.appendChild(li);
    });
  }
  $('#kToggle').addEventListener('click', () => {
    const c = ui.kn.classList.toggle('collapsed');
    $('#kToggle').setAttribute('aria-expanded', !c);
    ui.kn.classList.remove('has-new');
    GIG.Sound.play('click');
  });
  // Themen-Chip → Panel öffnen und passenden Eintrag aufklappen
  ui.kChips.addEventListener('click', e => {
    const b = e.target.closest('.k-chip'); if (!b) return;
    ui.kn.classList.remove('collapsed', 'has-new'); $('#kToggle').setAttribute('aria-expanded', true);
    const li = ui.kList.querySelector(`li[data-info="${b.dataset.info}"]`);
    if (li) {
      if (!li.classList.contains('open')) li.querySelector('.k-item').click();
      li.classList.remove('flash'); void li.offsetWidth; li.classList.add('flash');
      setTimeout(() => li.scrollIntoView({ block: 'nearest', behavior: reduced ? 'auto' : 'smooth' }), 350);
    }
  });

  // "Übersetzung": Was der Ballon gerade erlebt ↔ was im echten Leben passiert
  let lastBeat = null;
  function updateBeat(s, lt) {
    const beats = (GIG.beats || {})[s.def.id];
    if (!beats) return;
    let b = beats[0];
    for (const x of beats) if (lt >= x.t) b = x;
    if (b === lastBeat) return;
    lastBeat = b;
    [[ui.kLeben, b.leben]].forEach(([el, txt]) => {
      el.textContent = tr(txt); el.classList.remove('swap'); void el.offsetWidth; el.classList.add('swap');
    });
  }

  // Lernstand: weiche Zahl, Puls bei jedem ankommenden Gedanken
  let shownPct = 0, lastPulse = 0;
  A.onThought = () => {
    const now = performance.now();
    if (now - lastPulse < 140) return;
    lastPulse = now;
    ui.lcFill.animate([{ boxShadow: '0 0 0 0 rgba(72,179,122,.55)' }, { boxShadow: '0 0 0 9px rgba(72,179,122,0)' }], { duration: 700, easing: 'ease-out' });
    ui.lcPlus.animate([{ opacity: 0, transform: 'translateY(4px)' }, { opacity: 1, transform: 'translateY(-4px)', offset: .3 }, { opacity: 0, transform: 'translateY(-16px)' }], { duration: 800, easing: 'ease-out' });
  };
  function levelUpUI() {
    ui.learn.classList.remove('levelup'); void ui.learn.offsetWidth; ui.learn.classList.add('levelup');
  }

  function setChapter(s) {
    if (shownChapter === s) return;
    const first = shownChapter === null;
    shownChapter = s;
    const c = s.chapter, n = String(s.index + 1).padStart(2, '0');
    ui.chip.innerHTML = `<span class="chip-num swap">${n}</span><span class="chip-title swap">${tr(c.title)}</span><span class="chip-age swap">${tr(c.age)}</span>`;
    renderKnowledge(s, !first);
    ui.kChips.innerHTML = c.infos.map(inf => `<button class="k-chip" data-info="${inf.id}">${icon(inf.icon)}${tr(inf.title)}</button>`).join('');
    lastBeat = null;
    if (!first && ui.kn.classList.contains('collapsed')) ui.kn.classList.add('has-new');
    [...ui.stations.children].forEach((li, i) => {
      const idx = SC.findIndex(x => x.def.id === GIG.chapters[i].id);
      li.classList.toggle('now', idx === s.index);
      li.classList.toggle('done', idx > -1 && idx < s.index);
    });
    GIG.Sound.startAmbience(s.def.id);
  }

  function applyLang() {
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-i18n]').forEach(n => n.textContent = t(n.dataset.i18n));
    $('#langBtn span').textContent = t('lang');
    $('#langBtn').setAttribute('aria-label', t('langLabel'));
    $('#soundBtn').setAttribute('aria-label', GIG.Sound.enabled ? t('soundOff') : t('soundOn'));
    $('#credits').textContent = GIG.credits[lang];
    document.title = t('title');
    buildStations();
    if (shownChapter) { const s = shownChapter; shownChapter = null; setChapter(s); }
    lastCT = null; lastBeat = null;
    renderEggs();
  }
  $('#langBtn').addEventListener('click', () => {
    lang = lang === 'de' ? 'en' : 'de';
    try { localStorage.setItem('gig-lang', lang); } catch (e) { }
    applyLang(); GIG.Sound.play('click');
  });
  $('#soundBtn').addEventListener('click', () => {
    // iOS: Bewegungssensor braucht eine Nutzer-Geste
    try { if (window.DeviceOrientationEvent && DeviceOrientationEvent.requestPermission) DeviceOrientationEvent.requestPermission().catch(() => { }); } catch (e) { }
    const on = !GIG.Sound.enabled;
    GIG.Sound.setEnabled(on);
    $('#soundBtn').setAttribute('aria-pressed', on);
    $('#soundBtn').setAttribute('aria-label', on ? t('soundOff') : t('soundOn'));
    if (on) setTimeout(() => GIG.Sound.play('pop'), 120);
  });
  $('#restart').addEventListener('click', () => bypassGates() || window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' }));
  $('#toTop').addEventListener('click', () => bypassGates() || window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' }));

  let toastTimer;
  function toast(msg) { ui.toast.textContent = msg; ui.toast.classList.add('on'); clearTimeout(toastTimer); toastTimer = setTimeout(() => ui.toast.classList.remove('on'), 2800); }
  function zzz() {
    const z = document.createElement('span'); z.className = 'zzz'; z.textContent = 'z';
    const R = 44 * B.size;
    z.style.left = (setLeft + (B.x + R * 0.6) * S) + 'px'; z.style.top = (setTop + (B.y - R) * S) + 'px';
    z.style.fontSize = (18 + Math.random() * 10) + 'px';
    stage.appendChild(z); setTimeout(() => z.remove(), 2700);
  }
  let hinted = false;
  function hintDone() { hinted = true; }

  /* ---------------------------------------------------------- Hauptschleife */
  let T = 0, Tt = 0, lastT = 0, time = 0, prevFrame = performance.now();
  const firedLevel = new Set();
  let emitAcc = 0, lastCT = null;

  /* Kapitel-Stopp: Beim Vorwärtsscrollen hält die Seite an jedem neuen Kapitel kurz an,
     sobald Szene und Titel ganz zu sehen sind. Zurückscrollen und Sprünge sind frei. */
  const GATE_OFFSET = 1.0, GATE_HOLD = 900;
  let gateLockUntil = 0, gateT = 0, bypassUntil = 0, lastRaw = 0;
  const gates = () => SC.slice(1).map(s => s.start + GATE_OFFSET);
  function bypassGates(ms = 1800) { bypassUntil = performance.now() + ms; }
  function readScroll() {
    const raw = clamp(window.scrollY / unitPx, 0, TOTAL);
    const now = performance.now();
    if (now < gateLockUntil) {
      // während des Stopps bleibt die Seite stehen
      if (Math.abs(raw - gateT) > 0.002) window.scrollTo(0, gateT * unitPx);
      Tt = gateT; lastRaw = gateT; return;
    }
    if (now > bypassUntil && raw > lastRaw) {
      const g = gates().find(x => lastRaw < x - 0.001 && raw >= x);
      if (g !== undefined) {
        gateT = g; gateLockUntil = now + GATE_HOLD;
        window.scrollTo(0, g * unitPx);
        Tt = g; lastRaw = g;
        document.documentElement.classList.add('gate');
        setTimeout(() => document.documentElement.classList.remove('gate'), GATE_HOLD);
        return;
      }
    }
    lastRaw = raw;
    Tt = raw;
    if (Math.abs(Tt - T) > 0.01) wake();
  }
  window.addEventListener('scroll', readScroll, { passive: true });

  function frame(now) { update(now); requestAnimationFrame(frame); }
  function update(now) {
    const dt = Math.min(0.05, Math.max(0, (now - prevFrame) / 1000)); prevFrame = now; time += dt;
    T += (Tt - T) * (reduced ? 1 : 1 - Math.exp(-dt * 7));
    if (Math.abs(Tt - T) < 0.0005) T = Tt;
    const dT = T - lastT;
    if (!clockStopped) clockDeg += dt * 6 + dT * 140;

    // aktive Szene
    let cur = SC[SC.length - 1];
    for (const s of SC) if (T < s.end) { cur = s; break; }
    const lt = T - cur.start;

    let dark = 0;
    // Szenen-Ebenen (neue Szene schiebt sich von unten über die alte)
    SC.forEach((s, i) => {
      const local = T - s.start;
      let y = 0, vis = false;
      const isLast = i === SC.length - 1;
      if (i === 0 || local >= 0) vis = isLast || T < s.end + 1;
      // Übergang: Standard = von unten einschieben; 'fade' = langsames Überblenden (Tod, Himmel)
      const fade = s.def.enter === 'fade', td = fade ? 1.6 : 0.9;
      let op = 1;
      if (i > 0 && local >= 0 && local < td) { if (fade) op = EASE.inout(local / td); else y = (1 - EASE.inout(local / td)) * vh; }
      const next = SC[i + 1];
      if (next) {
        const nl = T - next.start, ntd = next.def.enter === 'fade' ? 1.6 : 0.9;
        if (nl >= ntd) vis = false; else if (nl > 0 && next.def.enter !== 'fade') y = -EASE.inout(nl / ntd) * vh * 0.25;
      }
      s.root.style.visibility = vis ? 'visible' : 'hidden';
      s.root.style.transform = `translate3d(0,${y.toFixed(1)}px,0)`;
      s.root.style.opacity = op < 1 ? op.toFixed(3) : '';
      // aus der Dunkelheit auftauchen (nach dem Tod)
      s.root.style.filter = s.def.fromDark && op < 1 ? `brightness(${(0.08 + 0.92 * op * op).toFixed(3)})` : "";
      s.root.style.zIndex = i;
      s._vis = vis;
      // Abdunkeln (z. B. am Lebensende), an den Scrollfortschritt gekoppelt
      if (s.def.dim && vis) {
        const [d0, d1] = s.def.dim, p = clamp((local / s.def.dur - d0) / (d1 - d0), 0, 1);
        s.dimEl.style.opacity = EASE.inout(p).toFixed(3);
        dark = Math.max(dark, EASE.inout(p));
      }
    });

    // Ballon-Ziel (Edge-Flugbahn + Lebenslauf)
    const bk = sampleBalloon(cur, lt);
    B.tx = bk.x; B.ty = bk.y; B.tsize = bk.size;
    B.hx = bk.hx; B.hy = bk.hy; B.hr = bk.hr;
    ['hand', 'h2', 'h2x', 'h2y', 'h2r', 'age', 'mustache', 'hat', 'teen', 'wrinkle', 'ghost'].forEach(p => B[p] = bk[p]);
    B.lie = Math.max(bk.lie, clamp(-bk.rot / 85, 0, 1));

    // Kamera: im Hochformat folgt sie dem Ballon
    const cam = cur.def.camera ? sample(cur.def.camera, lt, ['x']).x : 640;
    const half = vw / (2 * S);
    let targetCam = portrait ? cam * 0.3 + B.tx * 0.7 : cam;
    if (W * S > vw) targetCam = clamp(targetCam, half, W - half); else targetCam = W / 2;
    camX += (targetCam - camX) * (1 - Math.exp(-dt * 5));
    setLeft = vw / 2 - camX * S;
    const setT = `translate3d(${setLeft.toFixed(1)}px,${setTop.toFixed(1)}px,0) scale(${S.toFixed(4)})`;
    SC.forEach(s => { if (s._vis) s.set.style.transform = setT; });
    actorsSvg.style.transform = setT;
    actorsSvg.style.setProperty("--dark", dark.toFixed(3));

    // Objekte
    SC.forEach(s => {
      if (!s._vis) return;
      const local = T - s.start;
      const prog = clamp(local / s.def.dur, 0, 1);
      const msPerUnit = (s.def.edge.b - s.def.edge.a) / s.def.dur;
      // Tag-Nacht-Wechsel (Familie): viele Tage vergehen, an den Scrollfortschritt gekoppelt
      if (s.def.cycles) {
        const c = s.def.cycles, q = (prog - c.from) / (c.to - c.from);
        let n = 0;
        if (q > 0 && q < 1) { const v = 0.5 - 0.5 * Math.cos(q * c.n * Math.PI * 2); n = clamp((v - 0.15) / 0.7, 0, 1); n = n * n * (3 - 2 * n); }
        if (s._night !== n) { s._night = n; s.root.style.setProperty("--night", n.toFixed(3)); }
      }
      for (const rec of s.items) {
        const it = rec.it;
        // Edge-Spur: exakt nachspielen
        if (rec.anim) {
          const ct = prog * 1000;
          if (rec._ct !== ct) { rec.anim.currentTime = ct; rec._ct = ct; }
        }
        if (rec.symSync && !rec.tapPlaying) {
          const st = s.def.cycles && rec.symName === "nachthimmel" ? (s._night || 0) * 999 : clamp((local - (rec.appear || 0)) * msPerUnit, 0, (SYNC_END[rec.symName] || rec.symSync) - 1);
          if (rec._st !== st) { rec.symAnim.currentTime = st; rec._st = st; }
        }
        if (rec.anim || rec.symAnim) {
          if (it.idle && IDLE[it.idle] && !reduced) {
            const v = IDLE[it.idle](time, T);
            rec.idleEl.style.transform = `translate(${(v.x || 0).toFixed(1)}px,${(v.y || 0).toFixed(1)}px) rotate(${(v.r || 0).toFixed(2)}deg) scale(${(v.s || 1).toFixed(3)})`;
          }
          continue;
        }
        if (!rec.top && !it.idle) continue; // statische Kinder brauchen kein Update
        let x = 0, y = 0, sx = rec.sx, sy = rec.sy, r = rec.r, o = 1;
        if (it.enter && rec.top) {
          const e = it.enter;
          const p = clamp((local - e.at) / (e.dur || 0.7), 0, 1);
          const ep = (EASE[e.ease] || EASE.back)(p);
          if (e.from.x !== undefined) x = (e.from.x - it.x) * (1 - ep);
          if (e.from.y !== undefined) y = (e.from.y - it.y) * (1 - ep);
          if (e.from.s !== undefined) { const es = (EASE[e.ease] || EASE.back)(p); sx *= es; sy *= es; }
          o = Math.min(1, p * 3);
        }
        if (it.exit) {
          const q = EASE.inout(clamp((local - it.exit.at) / (it.exit.dur || 0.5), 0, 1));
          if (it.exit.to) { if (it.exit.to.x !== undefined) x += (it.exit.to.x - it.x) * q; if (it.exit.to.y !== undefined) y += (it.exit.to.y - it.y) * q; }
          else { sx *= 1 - q; sy *= 1 - q; }
          if (it.exit.fade) o *= 1 - q;
        }
        if (it.show) o *= clamp(Math.min((local - it.show.from) / (it.show.fade || 0.4), (it.show.to - local) / (it.show.fade || 0.4)), 0, 1);
        o *= rec.o;
        if (it.depth && it.depth < 1) x += (camX - 640) * (1 - it.depth) * 0.5;
        rec.el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) rotate(${r}deg) scale(${sx.toFixed(3)},${sy.toFixed(3)})`;
        if (rec.top) rec.el.style.opacity = o.toFixed(2);
        if (it.idle && IDLE[it.idle] && !reduced) {
          const v = IDLE[it.idle](time, T);
          rec.idleEl.style.transform = `translate(${(v.x || 0).toFixed(1)}px,${(v.y || 0).toFixed(1)}px) rotate(${(v.r || 0).toFixed(2)}deg) scale(${(v.s || 1).toFixed(3)})`;
          if (v.o !== undefined) rec.idleEl.style.opacity = v.o.toFixed(2);
        }
      }
    });
    for (const k in boost) { boost[k] = Math.max(0, boost[k] - dt * 0.45); }

    // Schnur wird durchgeschnitten (Abnabelung)
    if (lastHand === 'parent' && B.hand === 'none' && dT > 0) { A.cutFx(); GIG.Sound.play('snip'); }
    lastHand = B.hand;
    B.floorY = cur.def.bg.horizon ? cur.def.bg.horizon + (H - cur.def.bg.horizon) * 0.45 : -999;
    // Lernphase → Farbe der Anzeige
    const phase = cur.chapter.phase;
    if (phase !== lastPhase) { lastPhase = phase; ui.learn.dataset.phase = phase; $('#lcPhase').textContent = t('phase_' + phase); }
    // Gag
    const gag = cur.def.gag;
    B.gag = gag ? clamp(Math.min((lt - gag.from) / 0.3, (gag.to - lt) / 0.3), 0, 1) : 0;
    A.setGag(gag && gag.img === 'spaghetti' ? 'top' : 'knot');

    // Level-Up beim Vorwärtsscrollen
    (cur.def.levelUp || []).forEach(lu => {
      const key = cur.def.id + lu, at = cur.start + lu;
      if (lastT < at && T >= at && dT > 0 && !firedLevel.has(key)) { firedLevel.add(key); A.levelUp(); GIG.Sound.play('levelUp'); levelUpUI(); }
      if (T < at - 0.5) firedLevel.delete(key);
    });
    // Szenen-Effekte (Kamerablitz, letzter Atemzug …): einmal beim Vorwärtsscrollen auslösen
    (cur.def.fx || []).forEach(x => {
      const key = cur.def.id + ':fx:' + x.at, at = cur.start + x.at;
      if (lastT < at && T >= at && dT > 0 && !firedLevel.has(key)) { firedLevel.add(key); if (FX[x.run]) FX[x.run](cur, x); }
      if (T < at - 0.3) firedLevel.delete(key);
    });

    // Gedanken: vorwärts fliegen sie in den Ballon, rückwärts entweichen sie
    if (!reduced && B.size > 0.05 && cur.def.leak) {
      // Verlernen: beim Weiterscrollen entweichen Gedanken aus dem Ballon
      if (dT > 0.0005) {
        emitAcc += dT * cur.def.leak;
        while (emitAcc >= 1) { emitAcc -= 1; A.emit(B.x + (Math.random() - .5) * 40, B.y + (Math.random() - .5) * 40, -1); }
      }
    } else if (!reduced && B.size > 0.05) {
      if (dT > 0.0005) {
        const active = (cur.def.emitters || []).filter(e => lt >= e.from && lt <= e.to);
        emitAcc += dT * 9 * active.length;
        while (emitAcc >= 1 && active.length) {
          emitAcc -= 1;
          const e = active[(Math.random() * active.length) | 0];
          A.emit(e.x + (Math.random() - .5) * 60, e.y + (Math.random() - .5) * 50, 1);
          if (Math.random() < 0.25) GIG.Sound.play('thought');
        }
      } else if (dT < -0.002) {
        emitAcc += -dT * 6;
        while (emitAcc >= 1) { emitAcc -= 1; A.emit(B.x + (Math.random() - .5) * 30, B.y + (Math.random() - .5) * 40, -1); }
      }
    }

    A.step(dt, reduced);
    A.render();

    // UI
    setChapter(cur);
    const learned = clamp(B.tsize / 2.2, 0, 1);
    shownPct += (learned * 100 - shownPct) * Math.min(1, dt * 4);
    ui.lcFill.style.width = shownPct.toFixed(2) + '%';
    const pctTxt = String(Math.round(shownPct));
    if (ui.meterVal.textContent !== pctTxt) { ui.meterVal.textContent = pctTxt; ui.learn.setAttribute('aria-valuenow', pctTxt); }
    updateBeat(cur, lt);

    // Mittagsschlaf-Easter-Egg: 14 s ohne jede Eingabe
    const idleFor = performance.now() - lastInput;
    if (!sleeping && idleFor > 14000 && T > 1 && T < total && B.size > 0.3 && !reduced && !document.hidden) {
      sleeping = true; zzzTimer = 0; toast(t('zzz')); egg('nap');
    }
    if (sleeping) {
      B.sleep = Math.min(1, (B.sleep || 0) + dt * 0.5);
      zzzTimer -= dt;
      if (zzzTimer <= 0) { zzzTimer = 1.3; zzz(); GIG.Sound.play('snore'); }
    }

    const introO = clamp(1 - T / 0.7, 0, 1);
    ui.intro.style.opacity = introO.toFixed(3);
    ui.intro.style.transform = `translateY(${(-(1 - introO) * 40).toFixed(1)}px)`;
    ui.intro.style.visibility = introO > 0 ? 'visible' : 'hidden';
    const uiOn = T > 0.5;
    ui.chip.classList.toggle('on', uiOn);
    ui.kn.classList.toggle('on', uiOn);
    ui.learn.classList.toggle('on', uiOn);

    // großer Kapiteltitel im Raum
    const ctIn = cur.index === 0 ? 0.8 : 0.15;
    const ctO = clamp(Math.min((lt - ctIn) / 0.3, (ctIn + 1.25 - lt) / 0.4), 0, 1);
    if (lastCT !== cur) {
      lastCT = cur;
      ui.ct.querySelector('.ct-num').textContent = (lang === 'de' ? 'Kapitel ' : 'Chapter ') + String(cur.index + 1).padStart(2, '0');
      ui.ct.querySelector('.ct-title').textContent = tr(cur.chapter.title);
      ui.ct.querySelector('.ct-age').textContent = tr(cur.chapter.age);
    }
    ui.ct.style.opacity = ctO.toFixed(3);
    ui.ct.style.transform = `translateY(${((1 - ctO) * 14).toFixed(1)}px)`;

    // Ende
    const endOn = T > total + 0.6;
    ui.end.classList.toggle('on', endOn);
    ui.end.setAttribute('aria-hidden', !endOn);

    // Hinweis zum Antippen (einmalig)
    if (!hinted && lt > 2.2 && cur.index === 0 && !hintShown) { hintShown = true; toast(t('tapHint')); }

    lastT = T;
  }
  let hintShown = false;

  /* ---------------------------------------------------------- Badeschaum */
  setInterval(() => {
    const s = SC.find(x => x.def.id === 'bad');
    if (!s || !s._vis || reduced || document.hidden) return;
    spawnBubbles(findItem('bad', 'badewanne2'), 2);
  }, 900);

  /* ---------------------------------------------------------- Start */
  layout();
  applyLang();
  readScroll(); T = Tt;
  requestAnimationFrame(frame);
  GIG.debug = { SC, A, B, get T() { return T; }, goto(tt) { bypassGates(400); window.scrollTo(0, tt * unitPx); Tt = tt; T = tt; lastRaw = tt; },
    tick(n = 60) { for (let i = 0; i < n; i++) update(prevFrame + 1000 / 60); } };
})();
