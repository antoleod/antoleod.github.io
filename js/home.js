/* Home page: the phone that runs the apps, the app list from /data, and the small buttons. */
(function () {
  'use strict';
  const $ = s => document.querySelector(s);
  const quiet = matchMedia('(prefers-reduced-motion: reduce)');

  /* ── Light and dark, shared with the other pages ── */
  $('#mode').addEventListener('click', () => {
    const root = document.documentElement;
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    try { localStorage.setItem('oryxen-theme', next); } catch (_) { /* the choice lasts for this visit */ }
  });

  /* ── Clock on the phone ── */
  const clock = $('#clock');
  function tick() {
    const now = new Date();
    const time = document.createElement('b');
    time.textContent = now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
    clock.replaceChildren(time, now.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }));
    setTimeout(tick, 60000 - now % 60000);
  }
  tick();

  /* ── Phone theme: changes the wallpaper and the colours around the phone ── */
  const hero = $('#hero'), wall = $('#wall');
  function paint(look) {
    wall.src = `themes/img/${look}/fondo-inicio.webp`;
    hero.dataset.look = look;
    $('meta[name="theme-color"]').content = getComputedStyle(hero).getPropertyValue('--sky').trim();
  }
  $('#looks').addEventListener('change', e => paint(e.target.value));
  // Browsers restore the last choice after "back" or a reload.
  addEventListener('pageshow', () => paint($('#looks input:checked').value));

  /* ── Apps run inside the phone on wide screens. On a real phone the link opens the app itself. ── */
  const wide = matchMedia('(min-width: 861px)');
  const board = $('#springboard'), app = $('#app'), running = $('#running'), looks = $('#looks');
  let opener = null;

  function fit() { app.style.setProperty('--fit', app.clientWidth / 390); }

  const slug = link => link.pathname.split('/')[2];
  const byHash = () => [...board.querySelectorAll('a')].find(a => slug(a) === location.hash.slice(1));

  function open(link) {
    opener = link;
    const name = link.dataset.app;
    const wait = document.createElement('p');
    const icon = link.querySelector('img').cloneNode();
    wait.append(icon, `Opening ${name}`);
    const frame = document.createElement('iframe');
    frame.title = `${name}, running on the phone`;
    frame.allow = 'autoplay; clipboard-write; fullscreen';
    frame.addEventListener('load', () => frame.classList.add('ready'));
    frame.src = link.dataset.src;
    app.replaceChildren(wait, frame);
    app.hidden = false;
    board.inert = true;
    fit();
    if (!quiet.matches) {
      const a = link.querySelector('img').getBoundingClientRect(), b = app.getBoundingClientRect();
      app.style.transformOrigin = `${a.x + a.width / 2 - b.x}px ${a.y + a.height / 2 - b.y}px`;
      app.animate([{ transform: 'scale(.15)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 260, easing: 'cubic-bezier(.16,1,.3,1)' });
    }
    $('#running-name').textContent = name;
    $('#go-full').href = link.dataset.src;
    history.replaceState(null, '', `#${slug(link)}`); // oryxen.cloud/#letriq while LETRIQ is open
    looks.hidden = true;
    running.hidden = false;
    $('#go-home').focus({ preventScroll: true });
  }

  function close() {
    if (app.hidden) return;
    app.replaceChildren(); // removes the iframe, which also stops its sound
    app.hidden = true;
    history.replaceState(null, '', location.pathname);
    board.inert = false;
    running.hidden = true;
    looks.hidden = false;
    opener?.focus({ preventScroll: true });
  }

  board.addEventListener('click', e => {
    const link = e.target.closest('a');
    if (!link || !wide.matches || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    open(link);
  });
  $('#go-home').addEventListener('click', close);
  addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  addEventListener('resize', fit);
  wide.addEventListener('change', close);
  if (wide.matches && byHash()) open(byHash());

  /* ── Addresses used before January 2027 ── */
  const moved = { '#products': '#apps', '#work': '#themes', '#process': '#start-a-project' }[location.hash];
  if (moved) location.replace(moved);

  /* ── Copy the email address ── */
  $('#copy-email').addEventListener('click', async e => {
    const b = e.currentTarget, address = b.dataset.email;
    try {
      await navigator.clipboard.writeText(address);
      b.textContent = 'Address copied';
      setTimeout(() => { b.textContent = address; }, 2000);
    } catch (_) {
      location.href = `mailto:${address}`;
    }
  });

  /* ── App list, from the file that /admin edits ── */
  const el = (tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text) e.textContent = text;
    return e;
  };
  function card(p) {
    const li = el('li', p.wide ? 'wide' : '');
    const a = el(p.url ? 'a' : 'div');
    if (p.url) a.href = p.url;
    if (p.shot) {
      const shot = el('span', 'apps__shot'), img = el('img');
      img.alt = '';
      img.loading = 'lazy';
      img.src = p.shot;
      shot.append(img);
      a.append(shot);
    }
    const name = el('span', 'apps__name');
    name.append(el('b', '', p.title));
    if (p.status && p.status !== 'Live') name.append(el('small', '', p.status));
    a.append(name, el('span', 'apps__desc', p.description));
    li.append(a);
    return li;
  }
  const play = $('#apps-play'), tools = $('#apps-tools'), android = $('#apps-android');
  fetch('data/projects.json?v=10').then(r => {
    if (!r.ok) throw new Error(`projects.json: ${r.status}`);
    return r.json();
  }).then(({ products }) => {
    // Themes have their own section further down.
    products.filter(p => p.id !== 'themes').forEach(p => ({ play, android }[p.group] || tools).append(card(p)));
  }).catch(err => {
    console.error(err);
    play.append(el('li', 'wide', 'The app list did not load. Refresh the page, or use the links at the bottom.'));
  });
})();
