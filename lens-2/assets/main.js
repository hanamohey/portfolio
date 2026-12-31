{
  const $ = id => document.getElementById(id);
  const { root, still, mouse, clamp } = HM;
  const feat = ['red-sea', 'sigma-crm', 'vefund', 'verifybuy', 'intella', 'masafa'].map(id => HM.cases.find(c => c.id === id));

  let n = 0;
  $('titles').innerHTML = feat.map(c => { n = 0; return `<h2><span class="sr">${c.name}</span><span aria-hidden="true">${c.name.split(' ').map(w => `<span class="w">${[...w].map(l => `<i style="--i:${n++}">${l}</i>`).join('')}</span>`).join(' ')}</span></h2>`; }).join('');
  $('picks').innerHTML = feat.map(c => `<button type="button" style="--t:${c.color}" aria-label="Show ${c.name}"></button>`).join('');
  $('grid').innerHTML = HM.cases.map(c => `<a class="card" ${c.attrs} style="--k:${c.color}"><span class="pic"><img src="${COVERS[c.id]}" alt=""></span><b>${c.name}</b><span>${c.what}. ${c.line}</span></a>`).join('');
  $('coins').innerHTML = HM.more.map(b => `<a ${b.attrs}><span class="c"><img src="${COVERS[b.id]}" alt=""></span><b>${b.name}</b><span>${b.what}, ${b.year}</span></a>`).join('');

  const hero = $('hero'), canvas = $('view'), titles = [...$('titles').children], picks = [...$('picks').children];
  let at = -1, prev = 0, t = 1, dir = 1, began = 0;
  const show = (to, d = 1) => {
    to = (to + feat.length) % feat.length;
    if (to === at) return;
    titles.forEach((h, i) => { h.classList.toggle('was', i === at); h.classList.toggle('on', i === to); });
    picks.forEach((p, i) => p.setAttribute('aria-current', i === to));
    const c = feat[to];
    $('line').textContent = c.line;
    $('open').href = `work/${c.id}/index.html`; $('open').dataset.go = c.id;
    prev = at < 0 ? to : at; at = to; dir = d; t = still || prev === to ? 1 : 0; began = performance.now();
  };
  $('next').onclick = () => show(at + 1);
  $('prev').onclick = () => show(at - 1, -1);
  picks.forEach((p, i) => p.onclick = () => show(i, i < at ? -1 : 1));
  addEventListener('keydown', e => { if (scrollY > innerHeight * .6 || HM.busy()) return; if (e.key === 'ArrowRight') show(at + 1); if (e.key === 'ArrowLeft') show(at - 1, -1); });

  /* the lens: dim, tinted picture outside; the real picture, bent at the rim, inside */
  const kit = HM.gl(canvas, 'attribute vec2 a; varying vec2 v; void main(){ v = a; gl_Position = vec4(a * 2. - 1., 0., 1.); }', `
    varying vec2 v; uniform sampler2D A, B; uniform vec2 res, at, shift; uniform float ra, rb, t, r, dir, time; uniform vec3 ca, cb;
    float hash(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
    float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.), f.x), f.y); }
    vec2 cover(vec2 p, float ratio){ float s = res.x / res.y; vec2 k = s > ratio ? vec2(1., ratio / s) : vec2(s / ratio, 1.); return (p - .5) * k * .92 + .5; }
    vec3 pick(vec2 p, float m, float w){
      vec2 push = vec2(dir * w * .55, (w * .18)) ;
      vec3 x = texture2D(A, cover(p + push * t, ra)).rgb, y = texture2D(B, cover(p - push * (1. - t), rb)).rgb;
      return mix(x, y, m);
    }
    /* what the lens shows: the whole screen drawn smaller, on the project's own colour */
    vec3 board(sampler2D T, vec2 p, float ratio, vec3 c){
      vec2 q = (p - .5) * vec2(res.x / res.y / ratio, 1.) * 1.28 + .5, e = smoothstep(vec2(0.), vec2(.004), q) * smoothstep(vec2(0.), vec2(.004), 1. - q);
      return mix(c, texture2D(T, clamp(q, 0., 1.)).rgb, e.x * e.y);
    }
    vec3 lens(vec2 p, float m, float w){
      vec2 push = vec2(dir * w * .55, w * .18);
      return mix(board(A, p + push * t, ra, ca), board(B, p - push * (1. - t), rb, cb), m);
    }
    void main(){
      vec2 px = v * res, c = at, d = px - c; float q = length(d) / r;
      float w = noise(v * vec2(3.2, 2.2) + time * .05) * .7 + noise(v * 9. - time * .04) * .3;
      float sweep = dir > 0. ? 1. - v.x : v.x;
      float m = smoothstep(0., .22, t * 1.5 - sweep * .85 - w * .42);
      vec3 tint = mix(ca, cb, m);
      vec3 far = pick(v + shift, m, w); float lum = dot(far, vec3(.3, .59, .11));
      vec3 col = mix(tint * .16, mix(tint, vec3(.8), .22) * .44, lum) * (1. - .5 * length(v - .5));
      float bend = pow(clamp(q, 0., 1.), 6.) * .34;
      vec2 u = (c + (c - .5 * res) * .18 + d * (1.45 + bend)) / res, k = d / res * bend * .07;
      vec3 near = vec3(lens(u + k, m, w).r, lens(u, m, w).g, lens(u - k, m, w).b);
      float glow = smoothstep(.93, 1., q) * .18;
      float aa = 1.5 / r;
      col = mix(col, near + glow, 1. - smoothstep(1. - aa, 1. + aa, q));
      col += (1. - smoothstep(0., aa * 1.4, abs(q - 1.))) * .5 + (1. - smoothstep(0., aa, abs(q - 1.13))) * .16;
      gl_FragColor = vec4(col, 1.);
    }`, { alpha: false });
  const tint = feat.map(c => HM.rgb(c.color).map(x => x / 255));
  let tex = [], ratio = [], d = 1, W = 1, H = 1, seenHero = true, touched = 0, opened = 0, last = 0;
  let lx = innerWidth / 2, ly = innerHeight / 2, gx = lx, gy = ly, grow = 0;
  const size = () => { W = hero.clientWidth; H = hero.clientHeight; if (kit) d = kit.fit(W, H, 1.75); };
  const aim = e => { const b = hero.getBoundingClientRect(); gx = e.clientX - b.left; gy = e.clientY - b.top; touched = performance.now(); };
  if (mouse) hero.addEventListener('pointermove', aim);
  let sx = null, sy = 0;
  hero.addEventListener('touchstart', e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  hero.addEventListener('touchmove', e => aim(e.touches[0]), { passive: true });
  hero.addEventListener('touchend', e => { const x = e.changedTouches[0].clientX - sx, y = e.changedTouches[0].clientY - sy; if (Math.abs(x) > 50 && Math.abs(x) > Math.abs(y) * 1.4) show(at + (x < 0 ? 1 : -1), x < 0 ? 1 : -1); });
  const draw = now => {
    if (seenHero && !HM.busy()) {
      const { g, u } = kit;
      if (t < 1) { const p = clamp((now - began) / 1500, 0, 1); t = p < .5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2; }
      if (!still && now - touched > 2600) { gx = W * (.5 + .2 * Math.cos(now / 2600)); gy = H * (.5 + .1 * Math.sin(now / 1900)); }
      const f = Math.min((now - last) / 16.7, 6), ease = still ? 1 : 1 - .915 ** f; last = now;
      lx += (gx - lx) * ease; ly += (gy - ly) * ease;
      grow = still ? 1 : 1 - (1 - clamp((now - opened) / 1700, 0, 1)) ** 4;
      const R = Math.min(W * .4, H * .33) * grow * (1 - .22 * Math.sin(Math.PI * t));
      u('res', W * d, H * d); u('at', lx * d, (H - ly) * d); u('r', Math.max(R * d, 1)); u('t', t); u('dir', dir); u('time', still ? 0 : now / 1000);
      u('shift', (lx / W - .5) * .025, -(ly / H - .5) * .025);
      u('ra', ratio[prev]); u('rb', ratio[at]); u('ca', ...tint[prev]); u('cb', ...tint[at]);
      g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, tex[prev]);
      g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D, tex[at]);
      g.drawArrays(g.TRIANGLES, 0, 6);
    }
    requestAnimationFrame(draw);
  };
  new IntersectionObserver(e => { seenHero = e[0].isIntersecting; }).observe(hero);

  /* about text, split into the lines it really wraps to */
  const say = $('say'), words = say.textContent.split(' ');
  const lines = () => {
    say.innerHTML = words.map(w => `<span>${w}</span>`).join(' ');
    const rows = []; let y = null;
    for (const s of say.children) { if (s.offsetTop !== y) { y = s.offsetTop; rows.push([]); } rows.at(-1).push(s.textContent); }
    say.innerHTML = rows.map((r, i) => `<span class="l" style="--i:${i}"><span>${r.join(' ')}</span></span>`).join(' ');
  };
  const cards = [...$('grid').children], about = $('about');
  const see = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); see.unobserve(e.target); } }), { rootMargin: '0px 0px -14% 0px' });
  [about, ...cards].forEach(x => see.observe(x));

  let queued = false;
  const move = () => {
    queued = false;
    document.querySelector('.top').classList.toggle('on', scrollY > innerHeight - 90);
    if (still) return;
    const h = innerHeight, a = about.getBoundingClientRect();
    about.style.setProperty('--p', clamp((h - a.top) / (h + a.height), 0, 1).toFixed(3));
    for (const c of cards) { const b = c.getBoundingClientRect(); if (b.bottom > -100 && b.top < h + 100) c.style.setProperty('--y', clamp((b.top + b.height / 2 - h / 2) / h, -1, 1).toFixed(3)); }
  };
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(move); } }, { passive: true });
  let lastW = innerWidth;
  addEventListener('resize', () => { size(); if (innerWidth !== lastW) { lastW = innerWidth; lines(); } move(); });

  /* loading ring counts pictures as they are decoded, then opens into the lens */
  (async () => {
    size(); HM.start('work');
    const from = performance.now(), quick = still || HM.deep(); let done = 0;
    const pics = Promise.all(feat.map(async c => { const i = await HM.picture(SHOTS[c.id]); done++; return i; }));
    const tick = now => { const p = Math.min(done / feat.length, quick ? 1 : (now - from) / 1500); $('count').textContent = Math.round(p * 100); $('run').style.strokeDasharray = `${p * 100} 100`; if (p < 1) requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
    const imgs = await pics;
    await document.fonts.ready;
    lines();
    if (!quick) await new Promise(r => setTimeout(r, Math.max(0, 1650 - (performance.now() - from))));
    if (kit) { kit.mesh(1, 1); kit.slot('A', 0); kit.slot('B', 1); tex = imgs.map(kit.texture); ratio = imgs.map(i => i.width / i.height); }
    show(0); root.classList.add('ready'); move(); opened = performance.now();
    if (!kit) { hero.style.background = `linear-gradient(#000b, #000b), url(${SHOTS['red-sea']}) center / cover`; }
    if (kit) requestAnimationFrame(draw);
  })();
}
