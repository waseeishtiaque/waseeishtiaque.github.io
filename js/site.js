// Builds every page from content.js: the top bar, the full-screen menu, the page itself and the footer.
// Each HTML file only says which page it is, with <body data-page="...">.
import * as C from './content.js';

// ---------- small helpers ----------
// Text is always added as plain text, never as HTML, so nothing in the content can run as code.
function el(tag, attrs = {}, ...kids) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) if (v !== undefined && v !== null && v !== false) n.setAttribute(k, v);
  for (const kid of kids.flat()) {
    if (kid === undefined || kid === null || kid === false) continue;
    n.append(kid instanceof Node ? kid : document.createTextNode(String(kid)));
  }
  return n;
}
const isExternal = (url) => /^(https?:|mailto:)/.test(url);
const link = (label, url, cls) =>
  el('a', { href: url, class: cls, target: /^https?:/.test(url) ? '_blank' : null, rel: /^https?:/.test(url) ? 'noopener noreferrer' : null }, label);
const svgEl = (tag, attrs = {}) => {
  const n = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  return n;
};

const page = document.body.dataset.page;
const projectId = document.body.dataset.project;

// ---------- the menu ----------
const MENU = [
  { label: 'Home', href: '/', key: 'home', note: 'Start here' },
  { label: 'Projects', href: '/projects/', key: 'projects', note: 'Thesis, payments, subnets, stocks, bank, football' },
  { label: 'Experience', href: '/experience/', key: 'experience', note: 'Teaching, a startup, debate coaching' },
  { label: 'About', href: '/about/', key: 'about', note: 'Study, skills, languages' },
  { label: 'Contact', href: '/contact/', key: 'contact', note: 'Email, LinkedIn, GitHub, Facebook' },
];

// Small wireframe drawings, one per menu item (simple lines, the accent part in orange)
function drawing(key) {
  const s = svgEl('svg', { viewBox: '0 0 240 170', fill: 'none', 'aria-hidden': 'true' });
  const P = (d, acc) => s.append(svgEl('path', { d, stroke: acc ? '#E4572E' : '#EDEDE6', 'stroke-opacity': acc ? '1' : '0.6', 'stroke-width': '1' }));
  if (key === 'home') {
    P('M60 95 L120 60 L180 95 L120 130 Z'); P('M60 95 L60 115 L120 150 L120 130'); P('M180 95 L180 115 L120 150');
    P('M95 80 L120 66 L145 80 L120 94 Z', true);
  } else if (key === 'projects') {
    P('M40 120 L120 80 L200 120 L120 160 Z');
    [0, 1, 2, 3].forEach((k) => {
      const x = 70 + k * 28, y = 118 - k * 14, h = 20 + k * 18;
      P(`M${x} ${y} L${x + 12} ${y - 6} L${x + 24} ${y} L${x + 12} ${y + 6} Z`, k === 3);
      P(`M${x} ${y} L${x} ${y - h} L${x + 12} ${y - h - 6} L${x + 24} ${y - h} L${x + 24} ${y}`);
      P(`M${x} ${y - h} L${x + 12} ${y - h + 6} L${x + 24} ${y - h}`);
      P(`M${x + 12} ${y - h + 6} L${x + 12} ${y + 6}`);
    });
  } else if (key === 'experience') {
    P('M70 85 L120 60 L170 85 L170 130 L120 155 L70 130 Z'); P('M70 85 L120 110 L170 85'); P('M120 110 L120 155');
    P('M100 72 L100 62 L120 52 L140 62 L140 72', true);
  } else if (key === 'about') {
    s.append(svgEl('circle', { cx: 120, cy: 70, r: 20, stroke: '#EDEDE6', 'stroke-opacity': '0.6' }));
    P('M80 140 C80 110 160 110 160 140'); P('M60 140 L180 140', true);
  } else {
    P('M60 90 L120 60 L180 90 L120 120 Z'); P('M60 90 L60 120 L120 150 L180 120 L180 90'); P('M60 90 L120 125 L180 90', true);
  }
  return s;
}

