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
