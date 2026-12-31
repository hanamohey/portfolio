// Added to every case study: a way back to the work, and the next project at the end.
{
  const id = document.currentScript.dataset.id;
  const i = CASES.findIndex(c => c.id === id), here = CASES[i], next = CASES[(i + 1) % CASES.length];
  const framed = window.name === 'case' && parent !== window;
  const tell = (portfolio, id) => parent.postMessage({ portfolio, id }, '*');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const n = parseInt(next.color.slice(1), 16);
  const ink = (n >> 16) * .3 + (n >> 8 & 255) * .59 + (n & 255) * .11 > 140 ? '#000' : '#fff';
  const host = document.createElement('div');
  document.body.append(host);
  // A shadow root keeps these styles and the case study's styles apart.
  host.attachShadow({ mode: 'open' }).innerHTML = `<style>
    :host { all: initial; display: block; }
    * { box-sizing: border-box; }
    a { font: 500 16px/1.2 Alexandria, "Segoe UI", Tahoma, sans-serif; text-decoration: none; -webkit-font-smoothing: antialiased; }
    a:focus-visible { outline: 3px solid #fff; outline-offset: -6px; }
    .back { position: fixed; left: 16px; bottom: 16px; z-index: 90; display: flex; align-items: center; gap: 10px; min-height: 48px; padding: 0 20px 0 14px; background: #000; color: #fff; box-shadow: 0 0 0 1px rgba(255,255,255,.35); }
    .back:hover { background: #fff; color: #000; }
    .back svg { width: 20px; fill: none; stroke: currentColor; stroke-width: 2; }
    .next { display: block; padding: clamp(64px, 9vw, 140px) clamp(20px, 6vw, 96px) clamp(110px, 11vw, 160px); background: ${next.color}; color: ${ink}; position: relative; z-index: 1; }
    .next small { display: block; font-size: 17px; font-weight: 400; margin-bottom: 14px; }
    .next b { display: block; font-weight: 500; font-size: clamp(42px, 8vw, 128px); line-height: 1.04; letter-spacing: -.05em; transition: transform .8s cubic-bezier(.16,1,.3,1); }
    .next p { margin: 20px 0 0; font-size: 18px; font-weight: 400; line-height: 1.5; max-width: 46ch; }
    .next:hover b { transform: translateX(24px); }
    .wipe { position: fixed; inset: 0; z-index: 99; pointer-events: none; background: ${here.color}; clip-path: inset(0 0 100% 0); }
    .wipe.in { animation: off .7s cubic-bezier(.76,0,.18,1); }
    .wipe.cover { background: var(--w); clip-path: inset(0); animation: on .6s cubic-bezier(.76,0,.18,1); }
    @keyframes off { from { clip-path: inset(0); } }
    @keyframes on { from { clip-path: inset(100% 0 0 0); } }
    @media (prefers-reduced-motion: reduce) { *, .wipe.in, .wipe.cover { animation: none; transition: none !important; } }
    @media print { .back, .next { display: none; } }
  </style>
  <a class="next" href="../${next.id}/index.html"><small>Next project</small><b>${next.name}</b><p>${next.line}</p></a>
  <a class="back" href="../../index.html#work"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>All work</a>
  <div class="wipe${still || framed ? '' : ' in'}"></div>`;
  const s = host.shadowRoot, wipe = s.querySelector('.wipe');
  s.querySelectorAll('a').forEach(a => a.addEventListener('click', e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    if (framed) { e.preventDefault(); return tell(a.className, next.id); }
    if (still) return;
    e.preventDefault();
    wipe.style.setProperty('--w', a.className === 'next' ? next.color : '#000');
    wipe.className = 'wipe cover';
    setTimeout(() => { location.href = a.getAttribute('href'); }, 600);
  }));
  document.querySelectorAll('a[href^="http"]').forEach(a => { a.target = '_blank'; a.rel = 'noopener'; });
  if (framed) requestAnimationFrame(() => tell('ready'));
  addEventListener('pageshow', e => { if (e.persisted) wipe.className = 'wipe'; });
}
