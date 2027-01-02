/* App views: runs the app inside its device on wide screens, swaps screenshots, opens the details sheet. */
(function () {
  'use strict';
  const $ = s => document.querySelector(s);
  const device = $('.device'), screen = $('.screen'), go = $('#play'), stop = $('#stop'), full = $('#full');
  const wide = matchMedia('(min-width: 1024px)');

  if (go && stop) {
    const fit = () => screen.style.setProperty('--fit', screen.clientWidth / device.dataset.w);
    const close = () => {
      if (stop.hidden) return;
      screen.querySelectorAll('iframe,.wait').forEach(e => e.remove()); // also stops sound and camera
      document.body.classList.remove('running');
      device.classList.remove('on');
      stop.hidden = true; go.hidden = false;
      go.focus({ preventScroll: true });
    };
    go.addEventListener('click', e => {
      // On a phone the link opens the app itself, which has the whole screen.
      if (!wide.matches || e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
      const wait = document.createElement('p'), icon = document.createElement('img'), frame = document.createElement('iframe');
      wait.className = 'wait';
      icon.src = device.dataset.icon; icon.alt = '';
      wait.append(icon, `Opening ${device.dataset.name}`);
      frame.title = `${device.dataset.name}, running on this page`;
      frame.allow = `autoplay; clipboard-write; fullscreen${device.dataset.allow ? '; ' + device.dataset.allow : ''}`;
      frame.addEventListener('load', () => { frame.classList.add('ready'); wait.remove(); frame.focus(); });
      frame.src = go.href;
      screen.append(wait, frame);
      document.body.classList.add('running');
      device.classList.add('on');
      go.hidden = true; stop.hidden = false;
      stop.focus({ preventScroll: true });
      fit();
    });
    stop.addEventListener('click', close);
    addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
    addEventListener('resize', fit);
    wide.addEventListener('change', close);
  }

  const thumbs = document.querySelectorAll('.thumbs button');
  thumbs.forEach(b => b.addEventListener('click', () => {
    const img = screen.querySelector('img');
    img.src = b.dataset.src; img.alt = b.getAttribute('aria-label');
    thumbs.forEach(t => t.setAttribute('aria-pressed', t === b));
  }));

  const sheet = $('#facts'), more = $('#more');
  const show = on => {
    sheet.classList.toggle('open', on);
    more.setAttribute('aria-expanded', on);
    document.querySelectorAll('.top,.say,.show,.acts').forEach(e => { e.inert = on; });
    (on ? sheet.querySelector('.shut') : more).focus({ preventScroll: true });
  };
  more.addEventListener('click', () => show(true));
  sheet.querySelector('.shut').addEventListener('click', () => show(false));
  addEventListener('keydown', e => { if (e.key === 'Escape' && sheet.classList.contains('open')) show(false); });
  addEventListener('click', e => { if (sheet.classList.contains('open') && !sheet.contains(e.target) && e.target !== more) show(false); });
  wide.addEventListener('change', () => { if (sheet.classList.contains('open')) show(false); });
})();