function buildChrome() {
  const current = page === 'project' ? 'projects' : page;
  const toggle = el('button', { class: 'menu-btn', type: 'button', 'aria-expanded': 'false', 'aria-controls': 'menu' }, 'Menu');
  const header = el('header', { class: 'top' },
    el('a', { href: '/', class: 'brand' }, C.person.shortName),
    toggle,
  );

  const side = el('div', { class: 'menu-side' });
  const sideLabel = el('div', { class: 'menu-label' });
  const sideArt = el('div', { class: 'menu-art' });
  side.append(sideLabel, sideArt, el('div', { class: 'menu-label' }, link(C.contact.links[0].value, C.contact.links[0].url)));
  const show = (m) => {
    sideLabel.replaceChildren(el('b', {}, m.label), m.note);
    sideArt.replaceChildren(drawing(m.key));
    items.forEach((a) => a.classList.toggle('on', a.dataset.key === m.key));
  };
  const items = MENU.map((m) => {
    const a = el('a', { href: m.href, 'data-key': m.key, 'aria-current': m.key === current ? 'page' : null }, el('span', { class: 'slash', 'aria-hidden': 'true' }, '/'), m.label);
    a.addEventListener('mouseenter', () => show(m));
    a.addEventListener('focus', () => show(m));
    return a;
  });
  const menu = el('div', { class: 'menu', id: 'menu', 'aria-hidden': 'true' },
    el('nav', { 'aria-label': 'Pages' }, el('ul', {}, items.map((a) => el('li', {}, a)))),
    side,
    el('p', { class: 'menu-foot' }, C.person.location),
  );
  show(MENU.find((m) => m.key === current) || MENU[0]);

  const setOpen = (open) => {
    document.body.classList.toggle('menu-open', open);
    menu.setAttribute('aria-hidden', String(!open));
    toggle.setAttribute('aria-expanded', String(open));
    toggle.textContent = open ? 'Close' : 'Menu';
    if (open) items[0].focus({ preventScroll: true });
    else show(MENU.find((m) => m.key === current) || MENU[0]);
  };
  toggle.addEventListener('click', () => setOpen(!document.body.classList.contains('menu-open')));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && document.body.classList.contains('menu-open')) { setOpen(false); toggle.focus(); } });

  const footer = el('footer', { class: 'foot' },
    el('span', {}, `${C.person.name}. ${C.person.location}.`),
    el('span', { class: 'foot-links' }, C.contact.links.map((l) => link(l.label, l.url))),
  );
  document.body.prepend(header, menu);
  document.body.append(footer);
}

// ---------- pieces used on several pages ----------
const projectHref = (p) => `/projects/${p.id}/`;

function projectCard(p) {
  return el('a', { class: 'card', href: projectHref(p) },
    el('div', { class: 'card-art', 'aria-hidden': 'true' }, miniChart(p.id)),
    el('div', { class: 'card-body' },
      p.status ? el('span', { class: 'pill' }, p.status) : null,
      el('h3', {}, p.title),
      el('p', {}, p.short),
      el('span', { class: 'card-tools' }, p.tools.slice(0, 3).join(', ')),
    ),
  );
}

// a small, different bar pattern for each project card
function miniChart(id) {
  const sets = { thesis: [30, 45, 40, 62, 80], payments: [25, 38, 52, 66, 90], subnet: [50, 50, 90, 90, 50], stocks: [60, 42, 70, 52, 84], bank: [88, 40, 55, 30, 46], football: [70, 50, 64, 42, 76] };
  // set with .style (not a style attribute), which the page's security rules allow
  return (sets[id] || sets.thesis).map((h) => { const s = el('s'); s.style.height = `${h}%`; return s; });
}

function sectionHead(title, intro) {
  return el('div', { class: 'section-head' }, el('h2', {}, title), intro ? el('p', {}, intro) : null);
}

