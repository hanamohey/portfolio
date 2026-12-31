{
  const $ = id => document.getElementById(id);
  const { still, mouse, clamp, all } = HM;
  const narrow = matchMedia('(max-width: 900px)');

  /* big words whose letters widen near the pointer, always filling the line */
  const bands = [...document.querySelectorAll('.stretch > span')].map(el => {
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML = [...el.textContent].map(l => `<i>${l}</i>`).join('');
    return { el, letters: [...el.children], now: [], seen: true };
  });
  const see = new IntersectionObserver(es => es.forEach(e => { bands.find(b => b.el === e.target).seen = e.isIntersecting; }));
  bands.forEach(b => see.observe(b.el));
  let mx = innerWidth * .3, my = innerHeight / 2, moved = -1e9, opened = 0;
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { mx = e.clientX; my = e.clientY; moved = performance.now(); byMouse = true; } });
  const fitBands = () => {
    const tall = innerHeight;
    for (const b of bands) {
      const intro = !!b.el.closest('.intro');
      b.el.style.width = 'max-content'; b.el.style.fontSize = '100px';
      b.letters.forEach(l => l.style.setProperty('--v', 100));
      const w = b.el.getBoundingClientRect().width;
      b.el.style.width = '';
      b.el.style.fontSize = Math.min(b.el.parentElement.clientWidth / w * 96, tall * (intro ? .36 : .42)) + 'px';
      b.now = b.letters.map(() => still ? 100 : 50);
    }
  };
  const swell = (now, f) => {
    const idle = !mouse || now - moved > 3500;
    for (const b of bands) {
      if (!b.seen) continue;
      const r = b.el.getBoundingClientRect(), n = b.letters.length;
      const cx = idle ? r.left + r.width * (.5 + .5 * Math.sin(now / 1700 + r.top * .004)) : mx;
      const raw = b.letters.map((l, i) => { const x = r.left + r.width * (i + .5) / n; return Math.exp(-(((x - cx) / (r.width * .2)) ** 2)); });
      const mean = raw.reduce((a, c) => a + c, 0) / n, wake = clamp((now - opened) / 1500, 0, 1);
      b.letters.forEach((l, i) => {
        const goal = still ? 100 : clamp(50 + 50 * wake + (raw[i] - mean) * 105 * wake, 50, 150);
        b.now[i] += (goal - b.now[i]) * (still ? 1 : 1 - .91 ** f);
        l.style.setProperty('--v', b.now[i].toFixed(1));
      });
    }
  };

  /* the list */
  $('list').innerHTML = all.map(p => `<li><a ${p.attrs}>${p.name}</a></li>`).join('');
  const rows = [...$('list').children].map(li => ({ li, a: li.firstChild, k: 0, top: 150 }));
  const measure = () => {
    const room = $('list').clientWidth - parseFloat(getComputedStyle($('list')).paddingLeft) - (narrow.matches ? 24 : 0);
    const range = document.createRange();
    for (const r of rows) {
      r.a.style.fontSize = '';
      const at = v => { r.a.style.setProperty('--v', v); range.selectNodeContents(r.a); return range.getBoundingClientRect().width; };
      let thin = at(50);
      if (thin > room * .8) { r.a.style.fontSize = parseFloat(getComputedStyle(r.a).fontSize) * room * .8 / thin + 'px'; thin = at(50); }
      const wide = at(150);
      r.top = wide <= room ? 150 : 50 + 100 * (room - thin) / (wide - thin);
      r.a.style.setProperty('--v', 50); r.drawn = -1;
    }
  };

  /* picture that bends with speed and rolls over to the next project */
  const canvas = $('view');
  const kit = HM.gl(canvas, `attribute vec2 a; varying vec2 v; uniform vec2 half_, mid; uniform float bend, tilt;
    void main(){ v = a; vec2 p = a * 2. - 1.; float arc = cos(p.x * 1.5708); vec2 q = p * half_; q.y += arc * bend; q.x *= 1. + bend * .12 * p.y; q.y += p.x * tilt; gl_Position = vec4(q + mid, 0., 1.); }`,
    `varying vec2 v; uniform sampler2D A, B; uniform float t, dir;
    void main(){
      float col = floor(v.x * 9.) / 9., wave = (dir > 0. ? col : 1. - col) * .45;
      float p = clamp((t * 1.45 - wave), 0., 1.); p = p * p * (3. - 2. * p);
      float y = dir > 0. ? v.y : 1. - v.y, edge = p;
      float grow = 1. - .22 * sin(p * 3.1416);
      vec2 x = vec2((v.x - .5) * grow + .5, v.y - dir * p * .35), n = vec2((v.x - .5) * grow + .5, v.y + dir * (1. - p) * .35);
      gl_FragColor = vec4(y < edge ? texture2D(B, n).rgb : texture2D(A, x).rgb * (1. - p * .7), 1.);
    }`, { alpha: true, antialias: true });
  const cache = new Map();
  let count = 0, still_ = null;
  const tex = async i => {
    if (!cache.has(i)) {
      cache.set(i, HM.picture(COVERS[all[i].id]).then(kit.texture));
      if (cache.size > 9) { const [k, old] = cache.entries().next().value; cache.delete(k); old.then(o => { if (o !== A && o !== B) kit.g.deleteTexture(o); }); }
    }
    return cache.get(i);
  };
  let A = null, B = null, began = 0, dir = 1, at = -1, want = -1, W = 1, H = 1;
  const show = async i => {
    if (i === want) return;
    const d = i > want ? 1 : -1;
    want = i;
    const p = all[i];
    $('line').textContent = p.line; $('cta').textContent = p.open;
    const s = $('show'); s.href = p.id && rows[i].a.getAttribute('href');
    if (rows[i].a.dataset.go) { s.dataset.go = p.id; s.removeAttribute('target'); } else { delete s.dataset.go; s.target = '_blank'; s.rel = 'noopener'; }
    if (!kit) { still_ ??= $('show').appendChild(Object.assign(new Image(), { alt: '' })); still_.src = COVERS[p.id]; return; }
    const t = await tex(i);
    if (want !== i) return;
    A = B || t; B = t; dir = d; at = i; began = performance.now();
  };

  let byMouse = false, hover = -1, active = 0, y0 = scrollY, vel = 0;
  $('list').addEventListener('pointerover', e => { if (e.pointerType !== 'mouse') return; const li = e.target.closest('li'); if (li && byMouse) hover = rows.findIndex(r => r.li === li); });
  $('list').addEventListener('pointerleave', () => { hover = -1; });
  addEventListener('scroll', () => { if (performance.now() - moved > 120) { hover = -1; byMouse = false; } }, { passive: true });
  $('list').addEventListener('focusin', e => { if (e.target.matches(':focus-visible')) { const r = e.target.getBoundingClientRect(); hover = -1; byMouse = false; scrollTo({ top: scrollY + r.top - focusLine() + r.height / 2, behavior: still ? 'instant' : 'smooth' }); } });
  const focusLine = () => innerHeight * (narrow.matches ? .6 : .5);

  let bg = [29, 15, 34];
  const base = [29, 15, 34];
  let then = 0;
  const size = () => { if (!kit) return; W = canvas.clientWidth; H = canvas.clientHeight; kit.fit(W, H); };
  const frame = now => {
    requestAnimationFrame(frame);
    if (HM.busy()) return;
    const f = Math.min((now - then) / 16.7, 6); then = now;
    swell(now, f);
    vel += ((scrollY - y0) / Math.max(f, .2) - vel) * (1 - .84 ** f); y0 = scrollY;
    const box = $('work').getBoundingClientRect(), h = innerHeight, inside = box.top < h * .5 && box.bottom > h * .6;
    const first = rows[0].li.getBoundingClientRect();
    active = hover >= 0 ? hover : clamp(Math.floor((focusLine() - first.top) / first.height), 0, rows.length - 1);
    if (box.top < h && box.bottom > 0) {
      show(active);
      rows.forEach((r, i) => {
        const d = Math.abs(i - active), goal = [1, .34, .12][d] ?? 0;
        r.k += (goal - r.k) * (still ? 1 : 1 - .87 ** f);
        if (Math.abs(r.k - r.drawn) > .003) { r.drawn = r.k; r.a.style.setProperty('--v', (50 + (r.top - 50) * r.k).toFixed(1)); r.a.style.setProperty('--o', (.3 + .7 * r.k).toFixed(3)); }
      });
      if (kit && B) {
        const { g, u } = kit, room = narrow.matches ? .96 : .84;
        const pw = Math.min(W * room, H * .94 * 900 / 704), ph = pw * 704 / 900;
        const t = still ? 1 : clamp((now - began) / 950, 0, 1);
        g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT);
        u('half_', pw / W, ph / H); u('mid', still ? 0 : clamp((mx / innerWidth - .75) * .05, -.04, .04), 0);
        u('bend', still ? 0 : clamp(vel * -.004, -.14, .14)); u('tilt', still ? 0 : clamp(vel * .0012, -.05, .05));
        u('t', t); u('dir', dir);
        g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, A);
        g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D, B);
        g.drawArrays(g.TRIANGLES, 0, count);
      }
    }
    /* the page takes on a deep shade of the project in focus */
    const c = inside ? HM.rgb(all[active].color) : null, l = c && (c[0] * .3 + c[1] * .59 + c[2] * .11) / 255;
    const goal = c ? c.map(x => x * (.36 - .2 * l)) : base;
    if (goal.some((x, i) => Math.abs(x - bg[i]) > .4)) { bg = bg.map((x, i) => x + (goal[i] - x) * (still ? 1 : 1 - .94 ** f)); document.documentElement.style.setProperty('--bg', `rgb(${bg.map(x => x.toFixed(1)).join(' ')})`); }
  };
  let lastW = innerWidth;
  addEventListener('resize', () => { size(); if (innerWidth !== lastW) { lastW = innerWidth; fitBands(); measure(); } });

  (async () => {
    HM.start('work');
    await Promise.all([document.fonts.load('800 100px Anybody'), document.fonts.load('700 100px Anybody')]);
    await document.fonts.ready;
    if (kit) { count = kit.mesh(28, 20); kit.slot('A', 0); kit.slot('B', 1); }
    size(); fitBands(); measure(); show(0);
    if (location.hash === '#work' || location.hash === '#contact') document.querySelector(location.hash).scrollIntoView();
    opened = performance.now();
    requestAnimationFrame(frame);
  })();
}
