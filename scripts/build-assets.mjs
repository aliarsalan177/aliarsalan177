#!/usr/bin/env node
/**
 * Builds the drawings used by README.md, and the generated part of README.md.
 * The drawings are one set, drawn like engineering sheets: ink lines on graph
 * paper, one violet accent, no gradients.
 *
 *   node scripts/build-assets.mjs
 *       Writes ./assets and rewrites README.md between its two marker comments.
 *       The drawings follow the viewer's light or dark setting.
 *
 *   node scripts/build-assets.mjs --theme dark --out some/dir
 *       Forces one theme (dark or light) or writes somewhere else, for previews.
 *       README.md is left alone in this mode.
 *
 * No dependencies. Edit the content below, run the script, commit the result.
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

/* ---------------------------------------------------------------- content */

const DRAWING = 'AA-177';

// The first role began in October 2017. Years are completed years, counted when the script runs.
const CAREER_START = { year: 2017, month: 10 };

function completedYears(now = new Date()) {
  const years = now.getUTCFullYear() - CAREER_START.year;
  return now.getUTCMonth() + 1 >= CAREER_START.month ? years : years - 1;
}

const YEARS = `${completedYears()}+`;

const SITE = 'https://ali-arsalan.com';

const LINKS = {
  portfolio: `${SITE}/`,
  linkedin: 'https://www.linkedin.com/in/ali-arsalan-517262156/',
  cv: `${SITE}/Ali_Arsalan_Resume.pdf`,
  contact: `${SITE}/#contact`,
  toolkit: `${SITE}/#skills`,
  guides: `${SITE}/guides/`,
  writing: `${SITE}/#writing`,
  npm: 'https://www.npmjs.com/search?q=%40formwright',
  formwright: 'https://github.com/aliarsalan177/formwright',
  throttle: 'https://github.com/aliarsalan177/throttle.ai',
  coffee: 'https://buymeacoffee.com/aliarsalan177',
};

const PROFILE = {
  name: 'Ali Arsalan',
  role: 'Senior Software Engineer',
  statement: ['I design the platforms', 'other engineers build on.'],
  focus: ['Platform Architecture', 'Full-Stack Engineering', 'Applied AI'],
  measure: `${YEARS} years in production`,
  layers: ['interface', 'services', 'data', 'infrastructure'],
  view: 'application layers · exploded view',
  block: [
    ['Scope', 'Architecture to production'],
    ['Domain', 'SaaS and e-commerce'],
    ['Location', 'Somewhere on Earth'],
    ['Work', 'Remote · Worldwide'],
    ['Status', 'Open to opportunities'],
  ],
};

const BUTTONS = [
  { file: 'btn-portfolio', label: 'Portfolio', href: LINKS.portfolio, icon: 'out', primary: true },
  { file: 'btn-linkedin', label: 'LinkedIn', href: LINKS.linkedin, icon: 'out' },
  { file: 'btn-cv', label: 'Download CV', href: LINKS.cv, icon: 'down' },
  { file: 'btn-contact', label: 'Contact', href: LINKS.contact, icon: 'next' },
];

// Statement sheets. In `text`, *asterisks* mark the words drawn in the accent colour (in `sub`,
// the words set in bold), \n forces a line break and \u00a0 keeps two words on one line.
const ABOUT = {
  file: 'about',
  sheet: 'about',
  label: 'About',
  text: 'Founding member of *Salla’s Platform\u00a0team*, where I architected a *micro-frontend ecosystem* and built a *shared UI\u00a0SDK* adopted across every engineering squad.',
  sub: 'My experience spans full-stack product development, infrastructure, e-commerce and AI\u00a0integration. I also publish *open-source developer tools*.',
  unit: 'years in production',
};

const NOTES = {
  file: 'notes',
  sheet: 'notes',
  label: 'Notes',
  text: 'Outside work, I publish *open-source developer tools* and write *engineering\u00a0guides*.',
  sub: 'The guides cover the problems I run into while building software.',
  parts: ['guides', 'packages'],
  // Shown under the sheet as ordinary links, in two lines, so they can be selected, searched and read aloud.
  links: [
    [
      { label: 'Engineering guides', href: LINKS.guides },
      { label: 'Articles', href: LINKS.writing },
      { label: 'Formwright docs and demos', href: `${SITE}/formwright/` },
    ],
    [
      { label: 'Formwright on npm', href: LINKS.npm },
      { label: 'formwright on GitHub', href: LINKS.formwright },
      { label: 'throttle.ai on GitHub', href: LINKS.throttle },
    ],
  ],
};

// The last line of the page.
const FOOTER = [
  { label: DRAWING },
  { label: 'Drawn with code', href: 'scripts/build-assets.mjs' },
  { label: 'Buy me a coffee', href: LINKS.coffee },
];

const FIGURES = [
  { title: 'System architecture',
    desc: 'Designing application boundaries, APIs and shared platforms that let teams deploy independently.',
    art: artSystem },
  { title: 'Infrastructure and operations',
    desc: 'Deploying and operating Linux servers, containerized applications, web infrastructure and mail services.',
    art: artInfra },
  { title: 'E-commerce and Magento 2',
    desc: 'Building custom Magento 2 modules, storefronts, third-party integrations and multi-store commerce platforms.',
    art: artCommerce },
  { title: 'Applied AI',
    desc: 'Building retrieval pipelines, AI agents and LLM-powered workflows for applications and developer tools.',
    art: artAI },
  { title: 'Design systems',
    desc: 'Turning Figma designs into accessible components and shared UI libraries across frameworks.',
    art: artDesign },
  { title: 'Technical leadership',
    desc: 'Setting engineering standards, reviewing architecture, mentoring developers and improving delivery.',
    art: artLead },
];

// The stack: a note, then one table with a row of tags per group.
const STACK = {
  file: 'note-stack',
  sheet: 'spec',
  label: 'General note',
  text: 'The right technology\n*depends on the\u00a0problem*.',
  sub: 'These are the tools I reach for most often.',
  drawing: { parts: ['ui', 'api', 'db'], beyond: 'problem', spans: ['stack', 'engineering'] },
  groups: [
    { name: 'Architecture',
      items: ['Multi-tenant SaaS', 'API design', 'Micro-frontends', 'Single-SPA', 'Event-driven systems', 'Design systems'] },
    { name: 'Frontend and design',
      items: ['React', 'Next.js', 'Vue', 'Angular', 'Stencil.js', 'TypeScript', 'TanStack Query', 'Tailwind CSS', 'Figma', 'UI and UX design'] },
    { name: 'Backend',
      items: ['Node.js', 'NestJS', 'Laravel', 'FastAPI', 'REST', 'GraphQL', 'WebSockets'] },
    { name: 'Infrastructure',
      items: ['Linux', 'Docker', 'Kubernetes', 'Nginx', 'AWS', 'Azure', 'Cloudflare', 'CI/CD', 'Mail servers'] },
    { name: 'Data',
      items: ['PostgreSQL', 'MySQL', 'MongoDB', 'Redis', 'OpenSearch'] },
    { name: 'Applied AI',
      items: ['OpenAI APIs', 'RAG pipelines', 'Vector databases', 'AI agents', 'LLM tooling'] },
    { name: 'Commerce',
      items: ['Magento 2', 'Custom modules', 'Multi-store', 'Third-party integrations'] },
    { name: 'Quality',
      items: ['Jest', 'Vitest', 'Cypress', 'Playwright', 'Performance budgets', 'Automated testing'] },
  ],
  // Listed as text in README.md, in a section the reader can open.
  more: [
    { name: 'Languages', items: ['TypeScript', 'JavaScript', 'Python', 'PHP', 'SQL'] },
    { name: 'Frontend', items: ['SolidJS', 'Redux', 'Zustand', 'shadcn/ui', 'Storybook', 'UI libraries'] },
    { name: 'Mobile', items: ['React Native', 'Ionic', 'iOS'] },
    { name: 'Architecture', items: ['Modular monoliths', 'Microservices', 'Offline-first', 'Platform migrations'] },
    { name: 'Delivery', items: ['GitHub Actions', 'GitLab CI', 'Bitbucket Pipelines', 'Vercel'] },
    { name: 'AI', items: ['Prompt engineering'] },
    { name: 'Security', items: ['Cybersecurity', 'Mail authentication (SPF, DKIM, DMARC)'] },
  ],
};

const CTA = {
  label: 'End of drawing',
  title: ['Let’s work', 'together.'],
  sub: ['I’m open to senior, staff and technical lead roles.', 'Available for remote work worldwide.'],
  stamp: ['Open to work', 'Remote · Worldwide'],
  button: 'Get in touch',
  href: LINKS.contact,
};

