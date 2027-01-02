// Writes /apps/<id>/index.html for every app in apps-data.mjs.
// The home page has its own list in /data/projects.json: add new apps there too.
// Run: node tools/build-apps.mjs
import { mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { apps } from './apps-data.mjs';
import { motif } from './motifs.mjs';
const root = fileURLToPath(new URL('..', import.meta.url)), V = 2;
const weight = { 'fredoka': 700, 'baloo-2': 800, 'unbounded': 700, 'sora': 800, 'bricolage-grotesque': 800, 'syne': 800, 'big-shoulders-display': 800, 'space-grotesk': 700, 'rajdhani': 700, 'chakra-petch': 700, 'orbitron': 800 };
const e = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const mark = '<svg class="mark" viewBox="0 0 100 100" aria-hidden="true"><rect width="100" height="100" rx="22" fill="#6d28d9"/><circle cx="50" cy="50" r="26" fill="none" stroke="#fff" stroke-width="8.5"/><path d="M40 64 60 36" stroke="#fff" stroke-width="8.5" stroke-linecap="round"/></svg>';
const ic = d => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
const I = { prev: ic('M15 5l-7 7 7 7'), next: ic('M9 5l7 7-7 7'), x: ic('M6 6l12 12M18 6L6 18'), down: ic('M12 4v11M7 11l5 5 5-5M5 20h14'), play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3.5v17a1 1 0 0 0 1.5.9l14-8.5a1 1 0 0 0 0-1.8l-14-8.5A1 1 0 0 0 6 3.5z" fill="currentColor"/></svg>' };

const shotNames = { lluvia: ['Home screen', 'App drawer', 'Colour settings'], drycam: ['First steps', 'Activity profiles'], doblr: ['Planning a route', 'Driving it', 'At night'], 'rift-runner': ['In the rift', 'An obstacle ahead', 'Main menu'], drivemind: ['Recording a trip', 'Directions'] };

apps.forEach((a, i) => {
  const prev = apps[(i + apps.length - 1) % apps.length], next = apps[(i + 1) % apps.length];
  const [lw, lh] = a.screen || [390, 810], w = weight[a.font] || 400, play = a.group === 'play';
  const url = `https://oryxen.cloud/apps/${a.id}/`, desc = `${a.line} ${a.text}`;
  const shot = n => `/assets/views/${a.id}${n ? '-' + (n + 1) : ''}.webp`;
  const mail = s => `mailto:support@oryxen.cloud?subject=${encodeURIComponent(s)}`;
  const tall = existsSync(`${root}assets/views/${a.id}-tall.webp`), acts = [];
  if (a.info) acts.push(`<a class="btn btn--go" href="${mail('Access to Bot')}">Ask for access</a>`, `<a class="btn" href="${a.path}">See how it works</a>`);
  else if (a.alone) acts.push(`<a class="btn btn--go" href="${a.path}">Open ${a.name}</a>`);
  else if (a.path) acts.push(`<a class="btn btn--go" id="play" href="/apps/${a.id}/${play ? 'play' : 'open'}/">${play ? I.play + 'Play' : 'Open'} here</a>`, `<button type="button" class="btn btn--go" id="stop" hidden>${I.x}Close</button>`, `<a class="btn btn--full" id="full" href="${a.path}">Full screen</a>`);
  if (a.apk) acts.push(a.apk.url ? `<a class="btn btn--go" href="${a.apk.url}" rel="noopener">${I.down}Download for Android</a>` : `<a class="btn btn--go" href="${mail(`${a.name} for Android`)}">Ask for the app</a>`);
  if (a.try) acts.push(`<a class="btn" href="${a.try[0]}">${a.try[1]}</a>`);
  acts.push('<button type="button" class="btn more" id="more" aria-expanded="false" aria-controls="facts">Details</button>');
  const facts = [...(a.apk ? [['Android', `Version ${a.apk.version}, ${a.apk.size}. ${a.apk.android}.`]] : []), ...a.facts];
  const shots = a.shots ? `<div class="thumbs" role="group" aria-label="Screenshots">${shotNames[a.id].map((n, k) => `<button type="button" data-src="${shot(k)}" aria-label="${n}" aria-pressed="${!k}"><img src="${shot(k)}" alt="" loading="lazy"></button>`).join('')}</div>` : '';
  const ld = { '@context': 'https://schema.org', '@type': 'SoftwareApplication', name: a.name, url, description: desc, applicationCategory: play ? 'GameApplication' : 'UtilitiesApplication', operatingSystem: a.apk ? 'Android' : 'Web', ...(a.info ? {} : { offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR' } }), author: { '@type': 'Organization', name: 'Oryxen Labs', url: 'https://oryxen.cloud' } };
  const title = `${a.name}: ${e(a.line.replace(/\.$/, ''))} | Oryxen Labs`, runTitle = `${play ? 'Playing' : 'Using'} ${a.name} | Oryxen Labs`;
  const verb = play ? 'play' : 'open', runs = a.path && !a.info && !a.alone;
  const page = running => `<!DOCTYPE html>
<!-- Made by tools/build-apps.mjs. Change tools/apps-data.mjs and run it again. -->
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>${running ? runTitle : title}</title>
  <meta name="description" content="${e(desc)}">
  <link rel="canonical" href="${url}">
  <meta property="og:title" content="${a.name} by Oryxen Labs">
  <meta property="og:description" content="${e(desc)}">
  <meta property="og:type" content="website">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="https://oryxen.cloud/assets/og/view-${a.id}.jpg">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="referrer" content="strict-origin-when-cross-origin">
  <meta name="theme-color" content="${a.c[0]}">
  <link rel="icon" href="/assets/icons/${a.id}.webp" type="image/webp">
  <link rel="stylesheet" href="/css/apps.css?v=${V}">
  <style>${a.font ? `@font-face{font-family:"${a.font}";src:url(/assets/fonts/${a.font}.woff2) format("woff2");font-weight:${w};font-display:swap}` : ''}:root{--bg:${a.c[0]};--ink:${a.c[1]};--go:${a.c[2]};--on-go:${a.c[3]};--type:"${a.font || 'Funnel Display'}";--wt:${a.font ? w : 800};--k:${a.size};--km:${a.small || a.size}}</style>
  <script>document.documentElement.classList.add('js')</script>
  <script type="application/ld+json">${JSON.stringify(ld)}</script>
</head>
<body class="${a.stage}"${runs ? ` data-view="/apps/${a.id}/" data-run="/apps/${a.id}/${verb}/" data-title="${title}" data-run-title="${runTitle}"` : ''}>
  ${motif(a.id)}
  <a class="skip" href="#main">Skip to content</a>
  <header class="top">
    <a href="/#apps">${mark}All apps</a>
    <nav aria-label="Other apps">
      <a href="/apps/${prev.id}/" aria-label="Previous: ${prev.name}" title="${prev.name}">${I.prev}</a>
      <a href="/apps/${next.id}/" aria-label="Next: ${next.name}" title="${next.name}">${I.next}</a>
    </nav>
  </header>
  <main id="main" tabindex="-1">
    <div class="copy">
      <div class="say">
        <h1>${a.name}</h1>
        <p class="line">${a.line}${a.status === 'Live' ? '' : ` <span class="state">${a.status}</span>`}</p>
        <p class="text">${a.text}</p>
      </div>
      <div class="do">
        <div class="acts${acts.length > 2 && !acts[1].includes('id="stop"') ? ' three' : ''}">${acts.join('')}</div>
        <section class="facts" id="facts" aria-labelledby="facts-h">
          <h2 id="facts-h">About ${a.name}</h2>
          <button type="button" class="shut" aria-label="Close details">${I.x}</button>
          <dl>${facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
          <p><a href="${a.privacy || '/privacy.html'}">Privacy policy</a> · <a href="${mail(`Help with ${a.name}`)}">Support</a></p>
        </section>
      </div>
    </div>
    <div class="show">
      <div class="device${tall ? ' tall' : ''}" style="--lw:${lw};--lh:${lh}" data-w="${lw}" data-name="${a.name}"${runs ? ` data-app="${a.path}"` : ''}${a.login ? ' data-login' : ''} data-icon="/assets/icons/${a.id}.webp"${a.allow ? ` data-allow="${a.allow}"` : ''}>
        <div class="screen"><picture>${tall ? `<source media="(max-width:1023px)" srcset="/assets/views/${a.id}-tall.webp">` : ''}<img src="${shot(0)}" alt="${a.shots ? shotNames[a.id][0] : `${a.name} on screen`}" width="${lw}" height="${lh}"></picture></div>
      </div>${shots}
    </div>
  </main>
  <nav class="dock" aria-label="All the apps">
    <ul>${apps.map(b => `<li><a href="/apps/${b.id}/"${b === a ? ' aria-current="page"' : ''}><img src="/assets/icons/${b.id}.webp" alt="" width="40" height="40"><span>${b.name}</span></a></li>`).join('')}</ul>
  </nav>
  <script src="/js/apps.js?v=${V}" defer></script>
</body>
</html>
`;
  mkdirSync(`${root}apps/${a.id}`, { recursive: true });
  writeFileSync(`${root}apps/${a.id}/index.html`, page(false));
  if (runs) {
    mkdirSync(`${root}apps/${a.id}/${verb}`, { recursive: true });
    writeFileSync(`${root}apps/${a.id}/${verb}/index.html`, page(true));
  }
  for (const f of [`assets/icons/${a.id}.webp`, `assets/og/view-${a.id}.jpg`, ...(a.font ? [`assets/fonts/${a.font}.woff2`] : []), ...Array.from({ length: a.shots || 1 }, (_, k) => shot(k).slice(1))]) if (!existsSync(root + f)) console.warn('missing', f);
});
writeFileSync(`${root}apps/index.html`, '<!DOCTYPE html><html lang="en"><meta charset="UTF-8"><meta name="robots" content="noindex"><title>Oryxen Labs apps</title><meta http-equiv="refresh" content="0;url=/#apps"><a href="/#apps">See all the apps</a></html>\n');
console.log(apps.length, 'views');
