{
  const $ = id => document.getElementById(id);
  const { root, still, clamp } = HM;
  const flat = matchMedia('(max-width: 900px)');
  const track = $('track'), film = $('film');

  const lift = (s, cls = '') => [...s].map((l, i) => `<i style="--n:${i}">${l}</i>`).join('');
  $('big').innerHTML = [...'Hana Mohey'].map((l, i) => l === ' ' ? '<i class="sp" style="--n:4;--v:0"> </i>' : `<i aria-hidden="true" style="--n:${i};--v:${(-(9 - i) * .045).toFixed(3)}"><span>${l}</span></i>`).join('');
  $('say').innerHTML = $('say').textContent.split(' ').map(w => `<span>${w}</span>`).join(' ');
  $('panels').innerHTML = HM.cases.map(c => `<a class="panel" ${c.attrs} style="--k:${c.color};--on:${HM.light(c.color) ? '#000' : '#fff'}"><span class="pic"><img src="${COVERS[c.id]}" alt=""></span><span class="t"><b aria-label="${c.name}">${lift(c.name)}</b><span>${c.what}. ${c.line}</span></span></a>`).join('');
  $('tiles').innerHTML = HM.more.map(b => `<a ${b.attrs}><img src="${COVERS[b.id]}" alt=""><div><b>${b.name}</b>${b.what}, ${b.year}</div></a>`).join('');
  $('rail').innerHTML = HM.cases.map((c, i) => `<button type="button" style="--k:${c.color};--i:${i}" aria-label="Go to ${c.name}"><span aria-hidden="true">${c.name}</span></button>`).join('');
  const panels = [...$('panels').children], strips = [...$('rail').children], letters = [...$('big').children], words = [...$('say').children];

  /* each name is sized to fill its own panel */
  const fitNames = () => {
    const probe = document.createElement('canvas').getContext('2d');
    probe.font = '900 100px "Big Shoulders Display"';
    panels.forEach((p, i) => p.style.setProperty('--len', Math.max(1.9, probe.measureText(HM.cases[i].name).width / 100 + .05).toFixed(3)));
  };

  let spots = [], span = 0, x = 0, last = 0, lit = -2, hover = -1;
  const measure = () => {
    if (flat.matches) { document.body.style.height = ''; spots = []; }
    else { span = track.scrollWidth - innerWidth; document.body.style.height = span + innerHeight + 'px'; spots = panels.map(p => [p.offsetLeft, p.offsetWidth]); }
    dirty = true;
  };
  /* offsetLeft is measured from the track, which is as wide as the page is long */
  const goTo = (el, smooth) => {
    const y = flat.matches ? (el.classList.contains('panel') ? $('panels').getBoundingClientRect().top + scrollY + panels.indexOf(el) * innerHeight : el.getBoundingClientRect().top + scrollY)
      : clamp(el.classList.contains('panel') || el.closest('.tiles') ? el.offsetLeft - (innerWidth - el.offsetWidth) / 2 : el.offsetLeft, 0, span);
    scrollTo({ top: y, behavior: smooth && !still ? 'smooth' : 'instant' });
  };
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    e.preventDefault();
    goTo($(a.hash.slice(1)), true);
  });
  strips.forEach((s, i) => s.onclick = () => goTo(panels[i], true));
  track.addEventListener('focusin', e => { if (!flat.matches && e.target.matches(':focus-visible')) goTo(e.target.closest('.panel, .tiles a, section'), true); });
  $('panels').addEventListener('pointerover', e => { if (HM.mouse) { hover = panels.indexOf(e.target.closest('.panel')); dirty = true; } });
  $('panels').addEventListener('pointerleave', () => { hover = -1; dirty = true; });
  addEventListener('keydown', e => { if (flat.matches || HM.busy() || !/^Arrow(Left|Right)$/.test(e.key)) return; e.preventDefault(); const i = clamp((lit < 0 ? (x < (spots[0] || [0])[0] ? -1 : panels.length) : lit) + (e.key === 'ArrowRight' ? 1 : -1), 0, panels.length - 1); goTo(panels[i], true); });

  let dirty = true;
  const light = i => { if (i === lit) return; lit = i; panels.forEach((p, n) => p.classList.toggle('lit', n === i)); strips.forEach((s, n) => s.classList.toggle('on', n === i)); root.classList.toggle('dark-top', i >= 0 && HM.light(HM.cases[i].color)); };
  let then = 0;
  const frame = now => {
    const f = Math.min((now - then) / 16.7, 6); then = now;
    requestAnimationFrame(frame);
    if (HM.busy()) return;
    const w = innerWidth, h = innerHeight, goal = clamp(scrollY, 0, 1e9);
    if (!dirty && Math.abs(goal - x) < .1) return;
    dirty = false;
    if (flat.matches) {
      x = goal;
      const top = $('panels').getBoundingClientRect(), i = Math.floor((h * .45 - top.top) / h);
      light(i >= 0 && i < panels.length ? i : -1);
      const b = $('say').getBoundingClientRect(), p = (h * .8 - b.top) / b.height;
      words.forEach((s, n) => s.style.setProperty('--o', clamp(p * (words.length + 5) - n, 0, 1)));
      return;
    }
    x += (Math.min(goal, span) - x) * (still ? 1 : 1 - .89 ** f);
    if (Math.abs(goal - x) < .3) x = Math.min(goal, span);
    const v = (x - last) / Math.max(f, .2); last = x;
    track.style.transform = `translate3d(${-x}px, 0, 0) skewX(${still ? 0 : clamp(v * -.035, -3.2, 3.2).toFixed(3)}deg)`;
    if (Math.abs(v) > .05) dirty = true;
    if (x < w) letters.forEach(l => l.style.setProperty('--s', x.toFixed(1)));
    const a = $('about').offsetLeft - x, p = (w * .72 - a) / (w * .75);
    if (a < w && a > -w * 1.2) words.forEach((s, n) => s.style.setProperty('--o', still ? 1 : clamp(p * (words.length + 5) - n, 0, 1).toFixed(2)));
    let near = -1, best = 1e9;
    spots.forEach(([l, sw], i) => {
      const c = l + sw / 2 - x - w / 2;
      if (Math.abs(c) < w) { panels[i].style.setProperty('--x', still ? 0 : clamp(c / w, -1, 1).toFixed(3)); }
      if (Math.abs(c) < best) { best = Math.abs(c); near = i; }
    });
    light(hover >= 0 && Math.abs(v) < 6 ? hover : best < (spots[0] || [0, 0])[1] * .75 ? near : -1);
  };
  addEventListener('resize', measure);
  flat.addEventListener('change', () => { light(-1); track.style.transform = ''; measure(); });

  (async () => {
    const quick = still || HM.deep();
    if (!quick) { root.classList.add('loading'); void root.offsetWidth; root.classList.add('up'); }
    HM.start('work');
    await Promise.all([document.fonts.ready, document.fonts.load('900 100px "Big Shoulders Display"'), ...HM.cases.slice(0, 4).map(c => HM.picture(COVERS[c.id])), new Promise(r => setTimeout(r, quick ? 0 : 1650))]);
    fitNames(); measure();
    if (!quick) { root.classList.replace('loading', 'drop'); root.classList.add('go'); setTimeout(() => root.classList.remove('drop', 'up'), 1900); }
    const back = $(location.hash.slice(1));
    if (back) goTo(back);
    addEventListener('hashchange', () => { const el = $(location.hash.slice(1)); if (el) goTo(el); });
    requestAnimationFrame(frame);
  })();
}
