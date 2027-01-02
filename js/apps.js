/* App views: runs the app inside its device on wide screens, swaps screenshots, opens the details sheet. */
(function () {
  'use strict';
  const $ = s => document.querySelector(s);
  const device = $('.device'), screen = $('.screen'), go = $('#play'), stop = $('#stop'), full = $('#full');
  const wide = matchMedia('(min-width: 1024px)');

  /* While the app runs the address is /apps/<id>/play/ (or /open/); the view itself is /apps/<id>/. */
  if (go && stop) {
    const { view, run, title, runTitle } = document.body.dataset, { app, name, icon, allow, w } = device.dataset;
    const here = () => location.pathname === run;
    const fit = () => screen.style.setProperty('--fit', screen.clientWidth / w);
    const close = () => {
      document.title = title;
      if (stop.hidden) return;
      screen.querySelectorAll('iframe,.wait').forEach(e => e.remove()); // also stops sound and camera
      document.body.classList.remove('running');
      device.classList.remove('on');
      stop.hidden = true; go.hidden = false;
      go.focus({ preventScroll: true });
    };
    const load = box => {
      const wait = document.createElement('p'), img = document.createElement('img'), frame = document.createElement('iframe');
      wait.className = 'wait';
      img.src = icon; img.alt = '';
      wait.append(img, `Opening ${name}`);
      frame.title = `${name}, running on this page`;
      frame.allow = `autoplay; clipboard-write; fullscreen${allow ? '; ' + allow : ''}`;
      frame.addEventListener('load', () => { frame.classList.add('ready'); wait.remove(); });
      frame.src = app;
      box.append(wait, frame);
      document.title = runTitle;
    };
    const start = () => {
      if (!stop.hidden) return;
      load(screen);
      document.body.classList.add('running');
      device.classList.add('on');
      go.hidden = true; stop.hidden = false;
      stop.focus({ preventScroll: true });
      fit();
    };
    if (here() && !wide.matches) {
      // A phone gives the whole screen to the app. Apps with sign-in open at their own address.
      if ('login' in device.dataset) location.replace(app);
      else {
        const box = document.createElement('div');
        box.className = 'whole';
        [...document.body.children].forEach(e => { e.inert = true; });
        document.body.append(box);
        load(box);
      }
      return;
    }
    if (here()) start();
    const leave = () => { close(); if (here()) history.replaceState(null, '', view); };
    go.addEventListener('click', e => {
      if (!wide.matches || e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
      if (!here()) history.pushState(null, '', run);
      start();
    });
    stop.addEventListener('click', leave);
    addEventListener('popstate', () => { if (here()) start(); else close(); });
    addEventListener('keydown', e => { if (e.key === 'Escape') leave(); });
    addEventListener('resize', fit);
    wide.addEventListener('change', leave);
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