// ---------- the pages ----------
function homePage(main) {
  const p = C.person;
  main.append(
    el('section', { class: 'hero' },
      el('div', { class: 'hero-text' },
        el('h1', {}, el('span', {}, p.headline[0]), el('span', { class: 'dim' }, p.headline[1])),
        el('p', { class: 'hero-sub' }, `${p.name}. ${p.intro}`),
        el('div', { class: 'actions' },
          el('a', { class: 'btn primary', href: '/projects/' }, 'See my projects'),
          el('a', { class: 'btn', href: '/contact/' }, 'Get in touch'),
        ),
      ),
      el('div', { class: 'hero-art' },
        el('canvas', { id: 'hero-canvas', role: 'img', 'aria-label': 'A 3D chart where flowing dots spell Wasee, turning slowly' }),
        el('span', { class: 'hint' }, 'Drag to spin'),
      ),
      el('div', { class: 'hero-foot' }, el('span', {}, `${p.location}. ${p.graduation}.`)),
    ),
    el('section', { class: 'block' },
      sectionHead('Selected projects'),
      el('div', { class: 'cards four' }, C.featured.map((id) => C.projects.find((x) => x.id === id)).filter(Boolean).map(projectCard)),
      el('a', { class: 'more-link', href: '/projects/' }, 'All projects'),
    ),
    el('section', { class: 'block split' },
      el('div', {}, el('h2', {}, C.story.title)),
      el('div', {}, C.story.text.map((t) => el('p', { class: 'body' }, t)), el('a', { class: 'more-link', href: '/about/' }, 'More about me')),
    ),
    contactBand(),
  );
}

function contactBand() {
  return el('section', { class: 'block band' },
    el('h2', {}, 'Have a role in mind?'),
    el('p', { class: 'body' }, C.contact.text),
    el('div', { class: 'actions' }, el('a', { class: 'btn primary', href: C.contact.links[0].url }, 'Email me'), el('a', { class: 'btn', href: '/contact/' }, 'All contact details')),
  );
}

function projectsPage(main) {
  main.append(
    el('section', { class: 'page-head' }, el('h1', {}, 'Projects'), el('p', { class: 'lead' }, 'Research, data tools and apps. Each one opens into its own page.')),
    el('section', { class: 'block' }, el('div', { class: 'cards' }, C.projects.map(projectCard))),
    el('section', { class: 'block' },
      sectionHead('Smaller things'),
      el('ul', { class: 'rows' }, C.moreWork.map((m) => el('li', {}, el('strong', {}, m.title), el('p', {}, m.text)))),
    ),
  );
}

function projectPage(main) {
  const i = C.projects.findIndex((x) => x.id === projectId);
  const p = C.projects[i];
  if (!p) { notFound(main); return; }
  document.title = `${p.title} | ${C.person.name}`;
  const next = C.projects[(i + 1) % C.projects.length];
  main.append(
    el('section', { class: 'project-hero' },
      el('div', {},
        el('p', { class: 'crumb' }, el('a', { href: '/projects/' }, 'Projects'), el('span', { class: 'slash' }, ' / '), p.title),
        p.status ? el('span', { class: 'pill' }, p.status) : null,
        el('h1', {}, p.question),
        el('p', { class: 'lead' }, p.about),
        p.highlight ? el('p', { class: 'note' }, p.highlight) : null,
        p.links.length ? el('div', { class: 'actions' }, p.links.map((l, k) => link(l.label, l.url, k === 0 ? 'btn primary' : 'btn'))) : null,
      ),
      el('div', { class: 'project-art' },
        el('canvas', { id: 'object-canvas', 'data-object': p.object, role: 'img', 'aria-label': `A 3D object for this project, turning slowly` }),
        el('span', { class: 'hint' }, 'Drag to turn'),
      ),
    ),
    el('section', { class: 'meta' }, p.meta.map(([k, v]) => el('div', {}, k, el('b', {}, v)))),
    el('section', { class: 'stats' }, p.stats.map(([v, label, acc]) => el('div', { class: 'stat' }, el('b', { class: acc ? 'acc' : null }, v), el('span', {}, label)))),
    p.calculator ? calculatorBox() : null,
    el('section', { class: 'block two' },
      el('div', {}, el('h2', {}, 'What I did'), el('ol', { class: 'steps' }, p.points.map((t) => el('li', {}, t)))),
      el('div', {},
        el('h2', {}, 'What I found'),
        el('p', { class: 'body' }, p.found),
        p.chart === 'twoLines' ? twoLines() : null,
        el('h2', { class: 'gap' }, 'Skills'),
        el('ul', { class: 'chips' }, p.tools.map((t) => el('li', {}, t))),
      ),
    ),
    p.images.length ? el('section', { class: 'block shots' }, p.images.map((im) => el('figure', {}, el('img', { src: im.src, alt: im.alt, loading: 'lazy' }), el('figcaption', {}, im.alt)))) : null,
    el('section', { class: 'next' },
      el('div', {}, el('span', {}, 'Next project'), el('b', {}, next.title)),
      el('a', { class: 'btn', href: projectHref(next) }, 'Open'),
    ),
  );
}

