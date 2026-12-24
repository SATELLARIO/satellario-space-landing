/* SATELLARIO parallax stage. All state is a pure function of scroll progress p in [0,1]. */
(() => {
  'use strict';
  const qs = new URLSearchParams(location.search);
  const SHOT = qs.has('screenshot');
  const RM = qs.get('reducedMotion') === '1' || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const COARSE = matchMedia('(pointer: coarse)').matches;
  const FINE = matchMedia('(pointer: fine)').matches && !RM;

  // exit transitions between scene i and i+1
  const T = [
    { a: 0.12, b: 0.17, type: 'tilt', dir: -1 },   // lake to harbour
    { a: 0.30, b: 0.35, type: 'tilt', dir: -1 },   // harbour to the bridge
    { a: 0.48, b: 0.53, type: 'tilt', dir: -1 },   // content moves up: camera tilts down
    { a: 0.66, b: 0.71, type: 'tilt', dir: 1 },    // camera tilts up to the sky
    { a: 0.84, b: 0.89, type: 'tilt', dir: -1 },
  ];
  const K = { scene: 0, mid: 7, near: 16 };        // outward drift per scene, in vh/vw
  const PTR = { scene: -0.5, mid: 0.9, near: 1.8 }; // pointer parallax, vw (overscan is 5vw)

  // phones: cut-outs drift less while a scene rests, so their plates stay on screen and clear of the copy
  const small = matchMedia('(max-width: 760px), (max-height: 500px)');
  const stage = document.getElementById('stage');
  const track = document.getElementById('track');
  const chrome = document.getElementById('chrome');
  const loader = document.getElementById('stage-loader');
  const scenes = [...stage.querySelectorAll('.scene')].map((el, i) => ({
    el, i,
    start: i === 0 ? 0 : T[i - 1].a,
    end: i < T.length ? T[i].b : 1,
    restA: i === 0 ? 0 : T[i - 1].b,
    restB: i < T.length ? T[i].a : 1.01,
    planes: [...el.querySelectorAll('.plane')].map(pl => ({
      el: pl, kind: pl.dataset.layer, shell: pl.dataset.shell === '1',
      anchor: (pl.dataset.anchor || '0,0').split(',').map(Number),
    })),
    copy: [...el.querySelectorAll('.copy')],
    title: el.querySelector('.cover-title'),
    marks: [...el.querySelectorAll('.mark')],
  }));
  const wipes = Object.fromEntries([...stage.querySelectorAll('.z-wipe')].map(w => [w.id, w]));

  // missing layers fall back to CSS (lets the page run before generation)
  stage.querySelectorAll('.plane img').forEach(img => {
    const mark = () => { if (!img.naturalWidth) img.parentElement.classList.add('missing'); };
    if (img.complete) mark(); else { img.addEventListener('error', mark); img.addEventListener('load', mark); }
  });

  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = t => t * t * (3 - 2 * t);
  // one vh as CSS sees it. On phones it does not change while the URL bar collapses, innerHeight does
  const unit = () => track.offsetHeight / 900 || innerHeight / 100;
  let vh = unit(), lastW = innerWidth;
  let px = 0, py = 0;
  let intro = (RM || SHOT) ? 1 : 0;

  function render(p) {
    const vw = innerWidth / 100;
    let ink = 'light';
    scenes.forEach((s, i) => {
      // zero pre-activation before the incoming window; cull once fully covered
      const on = (i === 0 ? true : p > T[i - 1].a) && (i < T.length ? p < T[i].b : true);
      s.el.classList.toggle('on', on);
      if (!on) { s.el.style.transform = ''; s.el.style.clipPath = ''; s.planes.forEach(pl => pl.el.style.willChange = ''); s.copy.forEach(c => { c.style.visibility = ''; c.style.opacity = ''; }); return; }
      if (p >= s.restA && p < s.restB) ink = s.el.dataset.ink;
      const u = clamp((p - s.start) / (s.end - s.start));
      const exitT = i < T.length ? clamp((p - T[i].a) / (T[i].b - T[i].a)) : 0;

      s.planes.forEach(pl => {
        const k = RM ? 0 : (K[pl.kind] || 0);
        const ptr = FINE ? (PTR[pl.kind] || 0) : 0;
        let tx = ptr * px * vw, ty = ptr * py * vh * 0.6, sc = 1;
        if (pl.kind === 'scene') { ty += RM ? 0 : (0.5 - u) * 2.4 * vh; sc = 1 + (RM ? 0 : u * 0.035); }
        else if (pl.shell) { sc = 1 + (RM ? 0 : u * 0.05 + ease(exitT) * 0.5); }
        else {
          const [ax, ay] = pl.anchor; // outward only, never inward past the cut edge
          const drift = u * k * (small.matches ? 0.45 : 1), sink = small.matches && i === 0 ? drift / 3 : drift;
          const out = RM ? 0 : ease(exitT) * (pl.kind === 'near' ? 40 : 22);
          tx += ax * (drift + out) * vw; ty += ay * (sink + out) * vh;
        }
        pl.el.style.willChange = 'transform';
        pl.el.style.transform = `translate(-50%,-50%) translate3d(${tx.toFixed(1)}px,${ty.toFixed(1)}px,0) scale(${sc.toFixed(4)})`;
        if (pl.shell && !RM && !COARSE) { // a full-screen animated blur drops frames on phones
          const blur = ease(exitT) * 10;
          pl.el.style.filter = blur > 0.3 ? `blur(${blur.toFixed(1)}px)` : 'none';
        }
      });

      // copy: fade in on rest, out before exit
      const fadeIn = i === 0 ? 1 : clamp((p - s.restA) / 0.02);
      const fadeOut = i < T.length ? clamp((s.restB - p) / 0.025) : 1;
      const o = Math.min(fadeIn, fadeOut);
      s.copy.forEach(c => { c.style.opacity = o; c.style.visibility = o < 0.02 ? 'hidden' : 'visible'; c.style.translate = `0 ${((1 - o) * 2.5).toFixed(2)}vh`; });
      // witness marks lock on once the scene settles; on the cover, once after load
      const mk = Math.min(i === 0 ? intro : clamp((p - s.restA - 0.004) / 0.018), fadeOut);
      s.marks.forEach(m => m.style.setProperty('--k', ease(mk).toFixed(3)));
      if (s.title) {
        const t = clamp(p / 0.1);
        s.title.style.opacity = 1 - t;
        s.title.style.translate = `0 ${(-t * 9).toFixed(2)}vh`;
      }

      // scene-level camera moves: incoming side of the previous transition, outgoing side of the next
      let sy = 0, clip = '';
      if (i > 0 && p < T[i - 1].b) {
        const tr = T[i - 1], t = clamp((p - tr.a) / (tr.b - tr.a));
        if (tr.type === 'band') clip = `inset(${clamp(50 + 80 - 160 * t, 0, 100).toFixed(2)}vh 0 0 0)`; // below band centre
        else sy = -tr.dir * (1 - t) * 100;
      }
      if (i < T.length && p > T[i].a && T[i].type === 'tilt') {
        sy = T[i].dir * clamp((p - T[i].a) / (T[i].b - T[i].a)) * 100;
      }
      let op = 1;
      if (RM && sy) { // reduced motion: hold the frame still and crossfade
        if (i > 0 && p < T[i - 1].b) op = clamp((p - T[i - 1].a) / (T[i - 1].b - T[i - 1].a));
        sy = 0;
      }
      s.el.style.opacity = op < 1 ? op.toFixed(3) : '';
      s.el.style.clipPath = clip;
      s.el.style.transform = sy ? `translate3d(0,${sy.toFixed(2)}%,0)` : '';
    });

    // wipe bands ride above both scenes
    T.forEach(tr => {
      if (tr.type !== 'band') return;
      const w = wipes[tr.wipe];
      if (!w) return;
      const t = clamp((p - tr.a) / (tr.b - tr.a));
      const live = p > tr.a && p < tr.b;
      w.style.visibility = live ? 'visible' : 'hidden';
      w.style.willChange = live ? 'transform' : '';
      if (live) w.style.transform = `translate(-50%,-50%) translate3d(0,${(80 - 160 * t).toFixed(2)}vh,0)`;
    });

    const showChrome = p > 0.015;
    chrome.classList.toggle('show', showChrome);
    document.body.classList.toggle('ink-dark', ink === 'dark');
  }

  // scroll -> p
  const maxScroll = () => Math.max(1, vh * 800);
  const qp = qs.has('p') ? clamp(parseFloat(qs.get('p')) || 0) : null;
  let target = 0, cur = 0, raf = 0;
  const readP = () => (SHOT && qp !== null) ? qp : clamp(scrollY / maxScroll());
  function frame() {
    raf = 0;
    cur = (SHOT || RM) ? target : cur + (target - cur) * 0.14;
    if (Math.abs(target - cur) < 0.00005) cur = target;
    render(cur);
    if (cur !== target) raf = requestAnimationFrame(frame);
  }
  const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };
  addEventListener('scroll', () => { target = readP(); kick(); }, { passive: true });
  addEventListener('resize', () => {
    const u = unit();
    if (innerWidth === lastW && u === vh) { target = readP(); kick(); return; } // only the URL bar moved
    const turned = u !== vh;
    vh = u; lastW = innerWidth;
    if (turned && !SHOT) scrollTo(0, target * maxScroll()); // rotation: stay on the same scene
    else target = readP();
    cur = target; render(cur);
  });
  if (FINE) addEventListener('pointermove', e => {
    px = (e.clientX / innerWidth - 0.5) * 2; py = (e.clientY / innerHeight - 0.5) * 2; if (!raf) raf = requestAnimationFrame(() => { raf = 0; render(cur); });
  }, { passive: true });

  // buttons
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-dialog]');
    if (b) { document.getElementById(b.dataset.dialog).showModal(); return; }
    if (e.target.closest('[data-action="top"]')) { e.preventDefault(); scrollTo({ top: 0, behavior: RM ? 'auto' : 'smooth' }); }
  });
  document.querySelector('.skip').addEventListener('click', e => { e.preventDefault(); scrollTo({ top: maxScroll() }); history.replaceState(null, '', '#contact'); target = cur = 1; render(1); document.querySelector('#s6 .btn').focus({ preventScroll: true }); });
  if (location.hash === '#contact') requestAnimationFrame(() => scrollTo({ top: maxScroll() }));

  // boot: gate on beat-0 layers
  const beat0 = [...scenes[0].el.querySelectorAll('img')];
  const imgReady = img => new Promise(res => {
    if (img.complete) return res();
    img.addEventListener('load', res, { once: true }); img.addEventListener('error', res, { once: true });
    setTimeout(res, 6000);
  });
  if (qp !== null) { if (!SHOT) scrollTo(0, qp * maxScroll()); target = cur = qp; }
  else { target = cur = readP(); }
  render(cur);
  if (SHOT) loader.style.display = 'none';

  Promise.all(beat0.map(imgReady)).then(() => {
    loader.classList.add('gone');
    if (intro < 1) {
      const t0 = performance.now() + 450;
      const step = now => { intro = clamp((now - t0) / 700); render(cur); if (intro < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    }
    // warm-decode the rest after beat 0
    stage.querySelectorAll('img').forEach(img => { if (!beat0.includes(img) && img.decode) img.decode().catch(() => {}); });
    if (!SHOT) return;
    const visImgs = [...stage.querySelectorAll('.scene.on img, .z-wipe img')].filter(i => getComputedStyle(i.closest('.plane')).visibility !== 'hidden');
    Promise.all([...visImgs.map(imgReady), document.fonts.ready]).then(() => {
      render(cur);
      requestAnimationFrame(() => requestAnimationFrame(() => {
        window.__QA_TEXT_BOXES__ = [...document.querySelectorAll('.scene.on h1, .scene.on h2, .scene.on p, .scene.on code, .scene.on .btn, .chrome.show .btn, .chrome.show .wordmark')]
          .filter(el => { const cs = getComputedStyle(el); return cs.visibility !== 'hidden' && parseFloat(getComputedStyle(el.closest('.copy, .cover-title, .cover-line, .chrome') || el).opacity) > 0.5; })
          .map(el => {
            const r = el.getBoundingClientRect(), cs = getComputedStyle(el);
            const rgb = cs.color.match(/\d+/g).slice(0, 3).map(Number);
            return { label: el.dataset.qa || el.textContent.trim().slice(0, 40), color: '#' + rgb.map(v => v.toString(16).padStart(2, '0')).join(''),
              fontSize: parseFloat(cs.fontSize), fontWeight: parseInt(cs.fontWeight, 10),
              x0: Math.round(r.left), y0: Math.round(r.top), x1: Math.round(r.right), y1: Math.round(r.bottom) };
          })
          .filter(b => b.x1 > 0 && b.y1 > 0 && b.x0 < innerWidth && b.y0 < innerHeight);
        document.body.id = 'screenshot-ready';
      }));
    });
  });
})();
