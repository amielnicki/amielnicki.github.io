// Animaciones de entrada, videos, filtros y menú mobile.
{
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Títulos: cada letra aparece desenfocada y se enfoca (como en Framer)
  document.querySelectorAll('.split').forEach(el => {
    const text = el.textContent;
    el.setAttribute('aria-label', text);
    el.textContent = '';
    let i = 0;
    for (const word of text.split(/(\s+)/)) {
      if (/^\s+$/.test(word)) { el.appendChild(document.createTextNode(' ')); continue; }
      const w = document.createElement('span');
      w.style.display = 'inline-block';
      w.style.whiteSpace = 'nowrap';
      w.setAttribute('aria-hidden', 'true');
      for (const ch of word) {
        const s = document.createElement('span');
        s.className = 'ch';
        s.textContent = ch;
        s.style.transitionDelay = (i++ * 0.03) + 's';
        w.appendChild(s);
      }
      el.appendChild(w);
    }
  });

  // Listas que aparecen de a un ítem
  document.querySelectorAll('.stagger').forEach(ul => {
    [...ul.children].forEach((li, i) => { li.style.transitionDelay = (i * 0.12) + 's'; });
  });

  const show = el => el.classList.add('in');
  if (reduce || !('IntersectionObserver' in window)) {
    document.querySelectorAll('.split,.fade,.stagger').forEach(show);
  } else {
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => { if (en.isIntersecting) { show(en.target); io.unobserve(en.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -5% 0px' });
    document.querySelectorAll('.split,.fade,.stagger').forEach(el => io.observe(el));
  }

  // Videos: se reproducen solo cuando están en pantalla
  const vids = document.querySelectorAll('video');
  if ('IntersectionObserver' in window) {
    const vio = new IntersectionObserver(entries => {
      entries.forEach(en => {
        const v = en.target;
        if (en.isIntersecting) { const p = v.play(); if (p && p.catch) p.catch(() => {}); }
        else v.pause();
      });
    }, { threshold: 0.01 });
    vids.forEach(v => vio.observe(v));
  }

  // Fotos que aparecen siguiendo el mouse (como el componente de Framer:
  // 5 fotos en orden, una cada ~163px de recorrido, visibles medio segundo)
  const desk = window.matchMedia('(min-width: 1200px) and (hover: hover)');
  document.querySelectorAll('[data-trail]').forEach(box => {
    const imgs = box.dataset.trail.split(',');
    let layer = null, last = null, idx = 0, loaded = false;
    box.addEventListener('pointermove', ev => {
      if (reduce || !desk.matches) return;
      if (!loaded) { imgs.forEach(u => { const i = new Image(); i.src = u; }); loaded = true; }
      if (!layer) { layer = document.createElement('div'); layer.className = 'trail-layer'; box.appendChild(layer); }
      const r = box.getBoundingClientRect();
      const x = ev.clientX - r.left, y = ev.clientY - r.top;
      if (last && Math.hypot(x - last.x, y - last.y) <= 163.4) return;
      last = { x, y };
      const d = document.createElement('div');
      d.className = 'trail-img';
      d.style.left = (x - 100) + 'px';
      d.style.top = (y - 125) + 'px';
      d.style.backgroundImage = 'url("' + imgs[idx] + '")';
      idx = (idx + 1) % imgs.length;
      layer.appendChild(d);
      requestAnimationFrame(() => requestAnimationFrame(() => d.classList.add('on')));
      setTimeout(() => d.classList.remove('on'), 500);
      setTimeout(() => d.remove(), 1400);
    });
    box.addEventListener('pointerleave', () => { last = null; });
  });

  // Filtros de /proyectos
  const filters = document.querySelector('.filters');
  if (filters) {
    const cards = document.querySelectorAll('.filtered .card');
    filters.addEventListener('click', ev => {
      const b = ev.target.closest('button');
      if (!b) return;
      filters.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
      const f = b.dataset.f;
      cards.forEach(c => {
        const ok = f === 'all' || c.dataset.roles.split(' ').includes(f);
        c.classList.toggle('hide', !ok);
        if (ok) c.classList.add('in');
      });
    });
  }

  // Menú mobile
  const btn = document.querySelector('.menu-btn');
  const menu = document.querySelector('.mobile-menu');
  if (btn && menu) {
    btn.addEventListener('click', () => {
      const open = menu.hidden;
      menu.hidden = !open;
      btn.setAttribute('aria-expanded', String(open));
      btn.textContent = open ? btn.dataset.close : btn.dataset.open;
      document.body.style.overflow = open ? 'hidden' : '';
    });
  }
}
