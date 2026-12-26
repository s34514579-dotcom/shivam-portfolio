/* Extra 3D: portrait tilt + ring, rotating skill globe, heading flip-in */
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const box = document.querySelector('.lock-portrait');
  const img = box && box.querySelector('.portrait-image');
  if (img) {
    const ring = document.createElement('span');
    ring.className = 'ring3d';
    ring.setAttribute('aria-hidden', 'true');
    box.append(ring);
    const tilt = (x, y) => img.style.setProperty('transform', `rotateY(${x * 18}deg) rotateX(${-y * 10}deg) scale(1.03)`, 'important');
    addEventListener('pointermove', e => tilt(e.clientX / innerWidth - .5, e.clientY / innerHeight - .5), { passive: true });
    addEventListener('scroll', () => { if (scrollY < innerHeight) tilt(Math.sin(scrollY / 160) * .4, 0); }, { passive: true });
  }

  const list = document.querySelector('.skill-list');
  if (list && list.children.length) {
    list.classList.add('globe');
    let angle = 0, speed = .006;
    list.addEventListener('pointermove', e => {
      const r = list.getBoundingClientRect();
      speed = ((e.clientX - r.left) / r.width - .5) * .04;
    });
    list.addEventListener('pointerleave', () => speed = .006);
    (function frame() {
      angle += speed;
      const tags = [...list.children];
      const radius = Math.max(40, Math.min(list.clientWidth / 2 - 70, 170));
      tags.forEach((t, i) => {
        const y = 1 - (i + .5) * 2 / tags.length, r = Math.sqrt(1 - y * y), a = i * 2.4 + angle;
        const z = Math.sin(a) * r;
        t.style.transform = `translate(-50%,-50%) translate(${Math.cos(a) * r * radius}px,${y * 145}px) scale(${.75 + (z + 1) * .2})`;
        t.style.opacity = .4 + (z + 1) * .3;
        t.style.zIndex = Math.round(z * 4) + 5;
      });
      requestAnimationFrame(frame);
    })();
  }

  const io = new IntersectionObserver(entries => entries.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('flip3d'); io.unobserve(e.target); }
  }), { threshold: .2 });
  document.querySelectorAll('.section-head').forEach(h => io.observe(h));
})();

/* v2: intro doors, second ring, wireframe sphere behind hero */
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const add = (parent, tag, attrs) => {
    const el = Object.assign(document.createElement(tag), attrs);
    el.setAttribute('aria-hidden', 'true');
    parent.append(el);
    return el;
  };

  const intro = add(document.body, 'div', { id: 'intro3d' });
  intro.append(document.createElement('i'), document.createElement('i'));
  setTimeout(() => intro.remove(), 1600);

  const portrait = document.querySelector('.lock-portrait');
  if (portrait) add(portrait, 'span', { className: 'ring3d two' });

  const host = document.querySelector('.lock-screen');
  if (!host) return;
  const cv = add(host, 'canvas', { id: 'sphere3d', width: 720, height: 720 });
  const cx = cv.getContext('2d');
  const points = Array.from({ length: 420 }, (_, i) => {
    const y = 1 - (i + .5) * 2 / 420, r = Math.sqrt(1 - y * y), a = i * 2.39996;
    return [Math.cos(a) * r, y, Math.sin(a) * r];
  });
  let angle = 0, visible = true;
  new IntersectionObserver(e => visible = e[0].isIntersecting).observe(host);
  (function frame() {
    if (visible) {
      angle += .004;
      cx.clearRect(0, 0, 720, 720);
      cx.fillStyle = '#c04dff';
      for (const [x, y, z] of points) {
        const px = x * Math.cos(angle) - z * Math.sin(angle);
        const pz = x * Math.sin(angle) + z * Math.cos(angle);
        const scale = 2.6 / (2.6 - pz);
        cx.globalAlpha = .3 + (pz + 1) * .35;
        cx.beginPath();
        cx.arc(360 + px * 220 * scale, 360 + y * 220 * scale, 2.6 * scale, 0, 7);
        cx.fill();
      }
    }
    requestAnimationFrame(frame);
  })();
})();

/* Cursor glow + aurora */
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const make = id => {
    const el = document.createElement('div');
    el.id = id;
    el.setAttribute('aria-hidden', 'true');
    document.body.append(el);
    return el;
  };
  make('aurora');
  if (matchMedia('(pointer:fine)').matches) {
    const glow = make('glow');
    addEventListener('pointermove', e => glow.style.transform = `translate(${e.clientX}px,${e.clientY}px)`, { passive: true });
  }
})();