// ---------- the live subnet calculator ----------
// The same steps as the C++ program, rewritten in JavaScript so it runs in the browser.
function readIp(text) {
  const m = text.trim().match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (!m) return null;
  const parts = m.slice(1).map(Number);
  if (parts.some((n) => n > 255)) return null;
  return parts.reduce((num, n) => num * 256 + n, 0); // joinParts
}
const toText = (n) => [n >>> 24, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join('.');
function subnetOf(ip, prefix) {
  const mask = prefix === 0 ? 0 : (0xFFFFFFFF << (32 - prefix)) >>> 0;
  const network = (ip & mask) >>> 0;
  const broadcast = (network | (~mask >>> 0)) >>> 0;
  return {
    mask, network, broadcast, prefix,
    first: prefix >= 31 ? network : network + 1,
    last: prefix >= 31 ? broadcast : broadcast - 1,
    devices: prefix === 32 ? 1 : prefix === 31 ? 2 : broadcast - network - 1,
    contains: (other) => ((other & mask) >>> 0) === network,
  };
}

function calculatorBox() {
  const addr = el('input', { id: 'calc-addr', type: 'text', value: '192.168.1.77/26', autocomplete: 'off', spellcheck: 'false', 'aria-describedby': 'calc-error' });
  const other = el('input', { id: 'calc-other', type: 'text', value: '192.168.1.100', autocomplete: 'off', spellcheck: 'false', 'aria-describedby': 'calc-error' });
  const error = el('p', { id: 'calc-error', class: 'calc-error', 'aria-live': 'polite' });
  const out = el('dl', { class: 'calc-out' });
  const verdict = el('p', { class: 'calc-verdict', 'aria-live': 'polite', 'aria-atomic': 'true' });
  const form = el('form', { class: 'calc-form', novalidate: '' },
    el('div', {}, el('label', { for: 'calc-addr' }, 'Address with prefix'), addr),
    el('div', {}, el('label', { for: 'calc-other' }, 'Second address to check'), other),
    el('button', { class: 'btn primary', type: 'submit' }, 'Calculate'),
  );
  function run(auto = false) {
    error.textContent = '';
    const text = addr.value.trim();
    const slash = text.indexOf('/');
    if (slash < 0) { error.textContent = 'Please add a / and a number, for example /24'; return; }
    const ip = readIp(text.slice(0, slash));
    if (ip === null) { error.textContent = 'Not a valid IP address'; return; }
    const pre = text.slice(slash + 1);
    if (!/^\d{1,2}$/.test(pre) || +pre > 32) { error.textContent = 'The number after / must be from 0 to 32'; return; }
    const sn = subnetOf(ip, +pre);
    const rows = [['Subnet mask', toText(sn.mask)], ['Network', toText(sn.network)], ['Broadcast', toText(sn.broadcast)],
      ['First usable', toText(sn.first)], ['Last usable', toText(sn.last)], ['Devices', sn.devices.toLocaleString('en-US')]];
    out.replaceChildren(...rows.flatMap(([k, v]) => [el('dt', {}, k), el('dd', {}, v)]));
    const o = readIp(other.value);
    if (o === null) { verdict.textContent = 'The second address is not a valid IP address'; }
    else verdict.textContent = `${other.value.trim()} is in ${sn.contains(o) ? 'the same network' : 'a different network'}`;
    verdict.classList.toggle('same', o !== null && sn.contains(o));
    // tell the 3D grid which block of addresses to light up
    dispatchEvent(new CustomEvent('subnet:show', { detail: { network: sn.network, prefix: sn.prefix, fromDemo: auto } }));
  }
  form.addEventListener('submit', (e) => { e.preventDefault(); run(); });
  [addr, other].forEach((i) => i.addEventListener('input', () => { error.textContent = ''; }));
  requestAnimationFrame(() => run(true)); // fill the result box on load, but let the grid keep its demo
  return el('section', { class: 'block try' },
    el('div', {},
      el('h2', {}, 'Try it'),
      el('p', { class: 'body' }, 'This box runs the same steps as my C++ program, rewritten in JavaScript so it works in your browser. The grid above lights up the addresses in your network.'),
      form, error,
    ),
    el('div', { class: 'calc-result' }, out, verdict),
  );
}

// the moving two-line illustration on the thesis page
function twoLines() {
  const wrap = el('div', { class: 'ill' },
    el('div', { class: 'legend' }, el('span', {}, el('i', { class: 'k1' }), 'Formal remittance'), el('span', {}, el('i', { class: 'k2' }), 'Mobile money activity')),
  );
  const svg = svgEl('svg', { viewBox: '0 0 325 150', role: 'img', 'aria-label': 'Illustration of two dotted lines rising together' });
  for (let i = 0; i <= 4; i++) svg.append(svgEl('line', { x1: 8, x2: 318, y1: 12 + i * 30, y2: 12 + i * 30, stroke: '#EDEDE6', 'stroke-opacity': '0.07' }));
  const N = 22, A = [], B = [];
  for (let i = 0; i < N; i++) {
    const a = svgEl('circle', { r: 3, fill: '#E4572E' }), b = svgEl('circle', { r: 3, fill: '#6A6A63' });
    svg.append(a, b); A.push(a); B.push(b);
  }
  wrap.append(svg, el('small', {}, 'Shape only, to show the idea. Not the real data.'));
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pt = (i, t, off, ph) => [10 + i * (305 / (N - 1)), 128 - i * 4.1 + Math.sin(i * 0.55 + t * 1.4 + ph) * 7 + off];
  let t0 = null;
  const io = new IntersectionObserver(([e]) => { if (e.isIntersecting && t0 === null) { t0 = performance.now(); requestAnimationFrame(frame); } });
  io.observe(svg);
  function frame(now) {
    const t = still ? 0 : (now - t0) / 1000;
    for (let i = 0; i < N; i++) {
      const k = still ? 1 : Math.min(1, Math.max(0, (t * 9 - i) / 3));
      const e = k * k * (3 - 2 * k);
      const pa = pt(i, t, -22, 0), pb = pt(i, t, 0, 0.6);
      A[i].setAttribute('cx', pa[0].toFixed(1)); A[i].setAttribute('cy', (140 - (140 - pa[1]) * e).toFixed(1)); A[i].setAttribute('r', (3 * e + 0.01).toFixed(2));
      B[i].setAttribute('cx', pb[0].toFixed(1)); B[i].setAttribute('cy', (140 - (140 - pb[1]) * e).toFixed(1)); B[i].setAttribute('r', (3 * e + 0.01).toFixed(2));
    }
    if (!still) requestAnimationFrame(frame);
  }
  return wrap;
}

function experiencePage(main) {
  main.append(
    el('section', { class: 'page-head' }, el('h1', {}, 'Experience'), el('p', { class: 'lead' }, 'Teaching, a startup, and years of debate.')),
    el('section', { class: 'block' },
      sectionHead('Work'),
      el('ul', { class: 'timeline' }, C.experience.map((x) =>
        el('li', {},
          el('div', { class: 'when' }, x.dates),
          el('div', {}, el('h3', {}, x.role), el('p', { class: 'meta-line' }, x.place), el('ul', { class: 'dots' }, x.points.map((t) => el('li', {}, t)))),
        ))),
    ),
    el('section', { class: 'block' },
      sectionHead('Awards'),
      el('ul', { class: 'rows' }, C.awards.map((a) => el('li', {}, el('strong', {}, a.title), a.date ? el('span', { class: 'meta-line' }, a.date) : null))),
    ),
    el('section', { class: 'block two' },
      el('div', {}, el('h2', {}, C.debateClub.name), el('ul', { class: 'dots' }, C.debateClub.items.map((t) => el('li', {}, t)))),
      el('div', {}, el('h2', {}, C.clubLife.school), el('p', { class: 'meta-line' }, C.clubLife.note), el('ul', { class: 'dots' }, C.clubLife.items.map((t) => el('li', {}, t)))),
    ),
    el('section', { class: 'block' }, el('h2', {}, 'At university'), el('ul', { class: 'dots' }, C.university.map((t) => el('li', {}, t)))),
  );
}

function aboutPage(main) {
  const e = C.education;
  main.append(
    el('section', { class: 'page-head' }, el('h1', {}, C.story.title), el('p', { class: 'lead' }, `${C.person.intro} ${C.person.graduation}.`)),
    el('section', { class: 'block split' },
      el('div', {}, el('h2', {}, 'My story')),
      el('div', {}, C.story.text.map((t) => el('p', { class: 'body' }, t))),
    ),
    el('section', { class: 'block split' },
      el('div', {}, el('h2', {}, 'Study')),
      el('div', {}, el('h3', {}, e.school), el('p', { class: 'meta-line' }, `${e.degree}, ${e.faculty}. ${e.dates}. ${e.status}.`), el('ul', { class: 'chips' }, e.courses.map((c) => el('li', {}, c)))),
    ),
    el('section', { class: 'block' },
      sectionHead('Skills'),
      el('div', { class: 'grid4' }, Object.entries(C.skills).map(([g, list]) => el('div', {}, el('h3', {}, g), el('ul', { class: 'plain' }, list.map((t) => el('li', {}, t)))))),
    ),
    el('section', { class: 'block two' },
      el('div', {}, el('h2', {}, 'Languages'), el('ul', { class: 'rows' }, C.languages.map((l) => el('li', {}, el('strong', {}, l.name), el('span', { class: 'meta-line' }, l.level))))),
      el('div', {}, el('h2', {}, 'Certificates'), el('ul', { class: 'rows' }, C.certificates.map((c) => el('li', {}, el('strong', {}, c.title), el('span', { class: 'meta-line' }, c.date))))),
    ),
    el('section', { class: 'block split' }, el('div', {}, el('h2', {}, 'Outside work')), el('div', {}, el('p', { class: 'body' }, C.hobbies))),
  );
}

function contactPage(main) {
  const c = C.contact;
  main.append(
    el('section', { class: 'page-head contact-head' },
      el('h1', {}, 'Say hello'),
      el('p', { class: 'lead' }, c.text),
      link(c.links[0].value, c.links[0].url, 'big-mail'),
    ),
    el('section', { class: 'block' }, el('ul', { class: 'contact-list' }, c.links.map((l) => el('li', {}, el('span', {}, l.label), link(l.value, l.url))))),
    el('section', { class: 'block' }, el('p', { class: 'meta-line' }, c.location)),
  );
}

function notFound(main) {
  main.append(el('section', { class: 'page-head' }, el('h1', {}, 'This page doesn’t exist'), el('p', { class: 'lead' }, 'The link may be old. Try the home page or the projects.'),
    el('div', { class: 'actions' }, el('a', { class: 'btn primary', href: '/' }, 'Go home'), el('a', { class: 'btn', href: '/projects/' }, 'See projects'))));
}

// ---------- start ----------
buildChrome();
const main = document.getElementById('main');
({ home: homePage, projects: projectsPage, project: projectPage, experience: experiencePage, about: aboutPage, contact: contactPage }[page] || notFound)(main);

// 3D objects, loaded only on the pages that have one
const heroCanvas = document.getElementById('hero-canvas');
const objectCanvas = document.getElementById('object-canvas');
if (heroCanvas || objectCanvas) {
  import('./scenes.js').then((S) => {
    if (heroCanvas) S.wasee(heroCanvas);
    if (objectCanvas) S.objects[objectCanvas.dataset.object]?.(objectCanvas);
  });
}

// Smooth scrolling
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  import('./vendor/lenis.mjs').then(({ default: Lenis }) => {
    const lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
  });
}

// Page transitions: fade out before going to another page of this site
document.addEventListener('click', (e) => {
  const a = e.target.closest('a');
  if (!a || a.target === '_blank' || isExternal(a.getAttribute('href') || '') || e.metaKey || e.ctrlKey || e.shiftKey) return;
  const url = new URL(a.href, location.href);
  if (url.origin !== location.origin || url.pathname === location.pathname) return;
  e.preventDefault();
  document.body.classList.add('leaving');
  setTimeout(() => { location.href = url.href; }, 280);
});
addEventListener('pageshow', () => document.body.classList.remove('leaving'));

