(() => {
  const scriptEl = document.currentScript || document.querySelector('script[src*="/assets/static/motion.js"]');
  const scriptUrl = scriptEl ? new URL(scriptEl.src, window.location.href) : null;
  const base = scriptUrl
    ? scriptUrl.pathname.replace(/\/assets\/static\/motion\.js$/, '')
    : '';
  const ver = scriptUrl && scriptUrl.searchParams.get('v') ? `?v=${scriptUrl.searchParams.get('v')}` : '';

  const media = window.matchMedia('(prefers-reduced-motion: reduce)');
  const motionState = new WeakMap();
  const agControllers = new WeakMap();
  const svgCache = new Map();

  const SVG_NS = 'http://www.w3.org/2000/svg';

  const makeSvg = (cls, viewBox, buildFn) => {
    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('class', cls);
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('viewBox', viewBox);
    buildFn(svg);
    return svg;
  };

  const makeEl = (tag, attrs) => {
    const el = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    return el;
  };

  const makeMotionButton = () => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'ctrl js-control';
    btn.setAttribute('data-motion', '');

    const pause = makeSvg('icon pause', '0 0 24 24', (s) => {
      s.appendChild(makeEl('path', { d: 'M8 5v14M16 5v14', 'stroke-width': '3' }));
    });
    const play = makeSvg('icon play', '0 0 24 24', (s) => {
      s.appendChild(makeEl('path', { d: 'm7 4 12 8-12 8z' }));
    });
    const label = document.createElement('span');
    label.textContent = 'Pause motion';
    btn.append(pause, play, label);
    return btn;
  };

  // Interactive Antigravity-style particle & fiber-packet physics overlay for .hero-art
  const createAntigravityField = (heroArt) => {
    const canvas = document.createElement('canvas');
    canvas.className = 'ns-ag-canvas';
    canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:calc(100% - 2.6rem);pointer-events:none;z-index:2;';
    canvas.setAttribute('aria-hidden', 'true');
    heroArt.appendChild(canvas);

    const ctx = canvas.getContext('2d');
    const pointer = { x: -9999, y: -9999, vx: 0, vy: 0, active: false };
    let width = 622;
    let height = 396;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let rafId = 0;
    let running = false;

    // 3 junction bundle centerlines in 622x396 viewBox coordinates
    const curves = [
      // A -> C
      [
        [80, 72], [164, 100], [220, 122], [265, 156],
        [312, 193], [337, 257], [336, 337],
      ],
      // A -> B
      [
        [118, 45], [197, 74], [251, 106], [308, 107],
        [385, 108], [446, 52], [502, 31],
      ],
      // C -> B
      [
        [336, 338], [341, 268], [332, 211], [371, 163],
        [406, 118], [467, 84], [524, 57],
      ],
    ];

    const cubic = (p0, p1, p2, p3, t) => {
      const mt = 1 - t;
      const mt2 = mt * mt;
      const t2 = t * t;
      return [
        mt2 * mt * p0[0] + 3 * mt2 * t * p1[0] + 3 * mt * t2 * p2[0] + t2 * t * p3[0],
        mt2 * mt * p0[1] + 3 * mt2 * t * p1[1] + 3 * mt * t2 * p2[1] + t2 * t * p3[1],
      ];
    };

    const sampleCurve = (curve, u) => {
      if (u <= 0.5) {
        return cubic(curve[0], curve[1], curve[2], curve[3], u * 2);
      }
      return cubic(curve[3], curve[4], curve[5], curve[6], (u - 0.5) * 2);
    };

    const COLORS = ['#fff1e6', '#ffe2ce', '#fbada7', '#e47d7f', '#c14c4d'];

    const particles = Array.from({ length: 64 }, (_, i) => ({
      x: Math.random(),
      y: Math.random(),
      vx: (Math.random() - 0.5) * 0.14,
      vy: -(0.14 + Math.random() * 0.32),
      r: 0.9 + Math.random() * 1.9,
      phase: Math.random() * Math.PI * 2,
      sway: 0.12 + Math.random() * 0.25,
      alpha: 0.22 + Math.random() * 0.58,
      color: COLORS[i % COLORS.length],
    }));

    const packets = Array.from({ length: 12 }, (_, i) => ({
      curve: i % 3,
      u: Math.random(),
      dir: i % 2 === 0 ? 1 : -1,
      speed: 0.0014 + (i % 4) * 0.00045,
      r: 1.8 + (i % 3) * 0.65,
      color: i % 3 === 0 ? '#fff5ec' : '#ffe2ce',
    }));

    const sparks = [];

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();

    heroArt.addEventListener('pointermove', (e) => {
      const rect = canvas.getBoundingClientRect();
      const nx = e.clientX - rect.left;
      const ny = e.clientY - rect.top;
      pointer.vx = pointer.active ? nx - pointer.x : 0;
      pointer.vy = pointer.active ? ny - pointer.y : 0;
      pointer.x = nx;
      pointer.y = ny;
      pointer.active = nx >= 0 && ny >= 0 && nx <= rect.width && ny <= rect.height;
    });

    heroArt.addEventListener('pointerleave', () => {
      pointer.active = false;
    });

    const step = (ts) => {
      if (!running || !canvas.isConnected) return;
      ctx.clearRect(0, 0, width, height);
      const t = ts * 0.001;
      const sx = width / 622;
      const sy = height / 396;

      // Soft ambient cursor glow
      if (pointer.active) {
        const g = ctx.createRadialGradient(pointer.x, pointer.y, 0, pointer.x, pointer.y, 120);
        g.addColorStop(0, 'rgba(251, 173, 167, 0.14)');
        g.addColorStop(0.5, 'rgba(228, 125, 127, 0.05)');
        g.addColorStop(1, 'rgba(21, 23, 23, 0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, width, height);
      }

      // Floating antigravity particles with magnetic pointer repulsion
      for (const p of particles) {
        let px = p.x * width;
        let py = p.y * height;

        px += p.vx + Math.sin(t * 0.9 + p.phase) * p.sway;
        py += p.vy;

        let boost = 0;
        if (pointer.active) {
          const dx = px - pointer.x;
          const dy = py - pointer.y;
          const dist = Math.hypot(dx, dy);
          const radius = 125;
          if (dist > 0.5 && dist < radius) {
            const force = (1 - dist / radius);
            const push = force * force * 3.4;
            px += (dx / dist) * push - (dy / dist) * force * 0.7;
            py += (dy / dist) * push + (dx / dist) * force * 0.7;
            boost = force;
          }
        }

        if (py < -12) {
          py = height + 10;
          px = Math.random() * width;
        }
        if (px < -12) px = width + 10;
        if (px > width + 12) px = -10;

        p.x = px / width;
        p.y = py / height;

        const pulse = 0.75 + 0.25 * Math.sin(t * 1.8 + p.phase);
        const alpha = Math.min(1, (p.alpha + boost * 0.45) * pulse);
        const r = p.r * (1 + boost * 0.75);

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = boost > 0.35 ? '#fff3e8' : p.color;
        ctx.shadowColor = '#fbada7';
        ctx.shadowBlur = boost > 0.2 ? 10 : 4;
        ctx.beginPath();
        ctx.arc(px, py, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Fiber-guided luminous packets
      for (const pk of packets) {
        pk.u += pk.speed * pk.dir;
        if (pk.u > 1) pk.u -= 1;
        if (pk.u < 0) pk.u += 1;

        const [bx, by] = sampleCurve(curves[pk.curve], pk.u);
        let px = bx * sx;
        let py = by * sy;

        if (pointer.active) {
          const dx = px - pointer.x;
          const dy = py - pointer.y;
          const dist = Math.hypot(dx, dy);
          if (dist > 1 && dist < 110) {
            const f = (1 - dist / 110);
            px += (dx / dist) * f * 12;
            py += (dy / dist) * f * 12;
            if (sparks.length < 36 && Math.random() < 0.22) {
              sparks.push({
                x: px,
                y: py,
                vx: (dx / dist) * (0.6 + Math.random() * 1.1) + (Math.random() - 0.5) * 0.5,
                vy: -(0.5 + Math.random() * 1.2),
                life: 1,
                r: 1.2 + Math.random() * 1.3,
              });
            }
          }
        }

        ctx.save();
        ctx.globalAlpha = 0.9;
        ctx.fillStyle = pk.color;
        ctx.shadowColor = '#ffbfa8';
        ctx.shadowBlur = 11;
        ctx.beginPath();
        ctx.arc(px, py, pk.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Transient antigravity sparks peeled off by cursor
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.x += s.vx;
        s.y += s.vy;
        s.vy -= 0.015;
        s.life -= 0.022;
        if (s.life <= 0) {
          sparks.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = s.life * 0.85;
        ctx.fillStyle = '#fff1e6';
        ctx.shadowColor = '#e47d7f';
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r * s.life, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      rafId = requestAnimationFrame(step);
    };

    return {
      start() {
        canvas.hidden = false;
        if (running) return;
        running = true;
        resize();
        rafId = requestAnimationFrame(step);
      },
      stop() {
        running = false;
        if (rafId) cancelAnimationFrame(rafId);
        rafId = 0;
        ctx.clearRect(0, 0, width, height);
        canvas.hidden = true;
      },
    };
  };

  const paintMotion = (btn, stopped) => {
    const scope = btn.closest('.hero-art, .logo-demo') || document;
    const picture = scope.querySelector('img');
    if (!picture) return;
    const isHero = scope.classList.contains('hero-art');
    const still = picture.dataset.still || `${base}/assets/${isHero ? 'junction-still.svg' : 'mark.svg'}${ver}`;
    const animated = picture.dataset.animated || `${base}/assets/${isHero ? 'junction.svg' : 'mark-motion.svg'}${ver}`;
    if (picture.dataset.still !== still) picture.dataset.still = still;
    if (picture.dataset.animated !== animated) picture.dataset.animated = animated;

    const targetSrc = stopped ? still : animated;
    if (picture.getAttribute('src') !== targetSrc) {
      picture.setAttribute('src', targetSrc);
    }

    if (isHero) {
      let ag = agControllers.get(scope);
      if (!ag) {
        ag = createAntigravityField(scope);
        agControllers.set(scope, ag);
      }
      if (stopped) ag.stop();
      else ag.start();
    }

    const label = btn.querySelector('span');
    const targetText = stopped ? 'Play motion' : 'Pause motion';
    if (label && label.textContent !== targetText) {
      label.textContent = targetText;
    }

    const playIcon = btn.querySelector('.play');
    const pauseIcon = btn.querySelector('.pause');
    if (playIcon && playIcon.hasAttribute('hidden') === stopped) {
      playIcon.toggleAttribute('hidden', !stopped);
    }
    if (pauseIcon && pauseIcon.hasAttribute('hidden') !== stopped) {
      pauseIcon.toggleAttribute('hidden', stopped);
    }
  };

  const fetchSvgText = (name) => {
    if (!svgCache.has(name)) {
      const p = fetch(`${base}/assets/${name}.svg`)
        .then((res) => (res.ok ? res.text() : ''))
        .catch(() => '');
      svgCache.set(name, p);
    }
    return svgCache.get(name);
  };

  const hydrateDiagrams = () => {
    const targets = [
      ['ns-svg-infrastructure', 'infrastructure'],
      ['ns-svg-connectivity', 'connectivity'],
      ['ns-svg-distributed-systems', 'distributed-systems'],
    ];
    for (const [cls, name] of targets) {
      for (const host of document.querySelectorAll(`.${cls}`)) {
        if (host.dataset.svgHydrated === '1') continue;
        host.dataset.svgHydrated = '1';
        fetchSvgText(name).then((raw) => {
          if (!raw || !host.isConnected) return;
          const doc = new DOMParser().parseFromString(raw, 'image/svg+xml');
          const svg = doc.documentElement;
          if (svg && svg.nodeName.toLowerCase() === 'svg') {
            observer.disconnect();
            host.replaceChildren(document.importNode(svg, true));
            startObserving();
          }
        });
      }
    }
  };

  const hydrateIconsAndControls = (forceReset = false) => {
    for (const cta of document.querySelectorAll('.ns-page .actions .cta')) {
      if (cta.querySelector('svg.grid')) continue;
      const grid = makeSvg('icon grid', '0 0 24 24', (s) => {
        s.append(
          makeEl('rect', { x: '3', y: '3', width: '7', height: '7' }),
          makeEl('rect', { x: '14', y: '3', width: '7', height: '7' }),
          makeEl('rect', { x: '3', y: '14', width: '7', height: '7' }),
          makeEl('rect', { x: '14', y: '14', width: '7', height: '7' })
        );
      });
      cta.prepend(grid);
    }

    for (const head of document.querySelectorAll('.ns-page .item-head')) {
      if (head.querySelector('svg.open')) continue;
      const folder = makeSvg('icon open', '0 0 24 24', (s) => {
        s.appendChild(makeEl('path', { d: 'M4 7h6l2 2h8v10H4z' }));
      });
      head.appendChild(folder);
    }

    for (const icon of document.querySelectorAll('.ns-page .notes .myst-dropdown-header-icon')) {
      if (icon.dataset.nsPlus === '1') continue;
      icon.dataset.nsPlus = '1';
      icon.setAttribute('viewBox', '0 0 24 24');
      icon.setAttribute('fill', 'none');
      icon.setAttribute('stroke', 'currentColor');
      icon.setAttribute('stroke-width', '1.5');
      icon.setAttribute('stroke-linecap', 'round');
      icon.setAttribute('stroke-linejoin', 'round');
      icon.replaceChildren(makeEl('path', { d: 'M5 12h14M12 5v14' }));
    }

    for (const host of document.querySelectorAll('.ns-motion-host')) {
      if (!host.querySelector('[data-motion]')) {
        const placeholder = host.querySelector('.ns-motion-placeholder');
        const btn = makeMotionButton();
        if (placeholder) placeholder.replaceWith(btn);
        else host.appendChild(btn);
      }
    }

    for (const btn of document.querySelectorAll('[data-motion]')) {
      if (forceReset || !motionState.has(btn)) {
        motionState.set(btn, false);
      }
      if (btn.hidden) btn.hidden = false;
      paintMotion(btn, motionState.get(btn));
    }

    const currentPath = window.location.pathname.replace(/\/+$/, '') || '/';
    for (const link of document.querySelectorAll('.myst-top-nav-item a')) {
      const url = new URL(link.href, window.location.origin);
      const linkPath = url.pathname.replace(/\/+$/, '') || '/';
      if (!url.hash && linkPath === currentPath) {
        if (link.getAttribute('aria-current') !== 'page') {
          link.setAttribute('aria-current', 'page');
        }
      } else if (link.hasAttribute('aria-current')) {
        link.removeAttribute('aria-current');
      }
    }
  };

  let scheduled = false;
  const syncAll = (forceReset = false) => {
    observer.disconnect();
    try {
      hydrateDiagrams();
      hydrateIconsAndControls(forceReset);
    } finally {
      startObserving();
    }
  };

  const observer = new MutationObserver(() => {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => {
      scheduled = false;
      syncAll();
    });
  });

  const startObserving = () => {
    if (document.body) {
      observer.observe(document.body, { childList: true, subtree: true });
    }
  };

  document.addEventListener('click', (event) => {
    const btn = event.target.closest('[data-motion]');
    if (!btn) return;
    const next = !(motionState.get(btn) ?? false);
    motionState.set(btn, next);
    observer.disconnect();
    try {
      paintMotion(btn, next);
    } finally {
      startObserving();
    }
  });

  media.addEventListener('change', () => syncAll(true));

  const isHydrated = () => {
    if (!window.__reactRouterContext) return true;
    if (!window.__reactRouterDataRouter) return false;
    const body = document.body;
    if (!body) return false;
    return Object.keys(body).some((k) => k.startsWith('__reactFiber$') || k.startsWith('__reactProps$'));
  };

  const boot = () => {
    const deadline = performance.now() + 5000;
    const waitAndSync = () => {
      if (isHydrated() || performance.now() >= deadline) {
        requestAnimationFrame(() => syncAll());
      } else {
        requestAnimationFrame(waitAndSync);
      }
    };
    requestAnimationFrame(waitAndSync);
  };
  if (document.readyState === 'complete') {
    boot();
  } else {
    window.addEventListener('load', boot, { once: true });
  }
})();
