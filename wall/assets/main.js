{
  const $ = id => document.getElementById(id);
  const { root, still, mouse, clamp, all } = HM;
  const hot = $('hot');
  const D = 2.2, K = .27, GAP = .055;            // camera distance, curve of the wall, space between tiles
  const id = (i, j) => (((i + j * 7) % 32) + 32) % 32;

  const kit = HM.gl($('view'), `attribute vec2 a; varying vec2 v; varying float far; uniform vec2 at, size, speed; uniform float ratio, in_, lift, zoom, seed;
    void main(){
      v = a; vec2 p = at + (a - .5) * size * (1. + lift * .07);
      float e = in_ * in_ * (3. - 2. * in_);
      p = mix(p * (2.4 + seed * 2.) + vec2(sin(seed * 40.), cos(seed * 55.)) * .8, p, e);
      p -= speed * .22 * dot(p, p) * .35;
      float r2 = min(dot(p, p), 5.6), z = ${K} * r2 + lift * .05 + zoom - (1. - e) * (3. + seed * 6.);
      far = r2; gl_Position = vec4(p.x / ratio * ${D}, p.y * ${D}, 0., max(${D} - z, .05));
    }`, `varying vec2 v; varying float far; uniform sampler2D T; uniform vec2 speed; uniform float lift, in_, dim;
    void main(){
      vec2 s = speed * .035, u = (v - .5) * (1. - .05 * lift) + .5;
      vec3 c = vec3(texture2D(T, u + s).r, texture2D(T, u).g, texture2D(T, u - s).b);
      float g = dot(c, vec3(.3, .59, .11));
      c = mix(mix(vec3(g), c, .75) * dim, c, lift);
      c = mix(c, vec3(.031, .051, .141), smoothstep(.9, 4.4, far) * .6 * (1. - lift));
      gl_FragColor = vec4(c, 1.) * smoothstep(0., .4, in_);
    }`, { alpha: true, antialias: true, premultipliedAlpha: true });

  let W = innerWidth, H = innerHeight, ratio = W / H, tw = .72, th = tw * 704 / 900, count = 0, tex = [];
  let x = 0, y = 0, vx = 0, vy = 0, glide = null, last = 0, used = 0, down = null, travelled = 0, opened = 0, zoom = 0, dive = 0;
  let px = null, py = null, active = '', lifts = new Map(), started = false;
  const size = () => { W = innerWidth; H = innerHeight; ratio = W / H; tw = clamp(ratio * .46, .56, .74); th = tw * 704 / 900; if (kit) kit.fit(W, H); };
  const step = () => [tw + GAP, th + GAP];
  const spot = (i, j) => { const [a, b] = step(); return [i * a, j * b + (i & 1 ? b / 2 : 0)]; };

  /* which tile is under a point of the screen: the curve undone, then the grid */
  const under = (cx, cy) => {
    const a = (cx / W * 2 - 1) * ratio, b = 1 - cy / H * 2, s = Math.hypot(a, b) || 1e-6;
    const r = (-D + Math.sqrt(D * D + 4 * K * s * s * D)) / (2 * K * s), k = r / s, [sx, sy] = step();
    const wx = a * k + x, wy = b * k + y, i = Math.round(wx / sx), j = Math.round((wy - (i & 1 ? sy / 2 : 0)) / sy);
    return [i, j];
  };
  const pick = ([i, j]) => {
    const key = i + ',' + j;
    if (key === active) return;
    const p = all[id(i, j)], same = active && all[id(...active.split(',').map(Number))] === p;
    active = key;
    if (same) return;
    $('who').innerHTML = [...p.name].map((l, n) => `<i style="--n:${n}">${l}</i>`).join('').replace(/((?:<i[^>]*>[^ <]<\/i>)+)/g, '<span style="display:inline-block;font:inherit;max-width:none">$1</span>');
    $('line').textContent = p.year ? `${p.what}, ${p.year}. Opens on Behance.` : `${p.what}. ${p.line}`;
    const src = $('rows').querySelector(`[data-n="${all.indexOf(p)}"]`);
    for (const k of ['href', 'target', 'rel', 'data-go']) src.hasAttribute(k) ? hot.setAttribute(k, src.getAttribute(k)) : hot.removeAttribute(k);
  };

  const wake = () => { used = performance.now(); if (!started) { started = true; $('hint').style.visibility = 'hidden'; } };
  hot.addEventListener('pointerdown', e => {
    if (e.button) return;
    down = { x: e.clientX, y: e.clientY }; travelled = 0; vx = vy = 0; glide = null;
    px = e.clientX; py = e.clientY; pick(under(px, py)); hot.setPointerCapture(e.pointerId);
  });
  hot.addEventListener('pointermove', e => {
    if (e.pointerType === 'mouse' || down) { px = e.clientX; py = e.clientY; }
    if (!down) return;
    const dx = e.clientX - down.x, dy = e.clientY - down.y;
    down = { x: e.clientX, y: e.clientY }; travelled += Math.abs(dx) + Math.abs(dy);
    vx = -dx / H * 2; vy = dy / H * 2; x += vx; y += vy;
    if (travelled > 8) { hot.classList.add('drag'); wake(); }
  });
  const up = e => { if (!down) return; down = null; hot.classList.remove('drag'); if (e.pointerType !== 'mouse') px = py = null; };
  hot.addEventListener('pointerup', up); hot.addEventListener('pointercancel', up);
  hot.addEventListener('pointerleave', () => { if (!down) px = py = null; });
  hot.addEventListener('dragstart', e => e.preventDefault());
  hot.addEventListener('click', e => { if (travelled > 8 || !hot.hasAttribute('href')) { e.preventDefault(); e.stopPropagation(); } else if (hot.dataset.go) dive = .9; });
  $('stage').addEventListener('wheel', e => { e.preventDefault(); if (e.ctrlKey) return; const u = e.deltaMode ? 24 : 1; glide = null; vx += clamp(e.deltaX * u, -140, 140) / H * .16; vy -= clamp(e.deltaY * u, -140, 140) / H * .16; wake(); }, { passive: false });
  addEventListener('keydown', e => {
    const k = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
    if (!k || HM.busy() || document.querySelector('dialog[open]')) return;
    e.preventDefault(); wake(); px = null;
    const [i, j] = under(W / 2, H / 2); glide = spot(i + k[0], j + k[1]);
  });

  /* panels; pointing at a name in the list flies the wall to that project */
  const toned = p => `--k:${p.color};--on:${HM.light(p.color) ? '#000' : '#fff'}`;
  $('rows').innerHTML = all.map((p, n) => `<li data-kind="${p.kind.join(' ')}"><a ${p.attrs} data-n="${n}" style="${toned(p)}"><img src="${COVERS[p.id]}" alt=""><b>${p.name}</b><span>${p.what}${p.year ? `, ${p.year}, on Behance` : ''}</span></a></li>`).join('');
  const items = [...$('rows').children], kinds = { all: 'All', app: 'Web apps', mobile: 'Mobile apps', site: 'Websites and stores' };
  const has = (li, k) => k === 'all' || li.dataset.kind.split(' ').includes(k);
  $('filters').innerHTML = Object.entries(kinds).map(([k, t]) => `<button type="button" data-k="${k}" aria-pressed="${k === 'all'}">${t} (${items.filter(li => has(li, k)).length})</button>`).join('');
  $('filters').onclick = e => { const b = e.target.closest('button'); if (!b) return; for (const o of $('filters').children) o.setAttribute('aria-pressed', o === b); items.forEach(li => { li.hidden = !has(li, b.dataset.k); }); };
  const fly = e => {
    const a = e.target.closest('a'); if (!a) return;
    const n = +a.dataset.n, aside = W > 900 ? Math.min(660, W) / H : 0, [ci, cj] = under((W - aside * H) / 2, H / 2);
    let best = null, far = 1e9;
    for (let i = ci - 8; i <= ci + 8; i++) for (let j = cj - 5; j <= cj + 5; j++) if (id(i, j) === n) { const d = Math.hypot(i - ci, j - cj); if (d < far) { far = d; best = [i, j]; } }
    const s = spot(...best); glide = [s[0] + aside * .82, s[1]]; aim = best;
  };
  let aim = null;
  $('rows').addEventListener('pointerover', fly); $('rows').addEventListener('focusin', fly);
  const close = d => { aim = null; root.classList.remove('aside'); if (!d.open) return; if (still) return d.close(); d.classList.add('bye'); setTimeout(() => { d.classList.remove('bye'); d.close(); }, 400); };
  document.querySelectorAll('[data-open]').forEach(b => b.onclick = () => { root.classList.add('aside'); $(b.dataset.open).showModal(); });
  document.querySelectorAll('dialog').forEach(d => {
    d.querySelector('.shut').onclick = () => close(d);
    d.addEventListener('cancel', e => { e.preventDefault(); close(d); });
    d.addEventListener('click', e => { if (e.target === d && e.clientX < d.getBoundingClientRect().left) close(d); });
  });
  addEventListener('reading', () => { dive = zoom = 0; document.querySelectorAll('dialog[open]').forEach(d => d.close()); aim = null; root.classList.remove('aside'); });

  const frame = now => {
    requestAnimationFrame(frame);
    const f = Math.min((now - last) / 16.7, 6); last = now;
    if (HM.busy() && !dive) return;
    if (glide) {
      const k = still ? 1 : 1 - .9 ** f, dx = (glide[0] - x) * k, dy = (glide[1] - y) * k;
      x += dx; y += dy; vx = dx * .5; vy = dy * .5;
      if (Math.hypot(glide[0] - x, glide[1] - y) < .001) { glide = null; vx = vy = 0; }
    } else if (!down) {
      const slow = .93 ** f;
      x += vx * f; y += vy * f; vx *= slow; vy *= slow;
      if (!still && now - used > 2500 && !aim) { x += .0011 * f; y += .0005 * f; }
    } else { vx *= .8; vy *= .8; }
    zoom += (dive - zoom) * (1 - .92 ** f);
    const c = under(W / 2, H / 2), on = aim || (px !== null ? under(px, py) : c);
    if (!dive) pick(on);
    hot.classList.toggle('over', px !== null && !down);
    const { g, u } = kit, [sx, sy] = step(), nx = Math.ceil(ratio * .95 / sx) + 2, ny = Math.ceil(1 / sy) + 2, age = still ? 99 : (now - opened) / 1000;
    g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT);
    u('ratio', ratio); u('size', tw, th); u('speed', still ? 0 : clamp(vx * 8, -.8, .8), still ? 0 : clamp(vy * 8, -.8, .8)); u('dim', .5); u('zoom', zoom);
    const cells = [];
    for (let i = c[0] - nx; i <= c[0] + nx; i++) for (let j = c[1] - ny; j <= c[1] + ny; j++) {
      const key = i + ',' + j, l = lifts.get(key) || 0, to = key === active ? 1 : 0, n = l + (to - l) * (still ? 1 : 1 - .86 ** f);
      if (n > .004) lifts.set(key, n); else lifts.delete(key);
      cells.push([i, j, n]);
    }
    cells.sort((a, b) => a[2] - b[2]);
    for (const [i, j, l] of cells) {
      const [cx, cy] = spot(i, j), far = Math.hypot(i - c[0], j - c[1]);
      u('at', cx - x, cy - y); u('lift', l); u('in_', clamp((age - far * .11) / 1.5, 0, 1)); u('seed', (Math.abs(Math.sin(i * 12.9 + j * 78.2)) * 43.7) % 1);
      g.bindTexture(g.TEXTURE_2D, tex[id(i, j)]); g.drawArrays(g.TRIANGLES, 0, count);
    }
    if (lifts.size > 60) lifts.clear();
  };
  addEventListener('resize', size);

  /* opening: the name fills the screen, then the wall flies in as the name takes its place */
  (async () => {
    HM.start('wall'); size();
    const quick = still || HM.deep(), n = $('name');
    if (!quick) root.classList.add('before');
    await Promise.all([document.fonts.ready, document.fonts.load('600 22px "Funnel Display"')]);
    let intro = null;
    if (!quick) {
      const r = n.getBoundingClientRect(), k = innerWidth * .88 / r.width, to = `translate(${(innerWidth - r.width * k) / 2 - r.left}px, ${innerHeight / 2 - r.top - r.height / 2}px) scale(${k})`;
      n.animate([{ clipPath: 'inset(-20% 100% -30% 0)', transform: to }, { clipPath: 'inset(-20% -5% -30% 0)', transform: to }], { duration: 1000, easing: 'cubic-bezier(.76,0,.18,1)', fill: 'both' });
      intro = to;
    }
    const wait = new Promise(r => setTimeout(r, quick ? 0 : 1250));
    if (!kit) { root.classList.remove('before'); n.getAnimations().forEach(a => a.cancel()); $('list').show(); return; }
    count = kit.mesh(10, 8); kit.slot('T', 0);
    const small = document.createElement('canvas'), c2 = small.getContext('2d');
    small.width = 720; small.height = 563;
    const fill = p => { c2.fillStyle = p.color; c2.fillRect(0, 0, 720, 563); };
    all.forEach(p => { fill(p); tex.push(kit.texture(small)); });
    /* nearest pictures first; the rest arrive while the wall is already moving */
    const [ci, cj] = under(W / 2, H / 2), order = [];
    for (let i = -9; i <= 9; i++) for (let j = -3; j <= 3; j++) order.push([Math.hypot(i, j), id(ci + i, cj + j)]);
    const queue = [...new Set(order.sort((a, b) => a[0] - b[0]).map(o => o[1]))];
    const load = async n => { const i = await HM.picture(COVERS[all[n].id]); if (!i) return; c2.drawImage(i, 0, 0, 720, 563); const old = tex[n]; tex[n] = kit.texture(small); kit.g.deleteTexture(old); };
    const near = (async () => { for (const n of queue.splice(0, 12)) await load(n); })();
    near.then(async () => { for (const n of queue) await load(n); });
    await Promise.all([wait, Promise.race([near, new Promise(r => setTimeout(r, 2500))])]);
    if (intro) { n.getAnimations().forEach(a => a.cancel()); n.animate([{ transform: intro }, { transform: 'none' }], { duration: 1300, easing: 'cubic-bezier(.76,0,.18,1)' }); }
    setTimeout(() => root.classList.remove('before'), quick ? 0 : 1100);
    opened = last = performance.now(); used = opened + 1500;
    requestAnimationFrame(frame);
  })();
}
