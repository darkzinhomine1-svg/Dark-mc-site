(() => {
  'use strict';
  const toggle = document.querySelector('.menu-toggle');
  const menu = document.getElementById('mobile-nav');
  const mobile = window.matchMedia('(max-width: 680px)');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  function setMenu(open) {
    menu.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
  }
  toggle.addEventListener('click', () => setMenu(menu.hidden));
  menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !menu.hidden) { setMenu(false); toggle.focus(); }
  });
  document.addEventListener('click', e => {
    if (!menu.hidden && !menu.contains(e.target) && !toggle.contains(e.target)) setMenu(false);
  });
  mobile.addEventListener('change', e => { if (!e.matches) setMenu(false); });
  const toast = document.querySelector('.toast');
  const toastText = document.getElementById('toast-text');
  let toastTimeout;
  function notify(message, error = false) {
    clearTimeout(toastTimeout);
    toastText.textContent = message;
    toast.classList.toggle('error', error);
    toast.querySelector('img').hidden = error;
    toast.classList.add('visible');
    toastTimeout = setTimeout(() => toast.classList.remove('visible'), 3000);
  }
  async function copyText(value) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(value); return true;
      }
    } catch (_) {}
    const active = document.activeElement;
    const field = document.createElement('textarea');
    field.value = value;
    field.setAttribute('readonly', '');
    field.style.cssText = 'position:fixed;top:0;left:0;width:1px;height:1px;opacity:0;pointer-events:none';
    document.body.appendChild(field);
    field.select();
    field.setSelectionRange(0, value.length);
    let success = false;
    try { success = document.execCommand('copy'); } catch (_) {}
    field.remove();
    if (active && active.focus) active.focus({preventScroll:true});
    return success;
  }
  document.querySelectorAll('[data-copy]').forEach(btn => {
    btn.addEventListener('click', async () => {
      const value = btn.dataset.copy;
      if (await copyText(value)) {
        notify(btn.dataset.label + ' copiado!');
        const text = btn.querySelector('[data-button-text]');
        if (text) {
          if (!text.dataset.original) text.dataset.original = text.textContent;
          text.textContent = 'Copiado!';
          clearTimeout(btn._copyTimer);
          btn._copyTimer = setTimeout(() => text.textContent = text.dataset.original, 1700);
        }
      } else {
        notify('Não foi possível copiar. Selecione o endereço ou a porta na página.', true);
      }
    });
  });
  if ('IntersectionObserver' in window && !reduce.matches) {
    const elements = [...document.querySelectorAll('.reveal')];
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.remove('awaiting');
          observer.unobserve(entry.target);
        }
      });
    }, {threshold: 0.08});
    document.documentElement.classList.add('reveal-ready');
    elements.forEach(el => { el.classList.add('awaiting'); observer.observe(el); });
    // Fail open so no content can remain invisible if the observer is interrupted.
    setTimeout(() => elements.forEach(el => el.classList.remove('awaiting')), 4500);
  }
  const art = document.getElementById('hero-art');
  const pointerFine = window.matchMedia('(pointer: fine)');
  if (art && pointerFine.matches && !reduce.matches) {
    art.addEventListener('pointermove', e => {
      const rect = art.getBoundingClientRect();
      const x = (e.clientX - rect.left)/rect.width - .5;
      const y = (e.clientY - rect.top)/rect.height - .5;
      art.style.setProperty('--rx', (-y * 4) + 'deg');
      art.style.setProperty('--ry', (x * 4) + 'deg');
    });
    art.addEventListener('pointerleave', () => {
      art.style.setProperty('--rx', '0deg'); art.style.setProperty('--ry', '0deg');
    });
  }
  const links = [...document.querySelectorAll('.desktop-nav a')];
  function activeSection() {
    const y = window.scrollY + 150;
    let current = 'inicio';
    for (const id of ['inicio','conectar','duvidas']) {
      if (document.getElementById(id).offsetTop <= y) current = id;
    }
    links.forEach(link => link.classList.toggle('active', link.getAttribute('href') === '#' + current));
  }
  window.addEventListener('scroll', activeSection, {passive:true});
  window.addEventListener('resize', activeSection, {passive:true});
  activeSection();
  document.getElementById('year').textContent = new Date().getFullYear();
})();
