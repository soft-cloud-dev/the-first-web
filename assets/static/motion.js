(() => {
  const scriptEl = document.currentScript || document.querySelector('script[src*="/assets/static/motion.js"]');
  const base = scriptEl
    ? new URL(scriptEl.src, window.location.href).pathname.replace(/\/assets\/static\/motion\.js$/, '')
    : '';

  const media = window.matchMedia('(prefers-reduced-motion: reduce)');
  const motionState = new WeakMap();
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

  const paintMotion = (btn, stopped) => {
    const scope = btn.closest('.hero-art, .logo-demo') || document;
    const picture = scope.querySelector('img');
    if (!picture) return;
    const still = picture.dataset.still || `${base}/assets/${scope.classList.contains('hero-art') ? 'junction-still.svg' : 'mark.svg'}`;
    const animated = picture.dataset.animated || `${base}/assets/${scope.classList.contains('hero-art') ? 'junction.svg' : 'mark-motion.svg'}`;
    if (picture.dataset.still !== still) picture.dataset.still = still;
    if (picture.dataset.animated !== animated) picture.dataset.animated = animated;

    const targetSrc = stopped ? still : animated;
    if (picture.getAttribute('src') !== targetSrc) {
      picture.setAttribute('src', targetSrc);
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
        motionState.set(btn, media.matches);
      }
      if (btn.hidden !== media.matches) btn.hidden = media.matches;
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
    const next = !(motionState.get(btn) ?? media.matches);
    motionState.set(btn, next);
    observer.disconnect();
    try {
      paintMotion(btn, next);
    } finally {
      startObserving();
    }
  });

  media.addEventListener('change', () => syncAll(true));

  const boot = () => requestAnimationFrame(() => syncAll());
  if (document.readyState === 'complete') {
    boot();
  } else {
    window.addEventListener('load', boot, { once: true });
  }
})();