// The full-width sheets, in the order they appear. Their position gives the sheet number.
const SHEETS = ['title', 'about', 'spec', 'notes', 'end'];
const sheetRef = (key) => `${DRAWING} · Sheet ${SHEETS.indexOf(key) + 1} of ${SHEETS.length}`;

/* ----------------------------------------------------------------- tokens */

// Near-white paper with a faint violet grid, near-black ink and one violet accent. `faint` is used
// for small labels, so it keeps a 4.5:1 contrast against `surface` in both themes.
const LIGHT = {
  surface: '#fdfcfa', ink: '#17171c', muted: '#5d5d6a', faint: '#73737f',
  rule: '#d3d1da', grid: '#f0eef4', grid2: '#e4e1ec',
  accent: '#6336e8', accentSoft: '#ece6ff',
};

const DARK = {
  surface: '#0e0e13', ink: '#ececf1', muted: '#a2a2b0', faint: '#858593',
  rule: '#34343f', grid: '#16161d', grid2: '#1f1f29',
  accent: '#a78bfa', accentSoft: '#211a3a',
};

const SANS = `-apple-system,BlinkMacSystemFont,'Segoe UI','Noto Sans',Helvetica,Arial,sans-serif`;
const MONO = `ui-monospace,SFMono-Regular,'SF Mono',Menlo,Consolas,'Liberation Mono',monospace`;

/** Sizes in drawing units. Sans is for reading, mono only for labels and callouts. */
const TYPE = { callout: 9.5, label: 8.5 };
const STROKE = { hair: 0.8, line: 1.1, heavy: 1.4 };
const RADIUS = { sheet: 3, panel: 5, part: 2 };

// The drawings use whatever system font the reader has, and some are wider than others (DejaVu Sans
// and Verdana are the widest common ones). Lines are wrapped a little short so those still fit.
const FIT = 0.94;

// Every drawing is a full-width sheet, 800 wide. On a small screen each one swaps to a version
// laid out 320 units wide, shown at up to 400px.
const WIDE = 800;
const NARROW = 320;
const NARROW_SHOWN = 400;
// GitHub's README column is under 600px wide on phones, and again on tablets, where a sidebar
// sits beside it. Those are the viewport widths that get the small versions.
const SMALL_SCREEN = '(max-width: 681px), (min-width: 768px) and (max-width: 977px)';

const opts = parseArgs(process.argv.slice(2));
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = resolve(opts.out ?? join(ROOT, 'assets'));
const THEME = opts.theme ?? 'auto';
const PREVIEW = Boolean(opts.out || opts.theme);

function parseArgs(argv) {
  const out = {};
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--out') out.out = argv[++i];
    else if (argv[i] === '--theme') out.theme = argv[++i];
  }
  return out;
}

const vars = (t) => Object.entries(t).map(([k, v]) => `--${k}:${v}`).join(';');

function css() {
  const theme =
    THEME === 'dark' ? `:root{${vars(DARK)}}`
    : THEME === 'light' ? `:root{${vars(LIGHT)}}`
    : `:root{${vars(LIGHT)}}@media (prefers-color-scheme:dark){:root{${vars(DARK)}}}`;
  return `${theme}
text{font-family:${SANS}}
.mono{font-family:${MONO}}
.f-surface{fill:var(--surface)}.f-ink{fill:var(--ink)}.f-muted{fill:var(--muted)}.f-faint{fill:var(--faint)}
.f-accent{fill:var(--accent)}.f-soft{fill:var(--accentSoft)}.f-none{fill:none}
.s-ink{stroke:var(--ink)}.s-muted{stroke:var(--muted)}.s-faint{stroke:var(--faint)}.s-rule{stroke:var(--rule)}
.s-accent{stroke:var(--accent)}.s-surface{stroke:var(--surface)}.s-grid{stroke:var(--grid)}.s-grid2{stroke:var(--grid2)}`;
}

/* ---------------------------------------------------------------- helpers */

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const n = (v) => Number(v.toFixed(2));
const caps = (s) => s.toUpperCase();

/** Rough width of a string in a system sans font. Errs on the wide side. */
function sansWidth(str, size, weight = 400) {
  let em = 0;
  for (const ch of str) {
    if (ch === ' ' || ch === '\u00a0') em += 0.28;
    else if ("ijl.,:;|!'’·".includes(ch)) em += 0.28;
    else if ('ftrI()[]/-–'.includes(ch)) em += 0.38;
    else if ('mw'.includes(ch)) em += 0.86;
    else if ('MW'.includes(ch)) em += 0.92;
    else if (/[A-Z]/.test(ch)) em += 0.69;
    else if (/[0-9]/.test(ch)) em += 0.6;
    else em += 0.56;
  }
  return em * size * (weight >= 600 ? 1.07 : 1.02);
}

/** Width of a string in a monospace font, with optional letter spacing. */
const monoWidth = (str, size, spacing = 0) => [...str].length * (size * 0.605 + spacing);

