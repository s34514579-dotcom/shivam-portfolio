/* 3D starfield background — canvas, perspective Z motion, reduced-motion safe */
(() => {
  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (motionQuery.matches) return;

  const canvas = document.createElement('canvas');
  canvas.id = 'portfolio-starfield';
  canvas.setAttribute('aria-hidden', 'true');
  Object.assign(canvas.style, {
    position: 'fixed', inset: '0', width: '100%', height: '100%',
    pointerEvents: 'none', zIndex: '0', display: 'block'
  });
  document.body.prepend(canvas);

  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) { canvas.remove(); return; }

  const COUNT = 160;
  const FOV = 260;
  const stars = [];
  let width = 0, height = 0, cx = 0, cy = 0, dpr = 1;
  let raf = 0, running = true;
  let mouseX = 0, mouseY = 0, targetX = 0, targetY = 0;
  let darkMode = window.matchMedia('(prefers-color-scheme: dark)');
  let lastTime = 0;

  const palette = () => {
    const bg = getComputedStyle(document.body).backgroundColor.match(/[\d.]+/g);
    const luminance = bg && bg.length >= 3
      ? (Number(bg[0]) * .299 + Number(bg[1]) * .587 + Number(bg[2]) * .114)
      : (darkMode.matches ? 20 : 245);
    return luminance < 128
      ? (document.documentElement.dataset.th === 'gold'
        ? ['rgba(255,240,205,', 'rgba(224,170,62,', 'rgba(255,205,120,']
        : ['rgba(240,214,255,', 'rgba(192,77,255,', 'rgba(255,120,230,'])
      : ['rgba(110,25,28,', 'rgba(184,25,32,', 'rgba(151,105,48,'];
  };

  const resetStar = (star, randomZ = false) => {
    star.x = (Math.random() - .5) * width * 1.7;
    star.y = (Math.random() - .5) * height * 1.7;
    star.z = randomZ ? Math.random() * width + 1 : width + Math.random() * width;
    star.speed = .8 + Math.random() * 1.8;
    star.size = .5 + Math.random() * 1.15;
    star.tint = Math.floor(Math.random() * 3);
  };

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = Math.max(1, window.innerWidth);
    height = Math.max(1, window.innerHeight);
    cx = width / 2; cy = height / 2;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (!stars.length) {
      for (let i = 0; i < COUNT; i++) {
        const star = {};
        resetStar(star, true);
        stars.push(star);
      }
    }
  }

  function onPointerMove(event) {
    targetX = (event.clientX / Math.max(1, width) - .5) * 18;
    targetY = (event.clientY / Math.max(1, height) - .5) * 18;
  }
  function onPointerLeave() { targetX = 0; targetY = 0; }

  function draw(time) {
    if (!running || motionQuery.matches) return;
    const dt = lastTime ? Math.min((time - lastTime) / 16.67, 2.5) : 1;
    lastTime = time;
    mouseX += (targetX - mouseX) * .025;
    mouseY += (targetY - mouseY) * .025;
    ctx.clearRect(0, 0, width, height);
    const colors = palette();

    for (const star of stars) {
      star.z -= star.speed * dt * 1.65;
      if (star.z <= 1) resetStar(star, false);

      const scale = FOV / star.z;
      const x = (star.x - mouseX * (1 - star.z / (width + 1))) * scale + cx;
      const y = (star.y - mouseY * (1 - star.z / (width + 1))) * scale + cy;
      if (x < -8 || x > width + 8 || y < -8 || y > height + 8) {
        resetStar(star, false);
        continue;
      }
      const depth = 1 - star.z / (width + 1);
      const radius = Math.max(.35, star.size * scale * 1.65);
      const alpha = Math.min(.72, .12 + depth * .68);
      ctx.beginPath();
      ctx.fillStyle = colors[star.tint] + alpha + ')';
      ctx.arc(x, y, Math.min(radius, 3.1), 0, Math.PI * 2);
      ctx.fill();
    }
    raf = requestAnimationFrame(draw);
  }

  function start() {
    if (running && !raf && !motionQuery.matches && !document.hidden) raf = requestAnimationFrame(draw);
  }
  function stop() {
    running = false;
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
  }
  function handleMotionPreference() {
    if (motionQuery.matches) {
      stop();
      canvas.remove();
    } else if (!document.getElementById('portfolio-starfield')) {
      running = true;
      document.body.prepend(canvas);
      resize();
      start();
    }
  }

  resize();
  window.addEventListener('resize', resize, { passive: true });
  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('pointerleave', onPointerLeave, { passive: true });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    } else start();
  });
  if (motionQuery.addEventListener) motionQuery.addEventListener('change', handleMotionPreference);
  else motionQuery.addListener(handleMotionPreference);
  if (darkMode.addEventListener) darkMode.addEventListener('change', () => { lastTime = 0; });
  else darkMode.addListener(() => { lastTime = 0; });

  // Keep the canvas behind page content without changing layout or interaction.
  ['header', 'main', 'footer'].forEach(selector => {
    document.querySelectorAll(selector).forEach(el => {
      if (!el.style.zIndex) el.style.zIndex = selector === 'header' ? '2' : '1';
    });
  });
  start();
})();

/* Lightweight 3D portfolio accents — progressive enhancement */
(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hero = document.querySelector('.hero');
  if (hero && !hero.querySelector('.hero-orbit-field') && !reduce) {
    const field = document.createElement('div');
    field.className = 'hero-orbit-field';
    field.setAttribute('aria-hidden','true');
    [['orb-large','0'],['orb-small','1'],['orb-mid','2'],['orb-ring','3']].forEach(([cls]) => {
      const orb = document.createElement('span');
      orb.className = 'hero-orb ' + cls;
      field.append(orb);
    });
    hero.prepend(field);
    const fine = window.matchMedia('(pointer:fine)').matches;
    if (fine) {
      let raf = 0, x = 0, y = 0;
      hero.addEventListener('pointermove', event => {
        const r = hero.getBoundingClientRect();
        x = ((event.clientX-r.left)/r.width-.5)*2;
        y = ((event.clientY-r.top)/r.height-.5)*2;
        if (raf) return;
        raf = requestAnimationFrame(() => {
          raf = 0;
          field.querySelectorAll('.hero-orb').forEach((orb,i) => {
            const depth = (i+1)*5;
            orb.style.transform = 'translate3d('+(x*depth)+'px,'+(y*depth)+'px,0)';
          });
        });
      }, {passive:true});
      hero.addEventListener('pointerleave', () => {
        field.querySelectorAll('.hero-orb').forEach(orb => orb.style.transform = '');
      }, {passive:true});
    }
  }
  document.querySelectorAll('.project-visual').forEach((visual,i) => {
    if (visual.querySelector('.preview-orbit')) return;
    const orb = document.createElement('span');
    orb.className = 'preview-orbit';
    orb.setAttribute('aria-hidden','true');
    const chip = document.createElement('span');
    chip.className = 'preview-chip';
    chip.setAttribute('aria-hidden','true');
    visual.append(orb,chip);
  });
})();
