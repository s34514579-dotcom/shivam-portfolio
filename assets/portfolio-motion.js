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
  const revealSelector = '.dash-card, #about .panel, #expertise .service, #skills .panel, #work .project, .section-head';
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

  if (!reduceMotion && finePointer) {

  // One active card at a time; work is throttled to one paint per frame.
  const tiltSelector = '.dash-card, .service, .project';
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

  } // Desktop-only pointer effects end; touch devices still receive tap-to-flip cards.


  // Add meaningful two-sided cards to every content tile, including CMS-created tiles.
  const flipSelector = '.dash-card, #about .panel, #skills .panel, .service, .project';
  const flipTargets = new WeakSet();
  const enhanceFlipTiles = (root) => {
    const tiles = [];
    if (root instanceof Element && root.matches(flipSelector)) tiles.push(root);
    if (root.querySelectorAll) tiles.push(...root.querySelectorAll(flipSelector));
    tiles.forEach(tile => {
      if (flipTargets.has(tile) || tile.classList.contains('flip-tile')) return;
      flipTargets.add(tile);
      const heading = tile.querySelector('h2,h3');
      const paragraph = tile.querySelector('p');
      const headingText = heading && [...heading.childNodes].map(n => n.nodeName === 'BR' ? ' ' : n.textContent).join('').replace(/\s+/g, ' ').trim();
      const title = headingText || tile.querySelector('.dash-label,.eyebrow')?.textContent?.trim() || 'A closer look';
      const summary = paragraph?.textContent?.trim()
        || [...tile.querySelectorAll('.dash-meta strong,.fact strong,.work-row strong,li')].map(el => el.textContent.trim()).filter(Boolean).slice(0,3).join(' · ')
        || 'Explore this part of my work, experience and approach.';
      const inner = document.createElement('div');
      inner.className = 'flip-tile-inner';
      const front = document.createElement('div');
      front.className = 'flip-tile-front';
      const back = document.createElement('div');
      back.className = 'flip-tile-back';
      const kicker = document.createElement('span');
      kicker.className = 'flip-kicker';
      kicker.textContent = 'A CLOSER LOOK';
      const backTitle = document.createElement('h3');
      backTitle.textContent = title;
      const backText = document.createElement('p');
      const skillList = tile.querySelector('.skill-list');
      if (skillList) {
        kicker.textContent = 'SKILLS / LEARNING MAP';
        backTitle.textContent = 'My tech toolkit';
        backText.textContent = 'A growing mix of web foundations, data tools and practical problem-solving.';
        const topLine = document.createElement('div');
        topLine.className = 'skill-dashboard-top';
        const status = document.createElement('span');
        status.className = 'skill-status';
        const statusDot = document.createElement('i');
        status.append(statusDot, document.createTextNode(' CONTINUOUSLY LEARNING'));
        const count = document.createElement('span');
        count.className = 'skill-count';
        count.textContent = '08 AREAS';
        topLine.append(status, count);
        const skillGrid = document.createElement('div');
        skillGrid.className = 'skill-flip-grid';
        const skills = [
          {name:'HTML',symbol:'5',group:'WEB'},
          {name:'CSS',symbol:'3',group:'WEB'},
          {name:'JavaScript',symbol:'JS',group:'WEB'},
          {name:'PHP',symbol:'PHP',group:'BACK END'},
          {name:'MySQL',symbol:'SQL',group:'DATA'},
          {name:'Git & GitHub',symbol:'GH',group:'WORKFLOW'},
          {name:'Responsive Design',symbol:'↔',group:'DESIGN'},
          {name:'Problem Solving',symbol:'✳',group:'MINDSET'}
        ];
        skills.forEach((skill, index) => {
          const item = document.createElement('div');
          item.className = 'skill-flip-item';
          item.style.setProperty('--skill-index', index);
          const symbol = document.createElement('span');
          symbol.className = 'skill-flip-symbol';
          symbol.textContent = skill.symbol;
          const detail = document.createElement('span');
          detail.className = 'skill-flip-detail';
          const name = document.createElement('span');
          name.className = 'skill-flip-name';
          name.textContent = skill.name;
          const group = document.createElement('span');
          group.className = 'skill-flip-group';
          group.textContent = skill.group;
          detail.append(name, group);
          item.append(symbol, detail);
          skillGrid.append(item);
        });
        const foot = document.createElement('div');
        foot.className = 'skill-dashboard-foot';
        const footLabel = document.createElement('span');
        footLabel.textContent = 'FOUNDATIONS → PRACTICE → GROWTH';
        const footStar = document.createElement('span');
        footStar.className = 'skill-pulse';
        footStar.textContent = '✦';
        foot.append(footLabel, footStar);
        back.append(kicker, backTitle, backText, topLine, skillGrid, foot);
      } else if (tile.classList.contains('identity-card')) {
        kicker.textContent = 'PROFILE / SHIVAM KUMAR';
        backTitle.textContent = 'A little about me.';
        backText.textContent = 'Content Head at Target 20 Judiciary · BCA Graduate';
        const portrait = document.createElement('img');
        portrait.className = 'profile-flip-photo';
        portrait.src = 'assets/shivam-profile.webp';
        portrait.alt = 'Shivam Kumar';
        portrait.loading = 'lazy';
        portrait.decoding = 'async';
        const profileNote = document.createElement('span');
        profileNote.className = 'profile-flip-note';
        profileNote.textContent = 'PATNA, BIHAR  ·  INDIA';
        const profileBody = document.createElement('div');
        profileBody.className = 'profile-flip-body';
        profileBody.append(kicker, backTitle, backText, profileNote);
        back.append(portrait, profileBody);
      } else {
        backText.textContent = summary;
        back.append(kicker, backTitle, backText);
      }
      while (tile.firstChild) front.append(tile.firstChild);
      inner.append(front, back);
      tile.append(inner);
      const hint = document.createElement('span');
      hint.className = 'flip-hint';
      hint.setAttribute('aria-hidden','true');
      hint.textContent = '↻ FLIP';
      tile.append(hint);
      tile.classList.add('flip-tile');
      tile.tabIndex = tile.tabIndex >= 0 ? tile.tabIndex : 0;
      tile.setAttribute('role','group');
      tile.setAttribute('aria-label', title + '. Flip card for details.');
      tile.setAttribute('aria-expanded','false');
      tile.addEventListener('click', event => {
        if (event.target.closest('a,button')) return;
        const flipped = tile.classList.toggle('is-flipped');
        tile.setAttribute('aria-expanded', String(flipped));
      });
      tile.addEventListener('keydown', event => {
        if ((event.key === 'Enter' || event.key === ' ') && event.target === tile) {
          event.preventDefault();
          const flipped = tile.classList.toggle('is-flipped');
          tile.setAttribute('aria-expanded', String(flipped));
        }
        if (event.key === 'Escape' && tile.classList.contains('is-flipped')) {
          tile.classList.remove('is-flipped');
          tile.setAttribute('aria-expanded','false');
        }
      });
    });
  };
  enhanceFlipTiles(document);
  if ('MutationObserver' in window) {
    const flipObserver = new MutationObserver(records => {
      records.forEach(record => record.addedNodes.forEach(node => {
        if (node.nodeType === 1) enhanceFlipTiles(node);
      }));
    });
    flipObserver.observe(document.body, { childList:true, subtree:true });
  }

})();
