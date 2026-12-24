/* Premium portfolio motion layer — progressive enhancement only */
(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(pointer: fine)').matches;
  const body = document.body;
  body.classList.add('motion-ready');

  const hero = document.querySelector('.hero');
  if (hero && !hero.querySelector('.motion-aurora') && !reduceMotion) {
    const aurora = document.createElement('div');
    aurora.className = 'motion-aurora';
    aurora.setAttribute('aria-hidden', 'true');
    hero.prepend(aurora);
  }

  // Scroll reveals are additive to the site's existing reveal classes.
  const revealSelector = '.dash-card, #about .panel, #expertise .service, #skills .panel, #work .project, #contact .contact-card, .section-head';
  const revealTargets = new WeakSet();
  const observeReveal = (root) => {
    if (reduceMotion) return;
    const nodes = [];
    if (root instanceof Element && root.matches(revealSelector)) nodes.push(root);
    if (root.querySelectorAll) nodes.push(...root.querySelectorAll(revealSelector));
    nodes.forEach((node, index) => {
      if (revealTargets.has(node)) return;
      revealTargets.add(node);
      node.classList.add('motion-reveal');
      if (index % 4) node.classList.add('motion-delay-' + (index % 4));
      if (!('IntersectionObserver' in window)) {
        node.classList.add('is-in');
        return;
      }
      revealObserver.observe(node);
    });
  };
  const revealObserver = 'IntersectionObserver' in window
    ? new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in');
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -5% 0px' })
    : null;

  observeReveal(document);
  if ('MutationObserver' in window) {
    const mutationObserver = new MutationObserver(records => {
      records.forEach(record => record.addedNodes.forEach(node => {
        if (node.nodeType === 1) observeReveal(node);
      }));
    });
    mutationObserver.observe(document.body, { childList: true, subtree: true });
  }

  if (reduceMotion || !finePointer) return;

  // One active card at a time; work is throttled to one paint per frame.
  const tiltSelector = '.dash-card, .service, .project, .contact-card';
  let activeCard = null;
  let frame = 0;
  let pointerX = 0;
  let pointerY = 0;
  const resetTilt = () => {
    if (!activeCard) return;
    activeCard.style.removeProperty('transform');
    activeCard.style.removeProperty('--motion-tilt-x');
    activeCard.style.removeProperty('--motion-tilt-y');
    activeCard.style.removeProperty('--motion-lift');
    activeCard.classList.remove('motion-tilt');
    activeCard = null;
  };
  document.addEventListener('pointermove', event => {
    const target = event.target instanceof Element ? event.target.closest(tiltSelector) : null;
    if (!target) { resetTilt(); return; }
    if (activeCard && activeCard !== target) resetTilt();
    activeCard = target;
    pointerX = event.clientX;
    pointerY = event.clientY;
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      if (!activeCard) return;
      const rect = activeCard.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const x = Math.max(-1, Math.min(1, (pointerX - rect.left - rect.width / 2) / (rect.width / 2)));
      const y = Math.max(-1, Math.min(1, (pointerY - rect.top - rect.height / 2) / (rect.height / 2)));
      activeCard.classList.add('motion-tilt');
      activeCard.style.setProperty('--motion-tilt-x', (x * 6).toFixed(2) + 'deg');
      activeCard.style.setProperty('--motion-tilt-y', (-y * 6).toFixed(2) + 'deg');
      activeCard.style.setProperty('--motion-lift', '-4px');
      // Override the older inline tilt transform without changing its event wiring.
      activeCard.style.removeProperty('transform');
    });
  }, { passive: true });
  document.addEventListener('pointerout', event => {
    if (activeCard && event.target === activeCard && !activeCard.contains(event.relatedTarget)) resetTilt();
  }, { passive: true });

  // Small magnetic response for primary calls to action, desktop pointer only.
  document.querySelectorAll('.btn, .nav-cta').forEach(button => {
    button.classList.add('motion-magnetic');
    button.addEventListener('pointermove', event => {
      const rect = button.getBoundingClientRect();
      const dx = (event.clientX - rect.left - rect.width / 2) * 0.09;
      const dy = (event.clientY - rect.top - rect.height / 2) * 0.09;
      button.style.setProperty('--motion-magnet-x', dx.toFixed(1) + 'px');
      button.style.setProperty('--motion-magnet-y', dy.toFixed(1) + 'px');
    }, { passive: true });
    button.addEventListener('pointerleave', () => {
      button.style.setProperty('--motion-magnet-x', '0px');
      button.style.setProperty('--motion-magnet-y', '0px');
    });
  });
})();
