/* Szenen: Bewegungen, Positionen und Ballonflug stammen 1:1 aus der Edge-Animate-Zeitleiste (js/edge-data.js).
 * Hier kommen nur dazu: Hintergrundfarben, Interaktionen (patch nach Edge-ID), Lebenslauf des Ballons (attrs),
 * eigene Ergänzungen (extra), Gedanken-Quellen (emitters, Anteil der Szenendauer 0–1).
 * attrs.t ist ebenfalls ein Anteil der Szenendauer (0–1). */
window.GIG = window.GIG || {};

(function () {
  const glow = { shape: 'glow', id: 'glow', x: -60, y: -40, w: 320, h: 260, color: 'rgba(255,236,170,.55)' };
  const E = (x, y, f0, f1) => ({ x, y, f: [f0, f1] });
  const BG = (img, x = 0, y = 0, w = 1280, h = 720) => ({ img, x, y, w, h });

  /* Ausmalen im Kindergarten: Ein Buntstift malt das Bild Zeile für Zeile aus (statt der stufigen Edge-Maske). */
  const PAINT = [0.765, 0.935];                       // Anteil der Szene (Edge: 46,0–48,2 s)
  const ROWS = [572, 597, 622, 647, 670];             // Zeilen in Bühnenkoordinaten
  const pencilTrack = (() => {
    // Spitze des gedrehten Stifts liegt ca. (-33|+40) neben der Box-Mitte
    const box = (px, py) => ({ x: px + 33 - 115.5, y: py - 40 - 31 });
    const fr = (o, px, py, op, r = -50) => Object.assign({ o, r, sx: 0.45, sy: 0.45, op }, box(px, py));
    const [a, b] = PAINT, step = (b - a) / ROWS.length, out = [fr(0, 1130, 520, 0), fr(a - 0.03, 1130, 520, 0), fr(a - 0.005, 1085, 560, 1)];
    ROWS.forEach((y, i) => {
      const x0 = i % 2 ? 958 : 1082, x1 = i % 2 ? 1082 : 958;
      out.push(fr(a + step * i, x0, y, 1, -50 + (i % 2 ? 4 : -4)));
      out.push(fr(a + step * (i + 0.85), x1, y + 6, 1, -50 + (i % 2 ? -4 : 4)));
    });
    out.push(fr(b + 0.02, 1120, 600, 0, -40), fr(1, 1120, 600, 0, -40));
    return out.map(f => Object.assign(f, { x: Math.round(f.x), y: Math.round(f.y), o: +f.o.toFixed(4) }));
  })();
  // Farbe erscheint von oben nach unten mit dem Stift (Bildgröße 322×266, Edge-Skalierung 0,41)
  const paintReveal = tr => {
    const last = tr[tr.length - 1] || { x: 854, y: 473, r: 0, sx: 0.4098, sy: 0.4098 };
    const out = [];
    for (let i = 0; i <= 40; i++) {
      const o = i / 40;
      const p = Math.max(0, Math.min(1, (o - PAINT[0]) / (PAINT[1] - PAINT[0])));
      out.push({ o, x: last.x, y: last.y, r: last.r, sx: last.sx, sy: last.sy, op: o >= PAINT[0] - 0.005 ? 1 : 0, cp: [0, 322, Math.round(40 + 226 * p), 0] });
    }
    return out;
  };

  GIG.scenes = [
    { id: 'geburt', bg: { wall: '#faf3ee', floor: '#f3e9e2', horizon: 600 },
      patch: { clock: { tap: 'clockSpin' }, button_red: { tap: 'buttonRed' }, button_blue: { tap: 'buttonBlue' }, button_yellow: { tap: 'buttonYellow' },
        med_stetoskop: { tap: 'swingHard' }, blabla: { tap: 'blabla' }, bubble: { tap: 'blabla' }, _1_med_paper: { tap: 'wiggle' }, _1_med_box: { tap: 'wiggle' } },
      emitters: [E(535, 275, .3, .8), E(362, 218, .4, .85), E(1050, 310, .5, .85)] },

    { id: 'kinderzimmer', bg: { wall: '#c0d4e3', floor: '#b29f91', horizon: 554 },
      patch: { kommode: { tap: 'drawer' }, bild: { tap: 'tilt' }, brett: { tap: 'tilt' }, lampe: { tap: 'lamp', children: [glow] }, kinderbett: { tap: 'wiggle' }, mobilee: { tap: 'mobileSpin', cls: 'hangs' } },
      emitters: [E(1000, 160, .3, .7), E(200, 200, .1, .4), E(362, 200, .6, .9)] },

    { id: 'bad', bg: { wall: '#d9ecf3', floor: '#c4d5d7', horizon: 578 },
      gag: { f: [.3, .85] },
      patch: { dusche: { tap: 'shower' }, wandkalender: { tap: 'tilt' }, pantoffeln: { tap: 'hop' }, toilettenpapier: { tap: 'paper' }, toilette: { tap: 'flush' },
        ente: { tap: 'duck' }, badewanne2: { addChildren: [{ shape: 'bubbles', id: 'schaum', x: 120, y: 20, w: 480, h: 80 }] } },
      emitters: [E(360, 400, .2, .5), E(1080, 300, .5, .8), E(1000, 200, .7, .9)] },

    { id: 'spielplatz', bg: { wall: '#cfe2e9', floor: '#afd396', horizon: 606 },
      patch: { wolke12: { tap: 'cloud' }, wolke22: { tap: 'cloud' }, wolke32: { tap: 'cloud' }, wolke42: { tap: 'cloud' }, _4tunnel: { tap: 'wiggle' },
        wipppferd: { tap: 'rock' }, schaukel2: { tap: 'swing' }, ballon_kind_1: { tap: 'friend' }, ballon_kind_2: { tap: 'friend' }, ballon_kind_3: { tap: 'friend' } },
      emitters: [E(160, 520, .2, .5), E(980, 420, .4, .8), E(500, 380, .5, .9)] },

    { id: 'kindergarten', bg: { wall: '#f3ecd0', floor: '#8ca295', horizon: 596 },
      patch: { _5pinnwand: { tap: 'tilt' }, _5haendewand: { tap: 'hands' }, _5kommodelinks: { tap: 'drawer' }, _5kommode_rechts: { tap: 'drawer' },
        dreieck: { tap: 'hop' }, zylinder: { tap: 'hop' }, wrfel: { tap: 'hop' }, rechenschieber2: { tap: 'abacus' }, ausmalbild: { tap: 'paint' },
        ausmalung: { tap: 'paint', retrack: paintReveal }, stylus: { tap: 'hop' }, _5kleber: { tap: 'hop' } },
      extra: [{ id: 'malstift', img: 'stylus.svg', x: 0, y: 0, w: 231, h: 62, s: 0.45, r: -50, track: pencilTrack }],
      fx: [{ f: PAINT[1] + 0.005, run: 'paintDone' }],
      emitters: [E(200, 230, .15, .4), E(880, 600, .3, .6), E(1020, 600, .5, .8)] },

    { id: 'schule', bg: { wall: '#deecd1', floor: '#b29f91', horizon: 560 },
      patch: { _6tafel: { tap: 'chalk' }, _6tafel_kreide: { tap: 'chalk' }, _6map: { tap: 'globe' }, lehrer: { tap: 'teacher' }, _6rucksack: { tap: 'hop' }, _6board: { tap: 'tilt' },
        ballon_kind_1: { tap: 'kid' }, ballon_kind_2: { tap: 'kid' }, ballon_kind_3: { tap: 'kid' } },
      emitters: [E(1000, 260, .2, .5), E(400, 150, .4, .7), E(670, 120, .55, .85)] },

    { id: 'jugendzimmer', bg: { wall: '#c0d4e3', floor: '#b29f91', horizon: 554 },
      attrs: [{ t: 0, teen: 0 }, { t: .3, teen: 0 }, { t: .45, teen: 1 }],
      patch: { _7zeppelinposter1: { tap: 'guitar' }, _7zeppelinposter2: { tap: 'tilt' }, _7fernseherfront: { tap: 'tv' }, _7TV_Bild: { tap: 'tv' }, _7kacktus: { tap: 'cactus' }, _7playstation1: { tap: 'game' }, _7bett: { tap: 'couch' } },
      emitters: [E(250, 470, .15, .45), E(150, 200, .35, .6), E(900, 220, .5, .8)] },

    { id: 'wandertag', bg: { wall: '#cfe2e9', floor: '#afd396', horizon: 606 },
      patch: { sun: { tap: 'sun' }, _8car: { tap: 'honk' }, wolke12Copy: { tap: 'cloud' }, wolke22Copy: { tap: 'cloud' }, wolke32Copy: { tap: 'cloud' }, wolke42Copy: { tap: 'cloud' },
        _8baum: { tap: 'tree' }, _8baumCopy: { tap: 'tree' }, _8baumCopy4: { tap: 'tree' }, _8baumCopy5: { tap: 'tree' } },
      emitters: [E(250, 380, .15, .45), E(1080, 500, .35, .65), E(600, 560, .45, .75)] },

    { id: 'ersteliebe', bg: { wall: '#c0d4e3', floor: '#b29f91', horizon: 554 },
      attrs: [{ t: 0, teen: 1 }, { t: .62, teen: 1 }, { t: .72, teen: 0 }],
      patch: { _9poster_frau: { tap: 'tilt' }, _9couch: { tap: 'couch' }, _7fernseherfront: { tap: 'tv' }, _9pizzakarton: { tap: 'pizza' }, _9pizzakartonCopy: { tap: 'pizza' },
        _7zeppelinposter1: { tap: 'guitar' }, _7zeppelinposter2: { tap: 'tilt' }, _9playstation2: { tap: 'game' }, _7playstation1: { tap: 'game' },
        luftballon_weiblich: { tap: 'partner' }, nagelbrett: { tap: 'wiggle' }, _7kacktus: { tap: 'cactus' } },
      emitters: [E(300, 200, .1, .3), E(990, 230, .35, .55)] },

    { id: 'studibude', bg: { wall: '#9fbba5', floor: '#a3958c', horizon: 564 },
      patch: { fliege3: { tap: 'flies' }, fliege3Copy: { tap: 'flies' }, fliege3Copy2: { tap: 'flies' }, fliege3Copy3: { tap: 'flies' }, rechnung2: { tap: 'bill' },
        sack_blau: { tap: 'hop' }, sack_schwarz: { tap: 'hop' }, spuehle: { tap: 'dishes' }, kartons2: { tap: 'wiggle' }, macbook_vorn: { tap: 'typing' }, _7zeppelinposter1: { tap: 'guitar' } },
      emitters: [E(300, 450, .2, .5), E(900, 380, .4, .8)] },

    { id: 'buergeramt', bg: { wall: '#cfe3ea', floor: '#8f8f8f', horizon: 420 }, bgImg: BG('bg_BUERGERAMT.jpg'),
      patch: { buergeramt: { tap: 'ticket' }, buergeramt_schild: { tap: 'ticket' }, ballon_a: { tap: 'queue' }, ballon_b: { tap: 'queue' }, ballon_c: { tap: 'queue' }, ballon_d: { tap: 'queue' }, ballon_e: { tap: 'queue' },
        wolke12Copy2: { tap: 'cloud' }, wolke22Copy2: { tap: 'cloud' }, wolke32Copy2: { tap: 'cloud' }, wolke42Copy2: { tap: 'cloud' } },
      emitters: [E(315, 260, .25, .75)] },

    { id: 'lernen', bg: { wall: '#9fbba5', floor: '#a3958c', horizon: 564 },
      patch: { beer3: { tap: 'beer' }, laptop_back: { tap: 'typing' }, todo: { tap: 'todo' }, lampe2: { tap: 'desklamp' }, muelleimer: { tap: 'hop' }, kartons2: { tap: 'wiggle' }, _7zeppelinposter1: { tap: 'guitar' },
        fliege3: { tap: 'flies' }, fliege3Copy: { tap: 'flies' }, fliege3Copy2: { tap: 'flies' }, fliege3Copy3: { tap: 'flies' } },
      emitters: [E(240, 380, .2, .5), E(540, 260, .3, .6), E(1050, 300, .55, .85)] },

    { id: 'abschluss', bg: { wall: '#b7495c', floor: '#a03f50', horizon: 700 }, bgImg: BG('vorhang.svg', 0, -2, 1279, 722),
      // Edge-Blitz (skaliertes Rechteck) und Textfeld werden durch einen echten Blitz-Effekt ersetzt
      drop: ['Rectangle', 'Text'],
      patch: { kamera: { tap: 'camera' }, luftballon_weiblich: { tap: 'partner' } },
      extra: [{ id: 'lcd', x: 584, y: 626, w: 118, h: 24, text: 'NO SD-CARD', textCls: 'lcdtext' }],
      fx: [{ f: 0.244, run: 'photoFlash' }, { f: 0.48, run: 'photoFlash' }],
      emitters: [E(650, 600, .2, .7)] },

    { id: 'familie', bg: { wall: '#cee2e9', floor: '#92a87f', horizon: 608 }, bgImg: BG('bg_houselife.jpg'),
      // Viele Tage und Nächte: die Jahre vergehen
      cycles: { from: .1, to: .94, n: 7 },
      attrs: [{ t: 0, mustache: 0, age: 0, wrinkle: 0 }, { t: .43, mustache: 0 }, { t: .6, mustache: 1 }, { t: .72, wrinkle: 0 }, { t: 1, wrinkle: .3, age: .2 }],
      patch: { house: { tap: 'house' }, HUND: { tap: 'dog' }, baumchen: { tap: 'tree' }, luftballon_weiblich: { tap: 'partner' } },
      emitters: [E(260, 420, .1, .3), E(1040, 560, .25, .4)] },

    { id: 'stadt', bg: { wall: '#cfe2e9', floor: '#8b8b8b', horizon: 600 }, bgImg: BG('bg_city.svg', -36, -35, 1352, 791),
      attrs: [{ t: 0, size: 2.18, wrinkle: .3, age: .2 }, { t: 1, size: 2.05, wrinkle: .45, age: .28 }],
      patch: { _8car2: { tap: 'honk' }, _12car_taxi: { tap: 'honk' } } },

    { id: 'wohnzimmer', bg: { wall: '#e4e4e4', floor: '#b29f91', horizon: 562 }, bgImg: BG('bg_altenzimmer.jpg'), leak: 4,
      attrs: [{ t: 0, size: 2.0, wrinkle: .5, age: .32 }, { t: 1, size: 1.85, wrinkle: .56, age: .38 }],
      patch: { kamin2: { tap: 'fire' }, fotorahmen: { tap: 'photos' }, sofa: { tap: 'wiggle' }, schrank: { tap: 'drawer' }, kukuksuhr: { tap: 'cuckoo' }, Text2: { textCls: 'garble' } } },

    { id: 'strasse', bg: { wall: '#cfe2e9', floor: '#a7aba9', horizon: 480 }, bgImg: BG('bg_strasse.jpg'), leak: 5,
      attrs: [{ t: 0, size: 1.82, wrinkle: .58, age: .4 }, { t: 1, size: 1.66, wrinkle: .64, age: .47 }],
      patch: { AMPEL: { tap: 'trafficlight' }, schild: { tap: 'signpost' }, schild_: { tap: 'signpost' }, _12car_taxi2: { tap: 'honk' }, _8car3: { tap: 'honk' }, bg_sztrae_tankstelle: { tap: 'wiggle' },
        wolke1: { tap: 'cloud' }, wolke2: { tap: 'cloud' }, wolke3: { tap: 'cloud' }, wolke4: { tap: 'cloud' }, _8baum2: { tap: 'tree' }, _8baum2Copy: { tap: 'tree' } } },

    { id: 'treppe', bg: { wall: '#e4e4e4', floor: '#b29f91', horizon: 562 }, bgImg: BG('bg_altenzimmer.jpg'), leak: 5,
      attrs: [{ t: 0, size: 1.64, wrinkle: .66, age: .5 }, { t: 1, size: 1.5, wrinkle: .72, age: .56 }],
      patch: { lift: { tap: 'stairlift' }, kind_a: { tap: 'grandkid' }, kind_b: { tap: 'grandkid' }, kamin2: { tap: 'fire' }, fotorahmen: { tap: 'photos' }, kukuksuhr: { tap: 'cuckoo' }, rollator: { tap: 'rollator' } } },

    { id: 'badalt', bg: { wall: '#b5cec9', floor: '#cddfe1', horizon: 574 }, leak: 5,
      attrs: [{ t: 0, size: 1.48, wrinkle: .74, age: .58 }, { t: 1, size: 1.36, wrinkle: .8, age: .66 }],
      patch: { mirror_1: { tap: 'mirror' }, mirror_2: { tap: 'mirror' }, toilette_alt: { tap: 'flushOld' }, waschbecken: { tap: 'wiggle' }, teppich_bad: { tap: 'wiggle' }, ente: { tap: 'duck' }, spaghetti_teller: { tap: 'wiggle' } } },

    { id: 'heim', bg: { wall: '#cfe2e9', floor: '#a7aba9', horizon: 480 }, bgImg: BG('bg_strasse.jpg'), leak: 4,
      attrs: [{ t: 0, size: 1.34, wrinkle: .82, age: .68 }, { t: 1, size: 1.2, wrinkle: .88, age: .74 }],
      patch: { lkw: { tap: 'honk' }, bh_schild: { tap: 'bus' }, bank: { tap: 'wiggle' }, kisten: { tap: 'hop' }, pension: { tap: 'house' },
        wolke1Copy: { tap: 'cloud' }, wolke2Copy: { tap: 'cloud' }, wolke3Copy: { tap: 'cloud' }, wolke4Copy: { tap: 'cloud' } } },

    { id: 'pflege', bg: { wall: '#e0ddd4', floor: '#92a4bc', horizon: 578 }, leak: 3,
      // Lebensende: Raum dunkelt ab, die letzten Gedanken steigen auf, der Ballon verblasst
      attrs: [{ t: 0, size: 1.18, wrinkle: .9, age: .76, ghost: 1 }, { t: .76, ghost: 1 }, { t: 1, size: .86, wrinkle: 1, age: .95, ghost: 0 }],
      dim: [.66, 1], fx: [{ f: 0.8, run: 'lastBreath' }],
      patch: { tv: { tap: 'song' }, vase: { tap: 'flower' }, rollator: { tap: 'rollator' }, lampe_pension: { tap: 'desklamp' }, bild_pension: { tap: 'tilt' }, jesus_ding: { tap: 'tilt' }, pension_bett: { tap: 'wiggle' } } },

    { id: 'grab', bg: { wall: '#90ac7b', floor: '#90ac7b', horizon: 0 }, enter: 'fade', fromDark: true,
      attrs: [{ t: 0, size: 0, ghost: 0 }],
      patch: { blume: { tap: 'bloom' }, grabstein: { tap: 'wiggle' } } },

    { id: 'ende', bg: { wall: '#99c6d1', floor: '#91af7d', horizon: 620 }, enter: 'fade', bgImg: BG('bg_endscreen.svg', 0, -1, 1279, 721),
      attrs: [{ t: 0, size: 0, ghost: 0 }],
      drop: ['Text3', 'Text3Copy', 'Text3Copy2'],
      patch: { blume: { tap: 'bloom' }, end_weiblich: { tap: 'partner' }, d_maennlich: { tap: 'partner' } } }
  ];
})();
