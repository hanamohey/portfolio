// Shared by all four versions: project helpers, WebGL set-up, and opening case studies.
const HM = (() => {
  const root = document.documentElement;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mouse = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const tones = { schehrazade: '#8E2F78', mycash: '#40319C', community: '#2F7D6B', survey: '#D79A12', auth: '#C97F10', school: '#5C6A86', nagahomme: '#C9604F', bobana: '#E3A907', gohr: '#17958A', landing: '#D9A514', dokanak: '#3E4A78', furniture: '#A98A63', architecture: '#9C7B3A', joya: '#B8902F' };
  const cases = CASES.map(c => ({ ...c, open: 'Open case study', attrs: `href="work/${c.id}/index.html" data-go="${c.id}"` }));
  const more = BEHANCE.map(b => ({ ...b, color: tones[b.id], line: `${b.what}, ${b.year}.`, open: 'Open on Behance', attrs: `href="https://www.behance.net/gallery/${b.path}" target="_blank" rel="noopener"` }));
  const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; };
  const light = h => { const [r, g, b] = rgb(h); return r * .3 + g * .59 + b * .11 > 140; };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const picture = src => new Promise(done => { const i = new Image(); i.onload = () => done(i); i.onerror = () => done(null); i.src = src; });

  /* a small WebGL program with cached uniforms; null when the browser has none */
  const gl = (canvas, vs, fs, opts) => {
    const g = canvas.getContext('webgl', opts || {});
    if (!g) return null;
    const p = g.createProgram();
    for (const [type, src] of [[g.VERTEX_SHADER, vs], [g.FRAGMENT_SHADER, 'precision highp float;' + fs]]) {
      const s = g.createShader(type);
      g.shaderSource(s, src); g.compileShader(s);
      if (!g.getShaderParameter(s, g.COMPILE_STATUS)) { console.error(g.getShaderInfoLog(s)); return null; }
      g.attachShader(p, s);
    }
    g.linkProgram(p); g.useProgram(p);
    const at = {};
    const u = (n, ...v) => { at[n] ??= g.getUniformLocation(p, n); g['uniform' + v.length + 'f'](at[n], ...v); };
    const slot = (n, i) => g.uniform1i(g.getUniformLocation(p, n), i);
    const texture = img => {
      const t = g.createTexture();
      g.bindTexture(g.TEXTURE_2D, t);
      g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, true);
      g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, img);
      for (const [k, v] of [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR]]) g.texParameteri(g.TEXTURE_2D, k, v);
      return t;
    };
    /* grid of n by m cells, corners from 0 to 1, drawn as triangles */
    const mesh = (n, m) => {
      const v = [];
      for (let y = 0; y < m; y++) for (let x = 0; x < n; x++) for (const [a, b] of [[0, 0], [1, 0], [0, 1], [0, 1], [1, 0], [1, 1]]) v.push((x + a) / n, (y + b) / m);
      g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer());
      g.bufferData(g.ARRAY_BUFFER, new Float32Array(v), g.STATIC_DRAW);
      const loc = g.getAttribLocation(p, 'a');
      g.enableVertexAttribArray(loc); g.vertexAttribPointer(loc, 2, g.FLOAT, false, 0, 0);
      return v.length / 2;
    };
    const fit = (w, h, most = 2) => {
      const d = Math.min(devicePixelRatio || 1, most);
      canvas.width = Math.round(w * d); canvas.height = Math.round(h * d);
      g.viewport(0, 0, canvas.width, canvas.height);
      return d;
    };
    return { g, u, slot, texture, mesh, fit };
  };

  /* Case studies open in a full-screen frame, addressed by hash, so Back works and each has its own link. */
  const start = home => {
    const wipe = document.getElementById('wipe'), title = document.title;
    const by = id => CASES.find(c => c.id === id);
    let frame = null, inside = false, timer = 0;
    const uncover = () => {
      clearTimeout(timer);
      if (!wipe.classList.contains('cover')) return;
      wipe.classList.replace('cover', 'leave');
      setTimeout(() => wipe.classList.remove('leave'), 850);
    };
    const route = () => {
      const c = by(location.hash.slice(1));
      if (c ? frame && frame.dataset.id === c.id : !frame) return;
      wipe.style.setProperty('--w', c ? c.color : '#000');
      wipe.classList.remove('leave');
      void wipe.offsetWidth;
      wipe.classList.add('cover');
      setTimeout(() => {
        if (frame) frame.remove();
        frame = null;
        root.classList.toggle('reading', !!c);
        document.title = c ? `${c.name}, Hana Mohey` : title;
        dispatchEvent(new Event('reading'));
        if (!c) { inside = false; uncover(); return; }
        frame = document.createElement('iframe');
        frame.name = 'case'; frame.className = 'case'; frame.title = `${c.name} case study`; frame.dataset.id = c.id;
        frame.src = `work/${c.id}/index.html`;
        document.body.append(frame);
        frame.focus();
        timer = setTimeout(uncover, 6000);
      }, still ? 0 : 760);
    };
    document.addEventListener('click', e => {
      const a = e.target.closest('[data-go]');
      if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
      e.preventDefault();
      wipe.style.setProperty('--x', `${e.clientX || innerWidth / 2}px`);
      wipe.style.setProperty('--y', `${e.clientY || innerHeight / 2}px`);
      inside = true;
      location.hash = a.dataset.go;
    });
    addEventListener('message', e => {
      if (!frame || e.source !== frame.contentWindow || !e.data) return;
      if (e.data.portfolio === 'ready') uncover();
      if (e.data.portfolio === 'next' && by(e.data.id)) location.replace('#' + e.data.id);
      if (e.data.portfolio === 'back') { if (inside) history.back(); else location.replace('#' + home); }
    });
    addEventListener('hashchange', route);
    route();
  };
  const deep = () => CASES.some(c => c.id === location.hash.slice(1));
  return { root, still, mouse, cases, more, all: [...cases, ...more], rgb, light, clamp, picture, gl, start, deep, busy: () => root.classList.contains('reading') || document.hidden };
})();
