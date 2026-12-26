/* Theme buttons, cursor glow and aurora */
(() => {
  const names = ['red', 'gold', 'neon'];
  const make = (tag, id) => {
    const el = document.createElement(tag);
    if (id) el.id = id;
    return document.body.appendChild(el);
  };
  const bar = make('div', 'themes');
  bar.setAttribute('role', 'group');
  bar.setAttribute('aria-label', 'Theme');
  const apply = name => {
    document.querySelectorAll('[data-t]').forEach(s => s.media = s.dataset.t === name ? 'all' : 'not all');
    document.documentElement.dataset.th = name;
    bar.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.s === name));
    try { localStorage.setItem('theme', name); } catch (e) {}
  };
  names.forEach(name => {
    const b = document.createElement('button');
    b.type = 'button';
    b.dataset.s = name;
    b.textContent = name[0].toUpperCase() + name.slice(1);
    b.onclick = () => document.startViewTransition ? document.startViewTransition(() => apply(name)) : apply(name);
    bar.append(b);
  });
  let saved;
  try { saved = localStorage.getItem('theme'); } catch (e) {}
  apply(names.includes(saved) ? saved : 'neon');

  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  make('div', 'aurora').setAttribute('aria-hidden', 'true');
  if (matchMedia('(pointer:fine)').matches) {
    const glow = make('div', 'glow');
    glow.setAttribute('aria-hidden', 'true');
    addEventListener('pointermove', e => glow.style.transform = `translate(${e.clientX}px,${e.clientY}px)`, { passive: true });
  }
})();
