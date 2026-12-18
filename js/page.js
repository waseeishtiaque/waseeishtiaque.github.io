// Builds the page's text and menu from content.js.
// Every section has data-key: the 3D scene uses it to know what to show there.
import * as C from './content.js';

// Small helper: el('p', {class: 'x'}, 'text', childElement, ...)
// Text is always added as plain text, never as HTML, so nothing in the content can run as code.
function el(tag, attrs = {}, ...kids) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === undefined || v === null || v === false) continue;
    n.setAttribute(k, v);
  }
  for (const kid of kids.flat()) {
    if (kid === undefined || kid === null || kid === false) continue;
    n.append(kid instanceof Node ? kid : document.createTextNode(String(kid)));
  }
  return n;
}

function link(label, url, cls) {
  const external = /^https?:/.test(url);
  return el('a', { href: url, class: cls, target: external ? '_blank' : null, rel: external ? 'noopener noreferrer' : null }, label);
}

function section(key, cls, id, ...kids) {
  return el('section', { class: `section ${cls}`, 'data-key': key, id }, ...kids);
}

// The top menu. Each link jumps to a section.
export const menu = [
  { label: 'About', id: 'about' },
  { label: 'Projects', id: 'projects' },
  { label: 'Experience', id: 'experience' },
  { label: 'Skills', id: 'skills' },
  { label: 'Contact', id: 'contact' },
];

function buildNav() {
  const list = el('ul', { class: 'nav-links', id: 'nav-links' },
    menu.map((m) => el('li', {}, el('a', { href: `#${m.id}`, 'data-jump': m.id }, m.label))));
  return el('header', { class: 'nav' },
    el('a', { href: '#top', class: 'brand', 'data-jump': 'top' }, C.person.shortName),
    el('button', { class: 'nav-toggle', type: 'button', 'aria-expanded': 'false', 'aria-controls': 'nav-links' }, 'Menu'),
    el('nav', { 'aria-label': 'Sections' }, list),
  );
}

export function buildPage(root) {
  document.body.prepend(buildNav());
  const p = C.person;
  let key = 0;

  // First screen
  root.append(section(key++, 'hero', 'top',
    el('div', { class: 'inner' },
      el('h1', {}, p.name),
      el('p', { class: 'line' }, p.line),
      el('p', { class: 'where' }, `${p.location}. Graduating August 2027.`),
      el('div', { class: 'actions' },
        el('a', { href: '#projects', class: 'btn primary', 'data-jump': 'projects' }, 'See my projects'),
        el('a', { href: '#contact', class: 'btn', 'data-jump': 'contact' }, 'Get in touch'),
      ),
    ),
  ));

  // About
  root.append(section(key++, 'left', 'about',
    el('div', { class: 'panel' },
      el('h2', {}, C.story.title),
      el('p', { class: 'lead' }, p.intro),
      C.story.text.map((t) => el('p', {}, t)),
    ),
  ));

  // One screen per project
  C.projects.forEach((pr, i) => {
    root.append(section(key++, 'project right', i === 0 ? 'projects' : `project-${pr.id}`,
      el('article', { class: 'panel card', 'data-project': pr.id },
        pr.status ? el('span', { class: 'status' }, pr.status) : null,
        el('h3', {}, pr.title),
        el('p', { class: 'short' }, pr.short),
        pr.highlight ? el('p', { class: 'highlight' }, pr.highlight) : null,
        el('ul', { class: 'chips', 'aria-label': 'Tools' }, pr.tools.map((t) => el('li', {}, t))),
        pr.links.length
          ? el('div', { class: 'card-links' }, pr.links.map((l) => link(l.label, l.url, 'btn small')))
          : null,
      ),
    ));
  });

  // Smaller work
  root.append(section(key++, 'left', 'more',
    el('div', { class: 'panel' },
      el('h2', {}, 'Smaller things'),
      el('ul', { class: 'rows' }, C.moreWork.map((m) => el('li', {}, el('strong', {}, m.title), el('p', {}, m.text)))),
    ),
  ));

  // Experience
  root.append(section(key++, 'right', 'experience',
    el('div', { class: 'panel' },
      el('h2', {}, 'Experience'),
      el('ul', { class: 'rows' }, C.experience.map((x) =>
        el('li', {},
          el('strong', {}, x.role),
          el('span', { class: 'meta' }, `${x.place}. ${x.dates}`),
          el('ul', {}, x.points.map((t) => el('li', {}, t))),
        ))),
    ),
  ));

  // Study and club life
  const e = C.education;
  root.append(section(key++, 'left', 'study',
    el('div', { class: 'panel wide' },
      el('h2', {}, 'Study and club life'),
      el('div', { class: 'block' },
        el('h3', {}, e.school),
        el('p', { class: 'meta' }, `${e.degree}, ${e.faculty}. ${e.dates}. ${e.status}.`),
        el('p', {}, `Courses include ${e.courses.join(', ')}.`),
      ),
      el('div', { class: 'block' },
        el('h3', {}, C.clubLife.school),
        el('p', { class: 'meta' }, C.clubLife.note),
        el('ul', { class: 'plain' }, C.clubLife.items.map((t) => el('li', {}, t))),
      ),
      el('div', { class: 'block' },
        el('h3', {}, C.debateClub.name),
        el('ul', { class: 'plain' }, C.debateClub.items.map((t) => el('li', {}, t))),
      ),
      el('div', { class: 'block' },
        el('h3', {}, 'At university'),
        el('ul', { class: 'plain' }, C.university.map((t) => el('li', {}, t))),
      ),
    ),
  ));

  // Awards and skills
  root.append(section(key++, 'right', 'skills',
    el('div', { class: 'panel wide' },
      el('h2', {}, 'Awards and skills'),
      el('ul', { class: 'rows' }, C.awards.map((a) =>
        el('li', {}, el('strong', {}, a.title), a.date ? el('span', { class: 'meta' }, a.date) : null))),
      el('div', { class: 'grid2 block' },
        Object.entries(C.skills).map(([group, list]) =>
          el('div', {}, el('h3', {}, group), el('ul', { class: 'plain' }, list.map((t) => el('li', {}, t))))),
        el('div', {}, el('h3', {}, 'Languages'),
          el('ul', { class: 'plain' }, C.languages.map((l) => el('li', {}, `${l.name}: ${l.level}`)))),
        el('div', {}, el('h3', {}, 'Certificates'),
          el('ul', { class: 'plain' }, C.certificates.map((c) => el('li', {}, `${c.title}, ${c.date}`)))),
      ),
      el('p', { class: 'block' }, C.hobbies),
    ),
  ));

  // Contact
  const c = C.contact;
  root.append(section(key++, 'contact', 'contact',
    el('div', { class: 'panel' },
      el('h2', {}, 'Say hello'),
      el('p', {}, c.text),
      el('ul', { class: 'links' }, c.links.map((l) => el('li', {}, el('span', {}, l.label), link(l.value, l.url)))),
      el('p', { class: 'foot' }, c.location),
    ),
  ));

  return key;
}