function wrap(str, maxWidth, size) {
  const lines = [];
  let line = '';
  for (const word of str.split(' ')) {
    const next = line ? `${line} ${word}` : word;
    if (line && sansWidth(next, size) > maxWidth) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines;
}

/**
 * Wraps text that uses *asterisks* for emphasis and \n for forced breaks.
 * Returns lines of words, each word a list of runs: { t, em }.
 */
function richWrap(text, maxWidth, size, weight, emWeight = weight) {
  const lines = [];
  const space = sansWidth(' ', size, weight);
  for (const para of text.split('\n')) {
    const words = [];
    let word = [];
    let em = false;
    for (const piece of para.split(/(\*| )/)) {
      if (piece === '*') em = !em;
      else if (piece === ' ') { if (word.length) words.push(word); word = []; }
      else if (piece) word.push({ t: piece, em });
    }
    if (word.length) words.push(word);
    let line = [];
    let width = 0;
    for (const w of words) {
      const ww = w.reduce((sum, run) => sum + sansWidth(run.t, size, run.em ? emWeight : weight), 0);
      if (line.length && width + space + ww > maxWidth) {
        lines.push(line);
        line = [];
        width = 0;
      }
      width += (line.length ? space : 0) + ww;
      line.push(w);
    }
    if (line.length) lines.push(line);
  }
  return lines;
}

/** Re-wraps a little narrower while the number of lines stays the same, so the last line is not a stub. */
function balanced(wrapAt, maxWidth, floor = 0.84) {
  const limit = maxWidth * FIT;
  const count = wrapAt(limit).length;
  let lo = limit * floor;
  let hi = limit;
  for (let k = 0; k < 12; k++) {
    const mid = (lo + hi) / 2;
    if (wrapAt(mid).length <= count) hi = mid;
    else lo = mid;
  }
  return wrapAt(hi);
}

/** One wrapped line as markup. Emphasised runs get `emAttrs`, joined across the spaces between them. */
function richLine(line, emAttrs) {
  let out = '';
  let open = false;
  line.forEach((word, k) => {
    word.forEach((run, j) => {
      if (run.em && !open) { out += `<tspan ${emAttrs}>`; open = true; }
      if (!run.em && open) { out += '</tspan>'; open = false; }
      out += esc(run.t);
      if (j === word.length - 1 && k < line.length - 1) {
        const next = line[k + 1][0];
        if (open && !next.em) { out += '</tspan>'; open = false; }
        out += ' ';
      }
    });
  });
  return open ? `${out}</tspan>` : out;
}

const plain = (text) => text.replace(/\*/g, '').replace(/[\n\u00a0]/g, ' ');

/** An SVG file. `shown` is the width it is displayed at, when that differs from its drawing units. */
function doc({ w, h, shown = w, title, defs = '', body }) {
  const k = shown / w;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${n(w * k)}" height="${n(h * k)}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(title)}">
<title>${esc(title)}</title>
<style>${css()}</style>
<defs>${defs}</defs>
${body}
</svg>
`;
}

const shownWidth = (narrow) => (narrow ? NARROW_SHOWN : WIDE);

/** Graph paper: a fine 10px grid with a heavier line every 50px, starting at x, y. */
const paperDefs = (x, y) =>
  `<pattern id="g1" x="${x}" y="${y}" width="10" height="10" patternUnits="userSpaceOnUse"><path class="f-none s-grid" d="M10 .5H.5V10"/></pattern>`
  + `<pattern id="g2" x="${x}" y="${y}" width="50" height="50" patternUnits="userSpaceOnUse"><path class="f-none s-grid2" d="M50 .5H.5V50"/></pattern>`;

/** Diagonal hatching in the accent ink, for the part a drawing is about. */
const HATCH = `<pattern id="hatch" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path class="s-accent" d="M.5 0V5" stroke-width="1"/></pattern>`;

const paper = (x, y, w, h) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#g1)"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#g2)"/>`;

/** A straight arrow from x1 to x2 at height y. */
const arrow = (x1, x2, y, cls = 'ink') =>
  `<path class="f-none s-${cls}" d="M${x1} ${y}H${x2 - 2}" stroke-width="${STROKE.line}"/><path class="f-${cls}" d="M${x2} ${y}l-6.5-3v6z"/>`;

/** A small label in capitals, as used for callouts on a drawing. */
const label = (x, y, text, { cls = 'f-muted', size = TYPE.label, spacing = 0.9, anchor = 'start', weight = 400 } = {}) =>
  `<text class="mono ${cls}" x="${x}" y="${y}" font-size="${size}" letter-spacing="${spacing}" font-weight="${weight}" text-anchor="${anchor}">${esc(caps(text))}</text>`;

/** A lower-case callout next to a part of a diagram. */
const callout = (x, y, text, { anchor = 'middle', cls = 'f-muted', size = TYPE.label } = {}) =>
  `<text class="mono ${cls}" x="${x}" y="${y}" font-size="${size}" text-anchor="${anchor}">${esc(text)}</text>`;

/** A dimension line with end ticks, arrowheads and a label that breaks the line. */
function dimension(x1, x2, y, text, size = TYPE.callout) {
  const t = caps(text);
  const mid = (x1 + x2) / 2;
  const w = Math.ceil(monoWidth(t, size, 1) + 18);
  return `<path class="f-none s-ink" d="M${x1} ${y - 7}v14M${x2} ${y - 7}v14M${x1 + 1.5} ${y}H${x2 - 1.5}" stroke-width="1"/>`
    + `<path class="f-ink" d="M${x1 + 0.5} ${y}l7.5-3v6zM${x2 - 0.5} ${y}l-7.5-3v6z"/>`
    + `<rect class="f-surface" x="${n(mid - w / 2)}" y="${y - 7}" width="${w}" height="14"/>`
    + `<text class="mono f-ink" x="${mid}" y="${n(y + size * 0.35)}" font-size="${size}" letter-spacing="1" text-anchor="middle">${esc(t)}</text>`;
}

/** Rectangular tags that wrap onto new rows. Returns the markup and the y of the bottom edge. */
function tagFlow(items, { x, y, maxW, h = 24, padX = 8, gap = 6, rowGap = 7, size = 12.5, cls = 'f-none s-rule' }) {
  let cx = x;
  let cy = y;
  let out = '';
  for (const item of items) {
    const w = Math.ceil(sansWidth(item, size, 500) + padX * 2);
    if (cx > x && cx + w > x + maxW) {
      cx = x;
      cy += h + rowGap;
    }
    out += `<rect class="${cls}" x="${n(cx + 0.5)}" y="${n(cy + 0.5)}" width="${w - 1}" height="${h - 1}" rx="3"/>`
      + `<text class="f-ink" x="${n(cx + w / 2)}" y="${n(cy + h / 2 + size * 0.36)}" font-size="${size}" font-weight="500" text-anchor="middle">${esc(item)}</text>`;
    cx += w + gap;
  }
  return { svg: out, bottom: cy + h };
}

/** The same tags, set a little narrower while the number of rows stays the same, so no row is a stub. */
function evenTagFlow(items, opts) {
  const rows = tagFlow(items, opts).bottom;
  let lo = opts.maxW * 0.5;
  let hi = opts.maxW;
  for (let k = 0; k < 12; k++) {
    const mid = (lo + hi) / 2;
    if (tagFlow(items, { ...opts, maxW: mid }).bottom <= rows) hi = mid;
    else lo = mid;
  }
  return tagFlow(items, { ...opts, maxW: hi });
}

/** A labelled part of a diagram. The accent version marks the part the figure is about. */
const box = (x, y, w, h, text, accent = false) =>
  `<rect class="${accent ? 'f-soft s-accent' : 'f-surface s-ink'}" x="${x + 0.5}" y="${y + 0.5}" width="${w}" height="${h}" rx="${RADIUS.part}" stroke-width="${STROKE.line}"/>`
  + `<text class="mono ${accent ? 'f-accent' : 'f-ink'}" x="${n(x + 0.5 + w / 2)}" y="${n(y + h / 2 + 3.8)}" font-size="${TYPE.callout}" font-weight="${accent ? 700 : 400}" text-anchor="middle">${esc(text)}</text>`;

/** A dashed outline around parts that belong together. */
const boundary = (x, y, w, h) =>
  `<rect class="f-none s-muted" x="${x + 0.5}" y="${y + 0.5}" width="${w}" height="${h}" rx="${RADIUS.part}" stroke-dasharray="3 2.5" stroke-width=".9"/>`;

/** A small browser window, used as a glyph. */
const windowGlyph = (x, y, w, h, inner = '') =>
  `<rect class="f-surface s-ink" x="${x + 0.5}" y="${y + 0.5}" width="${w}" height="${h}" rx="3" stroke-width="${STROKE.line}"/>`
  + `<path class="s-ink" d="M${x + 0.5} ${y + 9.5}h${w}" stroke-width=".9"/>`
  + [0, 1, 2].map((k) => `<circle class="f-ink" cx="${x + 6.5 + k * 5}" cy="${y + 5}" r="1.4"/>`).join('')
  + inner;

/** A data store. */
function cylinder(x, y, w, h) {
  const rx = w / 2;
  const ry = 3.5;
  return `<path class="f-surface s-ink" d="M${x + 0.5} ${y + ry}V${y + h - ry}A${rx} ${ry} 0 0 0 ${x + w + 0.5} ${y + h - ry}V${y + ry}" stroke-width="${STROKE.line}"/>`
    + `<ellipse class="f-surface s-ink" cx="${x + rx + 0.5}" cy="${y + ry}" rx="${rx}" ry="${ry}" stroke-width="${STROKE.line}"/>`;
}

/* ------------------------------------------------------------------- hero */

function hero(narrow) {
  const W = narrow ? NARROW : WIDE;
  const H = narrow ? 599 : 348;
  const cols = narrow ? 4 : 8;
  const bands = narrow ? 6 : 4;
  const o = { x: 5.5, y: 3.5, w: W - 11, h: H - 7 }; // outer frame
  const i = { x: 19.5, y: 17.5, w: W - 39, h: H - 35 }; // inner frame

  const g = narrow
    ? { L: 32, nameSize: 40, base: 90, guideEnd: 290, dimEnd: 251.5, dimY: 114, roleY: 152, roleSize: 18,
        lineY: 178, lineStep: 22, lineSize: 16.5, tagY: 218, tagW: 258, tagRows: 2,
        cx: 105, hw: 62, hh: 21, t: 6, step: 27, top: 317, lead: 22, partSize: 9.5,
        rowH: 23, keyW: 70, valueSize: 12.5, blockX: i.x, blockW: i.w }
    : { L: 44, nameSize: 66, base: 146, guideEnd: 428, dimEnd: 408.5, dimY: 174, roleY: 216, roleSize: 22,
        lineY: 243, lineStep: 22, lineSize: 16.5, tagY: 288, tagW: 424, tagRows: 1,
        cx: 578, hw: 80, hh: 24, t: 6, step: 30, top: 62, lead: 22, partSize: 10,
        rowH: 21.5, keyW: 84, valueSize: 12, blockX: 461.5, blockW: 319 };

  // Zone references around the border, as on a drawing sheet.
  let zones = '';
  for (let c = 0; c < cols; c++) {
    const x0 = i.x + (i.w / cols) * c;
    if (c > 0) zones += `<path class="s-ink" d="M${n(x0)} ${o.y}V${i.y}M${n(x0)} ${i.y + i.h}V${o.y + o.h}" stroke-width="${STROKE.hair}"/>`;
    const cx = n(x0 + i.w / cols / 2);
    zones += `<text class="mono f-muted" x="${cx}" y="${o.y + 10.2}" font-size="7.5" text-anchor="middle">${c + 1}</text>`
      + `<text class="mono f-muted" x="${cx}" y="${i.y + i.h + 10.2}" font-size="7.5" text-anchor="middle">${c + 1}</text>`;
  }
  for (let r = 0; r < bands; r++) {
    const y0 = i.y + (i.h / bands) * r;
    if (r > 0) zones += `<path class="s-ink" d="M${o.x} ${n(y0)}H${i.x}M${i.x + i.w} ${n(y0)}H${o.x + o.w}" stroke-width="${STROKE.hair}"/>`;
    const cy = n(y0 + i.h / bands / 2 + 2.7);
    zones += `<text class="mono f-muted" x="${o.x + 7}" y="${cy}" font-size="7.5" text-anchor="middle">${'ABCDEF'[r]}</text>`
      + `<text class="mono f-muted" x="${i.x + i.w + 7}" y="${cy}" font-size="7.5" text-anchor="middle">${'ABCDEF'[r]}</text>`;
  }

  // Name, with its construction lines and the years as a dimension underneath.
  const { L, base, guideEnd } = g;
  const capLine = Math.round(base - g.nameSize * 0.72) + 0.5;
  const focus = tagFlow(PROFILE.focus, { x: L, y: g.tagY, maxW: g.tagW, h: 23, size: 11.5, cls: 'f-surface s-ink' });
  if (focus.bottom > g.tagY + 23 + (g.tagRows - 1) * 30) throw new Error('hero: the focus tags need another row');
  const guides = narrow
    ? `<text class="mono f-accent" x="${guideEnd}" y="${capLine - 3.5}" font-size="8" text-anchor="end">cap height</text>`
      + `<text class="mono f-accent" x="${guideEnd}" y="${base + 10}" font-size="8" text-anchor="end">baseline</text>`
    : `<text class="mono f-accent" x="${guideEnd + 5}" y="${capLine + 2.8}" font-size="8">cap height</text>`
      + `<text class="mono f-accent" x="${guideEnd + 5}" y="${base + 3.3}" font-size="8">baseline</text>`;
  const left = `
${label(L, narrow ? 42 : 50, `Dwg no. ${sheetRef('title')}`, { cls: 'f-faint', size: narrow ? 8 : TYPE.label, spacing: narrow ? 0.7 : 0.9 })}
<path class="f-none s-accent" d="M${L - 12} ${capLine}H${guideEnd}M${L - 12} ${base + 0.5}H${guideEnd}" stroke-dasharray="5 4" stroke-width=".9"/>
${guides}
<text class="f-ink" x="${L - 2}" y="${base}" font-size="${g.nameSize}" font-weight="800" letter-spacing="${narrow ? -0.8 : -1.2}">${esc(PROFILE.name)}</text>
${dimension(L + 0.5, g.dimEnd, g.dimY, PROFILE.measure, narrow ? 9 : TYPE.callout)}
<text class="f-ink" x="${L}" y="${g.roleY}" font-size="${g.roleSize}" font-weight="700">${esc(PROFILE.role)}</text>
${PROFILE.statement.map((l, k) => `<text class="f-ink" x="${L}" y="${g.lineY + k * g.lineStep}" font-size="${g.lineSize}">${esc(l)}</text>`).join('\n')}
${focus.svg}`;

  // Exploded view of an application: generic layers, not a particular product.
  const { cx, hw, hh, t } = g;
  const cys = PROFILE.layers.map((_, k) => g.top + k * g.step);
  let layers = `<path class="f-none s-faint" d="M${cx - hw} ${cys[0]}V${cys.at(-1)}M${cx + hw} ${cys[0]}V${cys.at(-1)}" stroke-dasharray="2 3"/>`;
  for (let k = cys.length - 1; k >= 0; k--) {
    const cy = cys[k];
    const top = `M${cx} ${cy - hh}L${cx + hw} ${cy}L${cx} ${cy + hh}L${cx - hw} ${cy}Z`;
    layers += `<path class="f-surface s-ink" d="M${cx - hw} ${cy}v${t}L${cx} ${cy + hh + t}L${cx + hw} ${cy + t}V${cy}" stroke-width="${STROKE.line}" stroke-linejoin="round"/>`
      + `<path class="${k === 0 ? 'f-soft' : 'f-surface'} s-ink" d="${top}" stroke-width="${STROKE.line}" stroke-linejoin="round"/>`
      + (k === 0 ? `<path d="${top}" fill="url(#hatch)"/><path class="f-none s-ink" d="${top}" stroke-width="${STROKE.line}" stroke-linejoin="round"/>` : '')
      + `<path class="s-ink" d="M${cx} ${cy + hh}v${t}" stroke-width="${STROKE.line}"/>`
      + `<path class="f-none s-muted" d="M${cx + hw} ${cy}H${cx + hw + g.lead}" stroke-width="${STROKE.hair}"/><circle class="f-ink" cx="${cx + hw}" cy="${cy}" r="1.8"/>`
      + `<text class="mono f-ink" x="${cx + hw + g.lead + 5}" y="${n(cy + g.partSize * 0.34)}" font-size="${g.partSize}">${esc(PROFILE.layers[k])}</text>`;
  }

  // Title block, sharing the inner frame's bottom corner. It spans the sheet when narrow.
  const rows = PROFILE.block;
  const rh = g.rowH;
  const b = { x: g.blockX, w: g.blockW, y: i.y + i.h - rows.length * rh };
  let block = `<text class="mono f-muted" x="${n(b.x + b.w / 2)}" y="${b.y - 15}" font-size="${narrow ? 8.5 : 9.5}" letter-spacing=".6" text-anchor="middle">${esc(PROFILE.view)}</text>`
    + `<rect class="f-surface s-ink" x="${b.x}" y="${b.y}" width="${b.w}" height="${rows.length * rh}"/>`
    + `<path class="s-ink" d="M${b.x + g.keyW} ${b.y}v${rows.length * rh}" stroke-width="${STROKE.hair}"/>`;
  rows.forEach(([k, v], r) => {
    const y0 = b.y + r * rh;
    const mid = y0 + rh / 2;
    const last = r === rows.length - 1;
    if (r > 0) block += `<path class="s-ink" d="M${b.x} ${y0}h${b.w}" stroke-width="${STROKE.hair}"/>`;
    block += label(b.x + 9, n(mid + 3.1), k, { size: 8 });
    if (last) block += `<rect class="f-accent" x="${b.x + g.keyW + 9}" y="${n(mid - 4)}" width="8" height="8"/>`;
    block += `<text class="f-ink" x="${b.x + g.keyW + (last ? 23 : 9)}" y="${n(mid + g.valueSize * 0.34)}" font-size="${g.valueSize}" font-weight="600">${esc(v)}</text>`;
  });

  const body = `
<rect class="f-surface s-ink" x="${o.x}" y="${o.y}" width="${o.w}" height="${o.h}" rx="${RADIUS.sheet}"/>
${paper(i.x, i.y, i.w, i.h)}
<rect class="f-none s-ink" x="${i.x}" y="${i.y}" width="${i.w}" height="${i.h}"/>
${zones}
${left}
${layers}
${block}`;

  return doc({ w: W, h: H, shown: shownWidth(narrow), title: heroAlt(), defs: `${paperDefs(i.x, i.y)}${HATCH}`, body });
}

const heroAlt = () =>
  `${PROFILE.name}, ${PROFILE.role}. ${PROFILE.statement.join(' ')} ${PROFILE.focus.join(', ')}. ${PROFILE.measure}. `
  + `${PROFILE.block.map(([k, v]) => `${k}: ${v.replace(' · ', ', ')}`).join('. ')}.`;

/* ---------------------------------------------------------------- buttons */

function button(b) {
  const text = caps(b.label);
  const size = 11.5;
  const spacing = 1.1;
  const tw = monoWidth(text, size, spacing);
  const boxW = Math.ceil(16 + tw + 10 + 12 + 14);
  const W = boxW + 8;
  const H = 44;
  const ax = 4 + boxW - 14 - 11; // left edge of the icon
  const fg = b.primary ? 'surface' : 'ink';
  const icon = {
    out: `M${ax} 27l9-9M${ax + 2.5} 18h6.5v6.5`,
    down: `M${ax + 4.5} 15.5v9.5M${ax} 20.5l4.5 4.5 4.5-4.5M${ax - 0.5} 29h10`,
    next: `M${ax - 2} 22h11.5M${ax + 5} 17.5l4.5 4.5-4.5 4.5`,
  }[b.icon];
  const body = `${b.primary
    ? `<rect class="f-ink" x="4" y="5" width="${boxW}" height="34" rx="4"/>`
    : `<rect class="f-surface s-ink" x="4.5" y="5.5" width="${boxW - 1}" height="33" rx="3.5" stroke-width="${STROKE.line}"/>`}
<text class="mono" x="20" y="26.2" font-size="${size}" letter-spacing="${spacing}" font-weight="600" style="fill:var(--${fg})">${esc(text)}</text>
<path class="f-none" d="${icon}" style="stroke:var(--${fg})" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>`;
  return doc({ w: W, h: H, title: b.label, body });
}

/* ---------------------------------------------------------------- figures */

/**
 * The six figures as one table: a row per figure, its title and caption at the left, its drawing
 * on graph paper at the right. Narrow: each drawing sits in a band above its text.
 */
function figuresSheet(narrow) {
  const W = narrow ? NARROW : WIDE;
  const X = 5;
  const Y = 3;
  const R = RADIUS.panel;
  const cw = W - X * 2;
  // The art functions draw in a box 248 wide that starts at x 16, centred on y 60.
  const f0 = narrow
    ? { s: 1, pad: 16, title: 16, desc: 13, lh: 18.5, tw: cw - 32, band: 100 }
    : { s: 1.1, pad: 28, title: 18, desc: 13.5, lh: 19, artW: 290, tw: cw - 290 - 56 };
  const laid = FIGURES.map((f) => ({ f, lines: balanced((width) => wrap(f.desc, width, f0.desc), f0.tw, 0.6) }));
  const most = Math.max(...laid.map((l) => l.lines.length));
  if (most > 4) throw new Error('figures: a description needs more than four lines');
  // Rows are a whole number of grid squares high, so the paper lines up with every row.
  const rowH = Math.ceil((narrow ? f0.band + 68 + (most - 1) * f0.lh + 18 : 77 + (most - 1) * f0.lh + 22) / 10) * 10;
  const H = Y * 2 + rowH * laid.length;
  const ch = H - Y * 2;
  const artX = narrow ? X : X + cw - f0.artW;

  let rows = '';
  laid.forEach(({ f, lines }, index) => {
    if (sansWidth(f.title, f0.title, 700) > f0.tw) throw new Error(`figures: "${f.title}" is too long for one line`);
    const top = Y + index * rowH;
    const ty = top + (narrow ? f0.band : 0); // where this row's text starts
    const tx = X + f0.pad;
    const art = narrow
      ? `<g transform="translate(${n(X + (cw - 248) / 2 - 16)} ${top - Y})">${f.art()}</g>`
        + `<path class="s-rule" d="M${X} ${top + f0.band + 0.5}h${cw}"/>`
      : `<g transform="translate(${n(artX + (f0.artW - 248 * f0.s) / 2 - 16 * f0.s)} ${n(top + rowH / 2 - 60 * f0.s)}) scale(${f0.s})">${f.art()}</g>`;
    rows += `${index > 0 ? `<path class="s-rule" d="M${X} ${top + 0.5}h${cw}"/>` : ''}
${art}
<text class="mono" x="${tx}" y="${ty + (narrow ? 24 : 29)}" font-size="${TYPE.label}" letter-spacing=".9"><tspan class="f-faint">FIG. </tspan><tspan class="f-accent" font-weight="700">${String(index + 1).padStart(2, '0')}</tspan></text>
<text class="f-ink" x="${tx}" y="${ty + (narrow ? 46 : 54)}" font-size="${f0.title}" font-weight="700">${esc(f.title)}</text>
${lines.map((l, k) => `<text class="f-muted" x="${tx}" y="${n(ty + (narrow ? 68 : 77) + k * f0.lh)}" font-size="${f0.desc}">${esc(l)}</text>`).join('\n')}`;
  });

  const bands = narrow
    ? laid.map((_, k) => paper(X, Y + k * rowH, cw, f0.band)).join('')
    : paper(artX, Y, f0.artW, ch);
  const defs = `${paperDefs(artX, Y)}${HATCH}
<clipPath id="card"><rect x="${X}" y="${Y}" width="${cw}" height="${ch}" rx="${R}"/></clipPath>`;
  const body = `
<rect class="f-surface" x="${X}" y="${Y}" width="${cw}" height="${ch}" rx="${R}"/>
<g clip-path="url(#card)">${bands}</g>
${narrow ? '' : `<path class="s-rule" d="M${artX + 0.5} ${Y}v${ch}"/>`}
${rows}
<rect class="f-none s-rule" x="${X + 0.5}" y="${Y + 0.5}" width="${cw - 1}" height="${ch - 1}" rx="${R - 0.5}"/>`;
  return doc({ w: W, h: H, shown: shownWidth(narrow), title: figuresAlt(), defs, body });
}

const figuresAlt = () => FIGURES.map((f, k) => `Fig. ${k + 1}, ${f.title}. ${f.desc}`).join(' ');

// The art functions draw inside x 16..264, y 11..98.

/** Clients meet one API; behind it, each service keeps its own boundary and its own data. */
function artSystem() {
  const clients = ['web', 'mobile', 'admin'].map((name, k) => {
    const y = 30 + k * 22;
    return box(18, y, 40, 15, name) + arrow(59.5, 91, y + 8);
  }).join('');
  const services = [26, 63].map((y) =>
    boundary(150, y, 112, 30)
    + arrow(125.5, 155, y + 15.5)
    + box(156, y + 5, 48, 21, 'service')
    + `<path class="s-ink" d="M205.5 ${y + 15.5}H225" stroke-width="${STROKE.line}"/>`
    + cylinder(225, y + 7, 26, 17)).join('');
  return `${clients}${box(92, 30, 32, 59, 'API', true)}${services}`;
}

/** Servers feed a proxy that fronts the containers, and a mail service beside it. */
function artInfra() {
  let rack = '';
  for (let k = 0; k < 3; k++) {
    const y = 30 + k * 19;
    rack += `<rect class="f-surface s-ink" x="20.5" y="${y + 0.5}" width="58" height="15" rx="2" stroke-width="${STROKE.line}"/>`
      + `<circle class="${k === 0 ? 'f-accent' : 'f-ink'}" cx="29" cy="${y + 8}" r="2"/>`
      + `<path class="s-muted" d="M37 ${y + 8}h18" stroke-width="${STROKE.line}"/>`
      + `<path class="s-ink" d="M63 ${y + 4.5}v7M67.5 ${y + 4.5}v7M72 ${y + 4.5}v7" stroke-width="1"/>`;
  }
  return `${rack}
<path class="f-none s-ink" d="M79 57.5H98.5V40.5H115M98.5 57.5V80.5H115" stroke-width="${STROKE.line}"/>
<path class="f-ink" d="M121 40.5l-6.5-3v6zM121 80.5l-6.5-3v6z"/>
${box(122, 31, 42, 19, 'proxy')}
${arrow(165.5, 181, 40.5)}
${boundary(181, 26, 80, 28)}
${[188, 212, 236].map((x, k) => `<rect class="${k === 0 ? 'f-soft s-accent' : 'f-surface s-ink'}" x="${x + 0.5}" y="32.5" width="18" height="16" rx="1.5" stroke-width="${STROKE.line}"/>`).join('')}
${callout(221.5, 67, 'containers')}
<rect class="f-surface s-ink" x="122.5" y="70.5" width="32" height="20" rx="2" stroke-width="${STROKE.line}"/>
<path class="f-none s-ink" d="M123 71.5l15.5 10.5 15.5-10.5" stroke-width="${STROKE.line}" stroke-linejoin="round"/>
${callout(163, 80, 'mail', { anchor: 'start' })}
${callout(163, 91, 'SPF · DKIM · DMARC', { anchor: 'start', size: 8 })}`;
}

/** A Magento 2 module, drawn as the folders it is made of, feeding several storefronts. */
function artCommerce() {
  const tree = ['etc/', 'Api/', 'Model/', 'view/'].map((leaf, k) => {
    const y = 57 + k * 10.5;
    return `<path class="s-ink" d="M28.5 ${y}H40" stroke-width="1"/>${callout(44, n(y + 3), leaf, { anchor: 'start' })}`;
  }).join('');
  const shop = [160, 184, 208].map((x, k) =>
    `<rect class="${k === 0 ? 'f-soft s-accent' : 'f-none s-ink'}" x="${x + 0.5}" y="56.5" width="20" height="14" rx="1.5" stroke-width=".9"/>`).join('')
    + `<path class="s-muted" d="M160.5 77.5h34M160.5 83.5h22" stroke-width="${STROKE.line}"/>`
    + `<rect class="f-accent" x="208" y="76" width="21" height="8" rx="1.5"/>`;
  return `
${box(18, 27, 84, 18, 'Vendor_Module')}
<path class="f-none s-ink" d="M28.5 45.5V88.5" stroke-width="1"/>
${tree}
${arrow(104, 146, 66)}
${windowGlyph(176, 25, 84, 50)}${windowGlyph(164, 33, 84, 50)}${windowGlyph(152, 41, 84, 50, shop)}`;
}

/** Documents are indexed, the relevant parts become context, the model answers, and an agent loops back. */
function artAI() {
  const y = 45;
  const dots = [78, 86, 94].flatMap((x, a) => [37, 45, 53].map((dy, b) =>
    `<circle class="${a === 1 && b === 1 ? 'f-accent' : 'f-ink'}" cx="${x}" cy="${dy}" r="1.8"/>`)).join('');
  return `
<rect class="f-surface s-ink" x="25.5" y="31.5" width="18" height="24" rx="1.5" stroke-width="${STROKE.line}"/>
<rect class="f-surface s-ink" x="21.5" y="35.5" width="18" height="24" rx="1.5" stroke-width="${STROKE.line}"/>
<path class="s-muted" d="M25 42.5h11M25 47.5h11M25 52.5h7" stroke-width="${STROKE.line}"/>
${arrow(47, 70, y)}
<rect class="f-surface s-ink" x="72.5" y="31.5" width="27" height="27" rx="2" stroke-width="${STROKE.line}"/>${dots}
${arrow(102, 122, y)}
<rect class="f-surface s-ink" x="124.5" y="31.5" width="27" height="27" rx="2" stroke-width="${STROKE.line}"/>
<rect class="f-soft s-accent" x="128.5" y="35.5" width="19" height="5" rx="1" stroke-width=".9"/>
<rect class="f-soft s-accent" x="128.5" y="42.5" width="19" height="5" rx="1" stroke-width=".9"/>
<rect class="f-none s-ink" x="128.5" y="49.5" width="12" height="5" rx="1" stroke-width=".9"/>
${arrow(154, 174, y)}
${box(174, 31, 32, 27, 'LLM', true)}
${arrow(208.5, 228, y)}
<path class="s-ink" d="M231 37.5h30M231 43.5h30M231 49.5h30M231 55.5h17" stroke-width="${STROKE.line}"/>
${callout(32, 72, 'docs')}${callout(86, 72, 'index')}${callout(138, 72, 'context')}${callout(246, 72, 'answer')}
<path class="f-none s-muted" d="M190.5 31V17.5H86.5V26" stroke-dasharray="3 2.5" stroke-width="1"/>
<path class="f-muted" d="M86.5 31l-3-6.5h6z"/>
<rect class="f-surface" x="109" y="11" width="59" height="13"/>
${callout(138.5, 20.5, 'agent loop')}
${dimension(21.5, 261.5, 89, 'retrieval pipeline', 8)}`;
}

/** Primitives on the left, projected into the interface they are assembled into. */
function artDesign() {
  const button = (x, y, w) =>
    `<rect class="f-accent" x="${x}" y="${y}" width="${w}" height="13" rx="2"/>`
    + `<path class="s-surface" d="M${x + 8} ${y + 6.5}h${w - 16}" stroke-width="1.4" stroke-linecap="round"/>`;
  const input = (x, y, w) =>
    `<rect class="f-surface s-ink" x="${x + 0.5}" y="${y + 0.5}" width="${w}" height="12" rx="2" stroke-width="${STROKE.line}"/>`
    + `<path class="s-muted" d="M${x + 6} ${y + 6.5}h${Math.round(w * 0.4)}" stroke-width="${STROKE.line}"/>`;
  const toggle = (x, y) =>
    `<rect class="f-surface s-ink" x="${x + 0.5}" y="${y + 0.5}" width="24" height="12" rx="6" stroke-width="${STROKE.line}"/>`
    + `<circle class="f-accent" cx="${x + 18}" cy="${y + 6.5}" r="3.4"/>`;
  const ui = `<path class="f-none s-faint" d="M66 33.5L158 42.5M66.5 52L158 59M45 69.5L158 75" stroke-dasharray="2 3"/>`
    + button(158, 36, 46) + input(158, 52, 62) + toggle(158, 68)
    + `<path class="s-muted" d="M214 42.5h38M230 58.5h22M192 74.5h60" stroke-width="${STROKE.line}"/>`;
  return `
<path class="f-none s-faint" d="M66 33.5L150 41.7M66.5 52L150 58.4M45 69.5L150 74.6" stroke-dasharray="2 3"/>
${button(20, 27, 46)}${input(20, 45.5, 46)}${toggle(20, 63)}
${windowGlyph(150, 22, 112, 64, ui)}
${callout(43, 97, 'primitives')}${callout(206.5, 97, 'interface')}`;
}

/** Review, test, deliver and feedback as one loop, with the standards it runs on in the middle. */
function artLead() {
  const x = 62;
  const y = 33;
  const w = 156;
  const h = 50;
  const stops = [[98, y, 'review', -9], [182, y, 'test', -9], [182, y + h, 'deliver', 15], [98, y + h, 'feedback', 15]];
  return `
<rect class="f-none s-ink" x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}" stroke-width="1.2"/>
<path class="f-ink" d="M144 ${y}l-7-3.2v6.4zM136 ${y + h}l7-3.2v6.4zM${x + w} ${y + 29}l-3.2-7h6.4zM${x} ${y + 21}l-3.2 7h6.4z"/>
${stops.map(([sx, sy, name, dy], k) =>
    `<circle class="${k === 0 ? 'f-accent s-accent' : 'f-surface s-ink'}" cx="${sx}" cy="${sy}" r="6" stroke-width="1.2"/>${callout(sx, sy + dy, name)}`).join('')}
<text class="mono f-ink" x="140" y="${y + h / 2 + 3.4}" font-size="${TYPE.callout}" font-weight="700" text-anchor="middle">standards</text>`;
}

/* ------------------------------------------------------------- statements */

/**
 * A sentence set large next to a small drawing on graph paper.
 * Wide: the drawing sits in a column on one side. Narrow: the drawing sits on top.
 */
function statement(s, { narrow, side, artW, artH, size, sizeNarrow, weight, art }) {
  const W = narrow ? NARROW : WIDE;
  const X = 5;
  const Y = 3;
  const R = RADIUS.panel;
  const cw = W - X * 2;
  const pad = narrow ? 18 : 30;
  const fs = narrow ? sizeNarrow : size;
  const lh = Math.round(fs * 1.34);
  const subSize = narrow ? 13 : 14;
  const subLh = narrow ? 19 : 21;

  const tx = X + pad + (!narrow && side === 'left' ? artW : 0);
  const tw = cw - pad * 2 - (narrow ? 0 : artW);
  const lines = balanced((width) => richWrap(s.text, width, fs, weight), tw);
  const subs = s.sub ? balanced((width) => richWrap(s.sub, width, subSize, 400, 600), tw, 0.6) : [];

  const top = Y + (narrow ? artH : 0);
  const labelY = top + (narrow ? 26 : 29);
  const firstY = labelY + lh + 3;
  const lastY = firstY + (lines.length - 1) * lh;
  const subY = lastY + (narrow ? 27 : 29);
  const end = subs.length ? subY + (subs.length - 1) * subLh : lastY;
  const H = Math.ceil(end + (narrow ? 21 : 24) + Y);
  const ch = H - Y * 2;

  const a = narrow
    ? { x: X, y: Y, w: cw, h: artH }
    : { x: side === 'left' ? X : X + cw - artW, y: Y, w: artW, h: ch };
  const rule = narrow
    ? `M${X} ${Y + artH + 0.5}h${cw}`
    : `M${(side === 'left' ? a.x + artW : a.x) + 0.5} ${Y}v${ch}`;

  const defs = `${paperDefs(a.x, a.y)}${HATCH}
<clipPath id="card"><rect x="${X}" y="${Y}" width="${cw}" height="${ch}" rx="${R}"/></clipPath>`;
  const body = `
<rect class="f-surface" x="${X}" y="${Y}" width="${cw}" height="${ch}" rx="${R}"/>
<g clip-path="url(#card)">${paper(a.x, a.y, a.w, a.h)}</g>
${art(a)}
<path class="s-rule" d="${rule}"/>
<rect class="f-none s-rule" x="${X + 0.5}" y="${Y + 0.5}" width="${cw - 1}" height="${ch - 1}" rx="${R - 0.5}"/>
${label(tx, labelY, s.label, { cls: 'f-faint' })}
${label(tx + tw, labelY, sheetRef(s.sheet), { cls: 'f-faint', anchor: 'end' })}
${lines.map((l, k) => `<text class="f-ink" x="${tx}" y="${firstY + k * lh}" font-size="${fs}" font-weight="${weight}" letter-spacing="-.2">${richLine(l, 'class="f-accent"')}</text>`).join('\n')}
${subs.map((l, k) => `<text class="f-muted" x="${tx}" y="${subY + k * subLh}" font-size="${subSize}">${richLine(l, 'class="f-ink" font-weight="600"')}</text>`).join('\n')}`;
  return doc({ w: W, h: H, shown: shownWidth(narrow), title: statementAlt(s), defs, body });
}

const statementAlt = (s) => `${plain(s.text)}${s.sub ? ` ${plain(s.sub)}` : ''}`;

/** The years figure, drafted like a letterform: hatched, outlined, with its guide lines. */
function artYears({ x, y, w, h }) {
  const size = Math.min(88, Math.round(h * 0.5));
  const cap = size * 0.715;
  const cx = n(x + w / 2);
  const base = Math.round(y + h / 2 + cap / 2 - 9);
  const capY = n(base - cap + 0.5);
  const glyph = (attrs) =>
    `<text ${attrs} x="${cx}" y="${base}" font-size="${size}" font-weight="800" letter-spacing="-1" text-anchor="middle">${esc(YEARS)}</text>`;
  return `
<path class="f-none s-accent" d="M${x + 14} ${capY}H${x + w - 14}M${x + 14} ${base + 0.5}H${x + w - 14}" stroke-dasharray="5 4" stroke-width=".9"/>
${glyph('class="f-surface"')}
${glyph('fill="url(#hatch)"')}
${glyph(`class="f-none s-ink" stroke-width="${STROKE.heavy}" stroke-linejoin="round"`)}
${label(cx, base + 22, ABOUT.unit, { cls: 'f-ink', anchor: 'middle' })}`;
}

/** What gets published: written guides, and packages. */
function artPublish({ x, y, w, h }) {
  const cx = Math.round(x + w / 2);
  const cy = Math.round(y + h / 2) - 5;
  const px = cx - 62; // left edge of the page
  const bx = cx + 36; // centre of the package
  const by = cy + 2;
  const top = `M${bx} ${by - 24}L${bx + 28} ${by - 10}L${bx} ${by + 4}L${bx - 28} ${by - 10}Z`;
  return `
<rect class="f-surface s-ink" x="${px + 6.5}" y="${cy - 34.5}" width="40" height="54" rx="2" stroke-width="${STROKE.line}"/>
<path class="f-surface s-ink" d="M${px + 0.5} ${cy - 28.5}h29l11 11v43h-40z" stroke-width="${STROKE.line}" stroke-linejoin="round"/>
<path class="f-none s-ink" d="M${px + 29.5} ${cy - 28.5}v11h11" stroke-width="${STROKE.line}" stroke-linejoin="round"/>
<rect class="f-accent" x="${px + 7}" y="${cy - 21}" width="14" height="5" rx="1"/>
<path class="s-muted" d="M${px + 7} ${cy - 8.5}h26M${px + 7} ${cy - 1.5}h26M${px + 7} ${cy + 5.5}h26M${px + 7} ${cy + 12.5}h16" stroke-width="${STROKE.line}"/>
<path class="f-surface s-ink" d="M${bx - 28} ${by - 10}v26L${bx} ${by + 30}L${bx + 28} ${by + 16}v-26" stroke-width="${STROKE.line}" stroke-linejoin="round"/>
<path class="f-soft" d="${top}"/><path d="${top}" fill="url(#hatch)"/><path class="f-none s-ink" d="${top}" stroke-width="${STROKE.line}" stroke-linejoin="round"/>
<path class="s-ink" d="M${bx} ${by + 4}v26" stroke-width="${STROKE.line}"/>
${callout(px + 20, cy + 41, NOTES.parts[0])}${callout(bx, cy + 41, NOTES.parts[1])}`;
}

/** A few parts of a stack, and the problem they are chosen for: the stack is the shorter dimension. */
function artBeyond(cell) {
  const d = STACK.drawing;
  const w = Math.min(cell.w, 236); // keep the drawing's proportions when the cell is wide
  const x = Math.round(cell.x + (cell.w - w) / 2) + 22;
  const y = Math.round(cell.y + (cell.h - 84) / 2);
  const bw = 34;
  const bh = 26;
  const gap = 5;
  const stackEnd = x + d.parts.length * bw + (d.parts.length - 1) * gap;
  const end = x + w - 44;
  const px = stackEnd + 6;
  return `
${d.parts.map((part, k) => box(x + k * (bw + gap), y, bw, bh, part)).join('')}
<rect class="f-soft s-accent" x="${px + 0.5}" y="${y + 0.5}" width="${end - px}" height="${bh}" rx="2" stroke-width="${STROKE.line}" stroke-dasharray="4 3"/>
<text class="mono f-accent" x="${n(px + 0.5 + (end - px) / 2)}" y="${n(y + bh / 2 + 3.8)}" font-size="${TYPE.callout}" font-weight="700" text-anchor="middle">${esc(d.beyond)}</text>
<path class="f-none s-faint" d="M${x + 0.5} ${y + bh + 5}V${y + 69}M${stackEnd + 0.5} ${y + bh + 5}V${y + 43}M${end + 0.5} ${y + bh + 5}V${y + 69}" stroke-dasharray="2 3"/>
${dimension(x + 0.5, stackEnd + 0.5, y + 50, d.spans[0], 8.5)}
${dimension(x + 0.5, end + 0.5, y + 76, d.spans[1], 8.5)}`;
}

const about = (narrow) =>
  statement(ABOUT, { narrow, side: 'left', artW: 182, artH: 112, size: 23, sizeNarrow: 18.5, weight: 600, art: artYears });
const stackNote = (narrow) =>
  statement(STACK, { narrow, side: 'right', artW: 236, artH: 122, size: 30, sizeNarrow: 18.5, weight: 700, art: artBeyond });
const notes = (narrow) =>
  statement(NOTES, { narrow, side: 'right', artW: 210, artH: 110, size: 23, sizeNarrow: 18.5, weight: 600, art: artPublish });

/* ------------------------------------------------------------------ stack */

/**
 * The tools as one table: a row per group, its number and name on graph paper at the left,
 * its tools as tags at the right. Narrow: the name sits above its tags.
 */
function stackSheet(narrow) {
  const W = narrow ? NARROW : WIDE;
  const X = 5;
  const Y = 3;
  const R = RADIUS.panel;
  const cw = W - X * 2;
  const nameW = narrow ? 0 : 214; // the column that holds the group names
  const pad = narrow ? 16 : 18;
  const tagX = X + nameW + pad;
  const heading = (k, name, x, y) =>
    `<text class="mono" x="${x}" y="${y}" font-size="10" letter-spacing="1"><tspan class="f-accent" font-weight="700">${String(k + 1).padStart(2, '0')}</tspan><tspan class="f-faint"> / </tspan><tspan class="f-ink" font-weight="700">${esc(caps(name))}</tspan></text>`;

  let y = Y;
  let rows = '';
  STACK.groups.forEach((g, k) => {
    const tagY = y + (narrow ? 38 : 15);
    const tags = evenTagFlow(g.items, { x: tagX, y: tagY, maxW: cw - nameW - pad * 2 });
    if (k > 0) rows += `<path class="s-rule" d="M${X} ${y + 0.5}h${cw}"/>`;
    rows += heading(k, g.name, X + pad, narrow ? y + 25 : tagY + 15.5) + tags.svg;
    y = tags.bottom + (narrow ? 17 : 15);
  });

  const H = Math.ceil(y + Y);
  const ch = H - Y * 2;
  const defs = narrow ? '' : `${paperDefs(X, Y)}
<clipPath id="card"><rect x="${X}" y="${Y}" width="${cw}" height="${ch}" rx="${R}"/></clipPath>`;
  const body = `
<rect class="f-surface" x="${X}" y="${Y}" width="${cw}" height="${ch}" rx="${R}"/>
${narrow ? '' : `<g clip-path="url(#card)">${paper(X, Y, nameW, ch)}</g>
<path class="s-rule" d="M${X + nameW + 0.5} ${Y}v${ch}"/>`}
${rows}
<rect class="f-none s-rule" x="${X + 0.5}" y="${Y + 0.5}" width="${cw - 1}" height="${ch - 1}" rx="${R - 0.5}"/>`;
  return doc({ w: W, h: H, shown: shownWidth(narrow), title: stackAlt(), defs, body });
}

const stackAlt = () => STACK.groups.map((g) => `${g.name}: ${g.items.join(', ')}.`).join(' ');

/* ---------------------------------------------------------- closing sheet */

function closing(narrow) {
  const W = narrow ? NARROW : WIDE;
  const X = 5.5;
  const Y = 3.5;
  const cw = W - 11;
  const L = narrow ? 26 : 36; // left edge of the text
  const R = X + cw - (narrow ? 20 : 30); // right edge of the text
  const size = narrow ? 34 : 42;
  const lh = size + 2;
  const first = narrow ? 112 : 88; // baseline of the first title line
  const last = first + (CTA.title.length - 1) * lh;
  const subSize = narrow ? 13.5 : 14;
  const subLh = narrow ? 19.5 : 20;
  const subs = narrow ? CTA.sub.flatMap((s) => balanced((width) => wrap(s, width, subSize), R - L)) : CTA.sub;
  const subY = last + (narrow ? 42 : 46);
  const subEnd = subY + (subs.length - 1) * subLh;
  const btn = caps(CTA.button);
  const bw = Math.ceil(monoWidth(btn, 11.5, 1.1) + 16 + 10 + 12 + 14);
  const H = Math.ceil(narrow ? subEnd + 28 + 32 + 24 + Y : subEnd + 24 + Y);
  const ch = H - Y * 2;
  // Wide: stamp top right, button bottom right. Narrow: stamp in the top corner, button under the text.
  const bx = narrow ? L : R - bw;
  const by = narrow ? Math.round(subEnd + 28) : Math.round(Y + ch - 24 - 32);
  const sc = narrow ? { x: R - 67, y: 55, k: 0.68 } : { x: 650, y: 76, k: 1 }; // centre and scale of the stamp
  const ref = sheetRef('end');
  // The pen stroke under the last title line is scaled to that line's length.
  const k = (sansWidth(CTA.title.at(-1), size, 800) * 0.95) / 292;
  const u = (v) => n(v * k);
  const defs = `${paperDefs(X, Y)}
<clipPath id="sheet"><rect x="${X}" y="${Y}" width="${cw}" height="${ch}" rx="${RADIUS.sheet}"/></clipPath>
<filter id="ink" x="-5%" y="-15%" width="110%" height="130%"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="7" result="noise"/><feDisplacementMap in="SourceGraphic" in2="noise" scale="1.6"/></filter>`;
  const body = `
<rect class="f-surface" x="${X}" y="${Y}" width="${cw}" height="${ch}" rx="${RADIUS.sheet}"/>
<g clip-path="url(#sheet)">${paper(X, Y, cw, ch)}</g>
<rect class="f-none s-ink" x="${X}" y="${Y}" width="${cw}" height="${ch}" rx="${RADIUS.sheet}"/>
${narrow
    ? label(L, 40, CTA.label, { cls: 'f-ink', size: 9 }) + label(L, 54, ref, { cls: 'f-faint', size: 8, spacing: 0.7 })
    : label(L, 41, `${CTA.label} · ${ref}`, { cls: 'f-muted', size: 9 })}
${CTA.title.map((l, j) => `<text class="f-ink" x="${L - 2}" y="${first + j * lh}" font-size="${size}" font-weight="800" letter-spacing="-1">${esc(l)}</text>`).join('\n')}
<path class="f-none s-accent" d="M${L} ${last + 16}c${u(52)}-5 ${u(104)}-6 ${u(156)}-3.5 ${u(44)} 2 ${u(88)} 1 ${u(136)}-3" stroke-width="3" stroke-linecap="round"/>
<path class="f-none s-accent" d="M${n(L + u(34))} ${last + 21.5}c${u(64)}-3 ${u(132)}-3.5 ${u(236)}-5.5" stroke-width="1.5" stroke-linecap="round"/>
${subs.map((l, j) => `<text class="f-muted" x="${L}" y="${subY + j * subLh}" font-size="${subSize}">${esc(l)}</text>`).join('\n')}
<g transform="rotate(-6 ${sc.x} ${sc.y}) translate(${sc.x} ${sc.y}) scale(${sc.k})" filter="url(#ink)">
  <rect class="f-none s-accent" x="-98" y="-30" width="196" height="60" rx="7" stroke-width="3"/>
  <rect class="f-none s-accent" x="-92" y="-24" width="184" height="48" rx="3" stroke-width="1.1"/>
  <text class="f-accent" x="0" y="3" font-size="18" font-weight="800" letter-spacing="1.5" text-anchor="middle">${esc(caps(CTA.stamp[0]))}</text>
  <text class="mono f-accent" x="0" y="17" font-size="${narrow ? 10 : 8.5}" letter-spacing="${narrow ? 1 : 1.5}" text-anchor="middle">${esc(caps(CTA.stamp[1]))}</text>
</g>
<rect class="f-ink" x="${bx}" y="${by}" width="${bw}" height="32" rx="4"/>
<text class="mono" x="${bx + 16}" y="${by + 20.2}" font-size="11.5" letter-spacing="1.1" font-weight="600" style="fill:var(--surface)">${esc(btn)}</text>
<path class="f-none s-surface" d="M${bx + bw - 28} ${by + 16}h13M${bx + bw - 20} ${by + 11.5}l5 4.5-5 4.5" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>`;
  return doc({ w: W, h: H, shown: shownWidth(narrow), title: closingAlt(), defs, body });
}

const closingAlt = () => `${CTA.label}. ${CTA.title.join(' ')} ${CTA.sub.join(' ')} ${CTA.stamp.join(', ')}. ${CTA.button}.`;

/* ----------------------------------------------------------------- readme */

const START = '<!-- generated:start -->';
const END = '<!-- generated:end -->';

/** A drawing that swaps to its small-screen version. The files carry their own size. */
const picture = (file, alt) =>
  `<picture><source media="${SMALL_SCREEN}" srcset="assets/${file}-narrow.svg"><img src="assets/${file}.svg" alt="${esc(alt)}"></picture>`;

const linked = (href, inner) => (href ? `<a href="${esc(href)}">${inner}</a>` : inner);

/** A row of short items that only ever wraps between items, so no line starts with a separator. */
const linkRow = (items) =>
  items.map((it) => linked(it.href, esc(it.label).replace(/ /g, '&nbsp;'))).join('&nbsp;·\n  ');

function readme() {
  const buttons = BUTTONS.map((b) =>
    `  <a href="${esc(b.href)}"><img src="assets/${b.file}.svg" height="44" alt="${esc(b.label)}"></a>`).join('\n');
  const more = STACK.more.map((g) => `- **${g.name}:** ${g.items.join(', ')}`).join('\n');
  return `${START}
<!-- This part is written by scripts/build-assets.mjs. Edit the content there, then run: node scripts/build-assets.mjs -->

<p align="center"><a href="${LINKS.portfolio}">${picture('hero', heroAlt())}</a></p>

<p align="center">
${buttons}
</p>

<p align="center">${picture(ABOUT.file, statementAlt(ABOUT))}</p>

## What I do

<p align="center">${picture('figures', figuresAlt())}</p>

## Technology stack

<p align="center">
  ${picture(STACK.file, statementAlt(STACK))}
  ${picture('stack', stackAlt())}
</p>

<details>
<summary>Additional tools and technologies</summary>
<br>

${more}

The complete toolkit is on [my portfolio](${LINKS.toolkit}).

</details>

## Open source and writing

<p align="center">${picture(NOTES.file, statementAlt(NOTES))}</p>

<p align="center">
  ${NOTES.links.map(linkRow).join('<br>\n  ')}
</p>

<p align="center"><a href="${CTA.href}">${picture('cta', closingAlt())}</a></p>

<p align="center"><sub>
  ${linkRow(FOOTER)}
</sub></p>

${END}`;
}

/** Replaces the generated part of README.md and keeps whatever is written outside the markers. */
function writeReadme() {
  const file = join(ROOT, 'README.md');
  const old = existsSync(file) ? readFileSync(file, 'utf8') : '';
  const a = old.indexOf(START);
  const b = old.indexOf(END);
  if (old && (a < 0 || b < a)) {
    console.warn(`README.md has no ${START} … ${END} markers, so it was left as it is.`);
    return;
  }
  const next = old ? old.slice(0, a) + readme() + old.slice(b + END.length) : `${readme()}\n`;
  if (next !== old) writeFileSync(file, next);
  console.log(next === old ? 'README.md is up to date' : 'Updated README.md');
}

/* ------------------------------------------------------------------ write */

mkdirSync(OUT, { recursive: true });
const both = (name, draw) => [[`${name}.svg`, draw(false)], [`${name}-narrow.svg`, draw(true)]];
const files = {
  ...Object.fromEntries([
    ...both('hero', hero),
    ...both(ABOUT.file, about),
    ...both(STACK.file, stackNote),
    ...both(NOTES.file, notes),
    ...both('figures', figuresSheet),
    ...both('stack', stackSheet),
    ...both('cta', closing),
  ]),
  ...Object.fromEntries(BUTTONS.map((b) => [`${b.file}.svg`, button(b)])),
};
for (const [name, svg] of Object.entries(files)) {
  writeFileSync(join(OUT, name), svg);
}
console.log(`Wrote ${Object.keys(files).length} files to ${OUT} (theme: ${THEME})`);

if (!PREVIEW) {
  writeReadme();
  const stale = readdirSync(OUT).filter((name) => name.endsWith('.svg') && !(name in files));
  if (stale.length) console.warn(`No longer generated, delete if unused: ${stale.join(', ')}`);
}
