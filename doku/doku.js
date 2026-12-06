/* Gelernt ist gelernt? – Making-of: Galerien, Lightbox, Sprache */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const root = document.documentElement;
  const lang = () => root.dataset.lang || 'de';

  /* Storyboard: Runde 1 (10.01.2016) = 1–19, Runde 2 (23.01.2016) = 21–36 */
  const pad = n => String(n).padStart(2, '0');
  const sb = (from, to, host) => {
    for (let n = from; n <= to; n++) {
      const b = document.createElement('button');
      b.className = 'thumb'; b.dataset.n = pad(n);
      b.dataset.src = `img/storyboard/sb_${pad(n)}.jpg`;
      b.dataset.capDe = `Storyboard ${pad(n)}`; b.dataset.capEn = `Storyboard ${pad(n)}`;
      b.dataset.group = 'storyboard';
      b.innerHTML = `<img src="img/storyboard/sb_${pad(n)}.jpg" alt="Storyboard-Skizze ${n}" loading="lazy" decoding="async">`;
      host.appendChild(b);
    }
  };
  sb(1, 19, $('#sb1'));
  sb(21, 36, $('#sb2'));

  /* Werkstattfotos */
  const FOTOS = [
    ['img_0765', 'Arbeitstag im Uni-Raum', 'A working day in the uni studio'],
    ['img_1899', 'Skizze: Geburt', 'Sketch: birth'],
    ['img_1124', 'Szenen ausarbeiten', 'Working out the scenes'],
    ['img_2004', 'Das Team', 'The team'],
    ['img_1901', 'Skizze: Geburt, zweite Fassung', 'Sketch: birth, second version'],
    ['img_1888', 'Am Rechner und auf Papier', 'On screen and on paper'],
    ['img_2756', 'Skizze „Hauslife“: time goes by – Haus, Garten, Zaun, Hund, Krawatte', 'Sketch “house life”: time goes by – house, garden, fence, dog, tie'],
    ['img_1140', 'Teamarbeit', 'Teamwork'],
    ['img_2751', 'Skizze „Pubertät / Love“: zusammenkommen, elektrisieren, trennen', 'Sketch “puberty / love”: come together, spark, split'],
    ['img_6496', 'Zwischenstand', 'Progress check'],
    ['img_6992', 'Szenenliste auf dem Whiteboard', 'Scene list on the whiteboard']
  ];
  const fotos = $('#fotos');
  FOTOS.forEach(([f, de, en]) => {
    const b = document.createElement('button');
    b.className = 'thumb'; b.dataset.src = `img/fotos/${f}.jpg`; b.dataset.capDe = de; b.dataset.capEn = en; b.dataset.group = 'fotos';
    b.innerHTML = `<img src="img/fotos/${f}.jpg" alt="" loading="lazy" decoding="async"><span lang="de">${de}</span><span lang="en">${en}</span>`;
    fotos.appendChild(b);
  });

  /* Lightbox mit Blättern (Tasten, Wischen) innerhalb einer Gruppe */
  const lb = $('#lightbox'), lbImg = $('img', lb), lbCap = $('figcaption', lb);
  let list = [], idx = 0;
  const cap = b => (lang() === 'en' ? b.dataset.capEn : b.dataset.capDe) || '';
  const show = i => {
    idx = (i + list.length) % list.length;
    const b = list[idx];
    lbImg.src = b.dataset.src; lbImg.alt = cap(b);
    lbCap.textContent = cap(b) + (list.length > 1 ? `  ·  ${idx + 1} / ${list.length}` : '');
    lbImg.animate([{ opacity: 0, transform: 'scale(.985)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'ease-out' });
    $('.prev', lb).hidden = $('.next', lb).hidden = list.length < 2;
  };
  document.addEventListener('click', e => {
    const b = e.target.closest('.thumb');
    if (!b) return;
    list = b.dataset.group ? [...document.querySelectorAll(`.thumb[data-group="${b.dataset.group}"]`)] : [b];
    lb.showModal(); show(list.indexOf(b));
  });
  $('.lb-close', lb).onclick = () => lb.close();
  $('.prev', lb).onclick = () => show(idx - 1);
  $('.next', lb).onclick = () => show(idx + 1);
  lb.addEventListener('click', e => { if (e.target === lb) lb.close(); });
  lb.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') show(idx - 1); if (e.key === 'ArrowRight') show(idx + 1); });
  let sx = null;
  lb.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', e => {
    if (sx == null) return;
    const dx = e.changedTouches[0].clientX - sx; sx = null;
    if (Math.abs(dx) > 50) show(idx + (dx < 0 ? 1 : -1));
  });

  /* Sprache (teilt sich die Einstellung mit der Geschichte) */
  $('#langBtn').onclick = () => {
    const l = lang() === 'de' ? 'en' : 'de';
    root.dataset.lang = l; root.lang = l;
    try { localStorage.setItem('gig-lang', l); } catch (e) { }
  };
  if (!localStorage.getItem('gig-lang') && !/^de\b/i.test(navigator.language || 'de')) { root.dataset.lang = 'en'; root.lang = 'en'; }

  /* Einblenden + aktiver Abschnitt im Inhaltsverzeichnis */
  const els = document.querySelectorAll('.sec, .sec-lead, .cols, .timeline > li, .sb-grid, .masonry, .stats, .compare, .credit-grid, .video-card');
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    els.forEach(el => el.classList.add('reveal'));
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
    els.forEach(el => io.observe(el));
  }
  const links = [...document.querySelectorAll('.toc a')];
  const secs = links.map(a => $(a.getAttribute('href')));
  const spy = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) links.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id));
  }), { rootMargin: '-40% 0px -55% 0px' });
  secs.forEach(s => s && spy.observe(s));
})();
