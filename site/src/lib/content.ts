// Build-time content loader. Reads ../content (read-only) and shapes it for pages.
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import matter from 'gray-matter';
import { marked } from 'marked';

export const CONTENT_DIR = resolve(process.env.CONTENT_DIR || join(process.cwd(), '../content'));
export const SKILLS_DIR = resolve(process.env.SKILLS_DIR || join(process.cwd(), '../skills'));

const BASE = (import.meta.env.BASE_URL || '/').replace(/\/?$/, '/');
/** Prefix an internal path with the configured base path. */
export const url = (p = '') => BASE + p.replace(/^\//, '');

// ---------- Types ----------
export interface Group {
  id: string;
  name: string;
  answer?: string;
  question?: string;
  poster_text?: string;
  methods: string[];
}
export interface Phase {
  id: string;
  n: number;
  name: string;
  question: string;
  poster_text?: string;
  outro?: string;
  groups: Group[];
}
export interface Method {
  id: string;
  n: number;
  slug: string;
  title: string;
  phase: string;
  poster_groups: string[];
  also_in: string[];
  on_poster: boolean;
  goal: string;
  hcd_stages: string[];
  simplicity: number;
  effectiveness: number;
  time: string;
  team_size: string;
  research_type: string;
  materials: string[];
  steps: string[];
  tips: string[];
  related_worksheets: string[];
  source: string;
  body: string;
  sections: { title: string; html: string; slug: string }[];
  timeBucket: string;
  teamBucket: string;
}
export interface Worksheet {
  slug: string;
  title: string;
  description: string;
  methods: string[];
  fields: string[];
  preview?: string;
  source: string;
  body: string;
}

// ---------- Phase presentation ----------
export const PHASE_META: Record<string, { short: string; color: string; ink: string; blurb: string; icon: string }> = {
  foundations: {
    short: 'Foundations',
    color: '#FFE27A',
    ink: '#5C4A00',
    icon: '◐',
    blurb: 'The theory and framing to get right before any research starts.',
  },
  research: {
    short: 'Research',
    color: '#9FD0FF',
    ink: '#0B3D6B',
    icon: '◎',
    blurb: 'Understand people and context, light or deep depending on the problem.',
  },
  ideate: {
    short: 'Ideate',
    color: '#FFB3D9',
    ink: '#6E1144',
    icon: '✳',
    blurb: 'Go wide. Many ideas, including the crazy ones, before choosing.',
  },
  prototype: {
    short: 'Prototype',
    color: '#CDBDFF',
    ink: '#3B227A',
    icon: '▱',
    blurb: 'Make ideas tangible quickly and put them in front of users.',
  },
  'design-launch': {
    short: 'Design & Launch',
    color: '#FFC79A',
    ink: '#6B3300',
    icon: '◭',
    blurb: 'Design the MVP, test before code, hand off and go to market.',
  },
  'improve-measure': {
    short: 'Improve & Measure',
    color: '#9EF2C4',
    ink: '#0D5233',
    icon: '◢',
    blurb: 'Improve the live product and measure the impact of your work.',
  },
};

// ---------- Loading ----------
const read = (p: string) => readFileSync(join(CONTENT_DIR, p), 'utf8');

let _poster: any;
export function poster() {
  if (!_poster) _poster = JSON.parse(read('poster.json'));
  return _poster as {
    title: string;
    description: string;
    root_question: string;
    phases: Phase[];
    unplaced: { method: string; suggested_phase: string; suggested_group: string; note: string }[];
    tree: any;
    methods: any[];
    worksheets: any[];
  };
}
export const phases = (): Phase[] => poster().phases;
export const phaseById = (id: string) => phases().find((p) => p.id === id)!;
export function groupByPath(path: string): { phase: Phase; group: Group } | undefined {
  const [pid, gid] = path.split('/');
  const phase = phases().find((p) => p.id === pid);
  const group = phase?.groups.find((g) => g.id === gid);
  return phase && group ? { phase, group } : undefined;
}

function timeBucket(t: string): string {
  const s = t.toLowerCase();
  if (!s || s === 'n/a' || s === '-') return 'framework';
  if (/(day|week)/.test(s)) return 'days';
  const nums = (s.match(/\d+/g) || []).map(Number);
  const max = nums.length ? Math.max(...nums) : 0;
  if (/hour/.test(s)) return max <= 2 ? 'hour' : 'hours';
  // minutes
  if (/\+/.test(s) && max <= 15) return 'quick';
  if (max <= 30) return 'quick';
  return 'hour';
}
export const TIME_BUCKETS: [string, string][] = [
  ['quick', 'Under 30 min'],
  ['hour', '30 min to 2 hours'],
  ['hours', 'Half or full day'],
  ['days', 'Days or weeks'],
  ['framework', 'No set time'],
];

function teamBucket(t: string): string {
  const s = t.toLowerCase().trim();
  if (!s || s === 'n/a' || s === '0' || s === '-') return 'none';
  if (/researcher/.test(s)) return 'solo';
  if (/team|everybody|owners|stakeholder/.test(s)) return 'team';
  const nums = (s.match(/[\d,]+/g) || []).map((n) => Number(n.replace(/,/g, '')));
  const max = nums.length ? Math.max(...nums) : 0;
  if (max <= 10 && !/\+/.test(s)) return 'small';
  if (max < 10 && /\+/.test(s)) return 'small';
  return 'large';
}
export const TEAM_BUCKETS: [string, string][] = [
  ['solo', 'Solo researcher'],
  ['team', 'Your team and stakeholders'],
  ['small', '3 to 10 participants'],
  ['large', '10+ participants'],
  ['none', 'No participants needed'],
];

const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

let _methods: Method[];
export function methods(): Method[] {
  if (_methods) return _methods;
  const dir = join(CONTENT_DIR, 'methods');
  _methods = readdirSync(dir)
    .filter((f) => f.endsWith('.md'))
    .sort()
    .map((f) => {
      const { data, content } = matter(readFileSync(join(dir, f), 'utf8'));
      const m = data as any;
      return {
        ...m,
        id: String(m.id),
        n: Number(m.id),
        team_size: String(m.team_size ?? 'n/a'),
        time: String(m.time ?? 'n/a'),
        body: content,
        sections: methodSections(content),
        timeBucket: timeBucket(String(m.time ?? '')),
        teamBucket: teamBucket(String(m.team_size ?? '')),
      } as Method;
    });
  return _methods;
}
export const methodById = (id: string) => methods().find((m) => m.id === id)!;

let _worksheets: Worksheet[];
export function worksheets(): Worksheet[] {
  if (_worksheets) return _worksheets;
  const dir = join(CONTENT_DIR, 'worksheets');
  _worksheets = readdirSync(dir)
    .filter((f) => f.endsWith('.md'))
    .map((f) => {
      const { data, content } = matter(readFileSync(join(dir, f), 'utf8'));
      return { ...(data as any), methods: (data.methods || []).map(String), body: content } as Worksheet;
    })
    .sort((a, b) => a.title.localeCompare(b.title));
  return _worksheets;
}
export const worksheetBySlug = (s: string) => worksheets().find((w) => w.slug === s);

// ---------- Markdown ----------
/** Rewrite the relative links used in content/ to site routes. */
export function rewriteLinks(html: string) {
  return html
    .replace(/href="(?:\.\.\/)?methods\/(\d\d)-([a-z0-9-]+)\.md"/g, (_m, _id, slug) => `href="${url(`methods/${slug}/`)}"`)
    .replace(/href="(?:\.\.\/)?worksheets\/([a-z0-9-]+)\.md"/g, (_m, slug) => `href="${url(`worksheets/${slug}/`)}"`)
    .replace(/href="(https?:[^"]+)"/g, 'href="$1" target="_blank" rel="noopener"');
}
export const md = (s: string) => rewriteLinks(marked.parse(s, { async: false }) as string);
export const mdInline = (s: string) => rewriteLinks(marked.parseInline(s, { async: false }) as string);

const DROP = new Set(['Where it sits on the poster', 'Worksheets', 'Figures in the original guide']);
function methodSections(body: string) {
  // Remove H1, intro quote and meta table (rendered from frontmatter), and the source footer.
  const main = body.split(/\n---\n_Source/)[0];
  const parts = main.split(/\n## /).slice(1);
  return parts
    .map((p) => {
      const nl = p.indexOf('\n');
      const title = p.slice(0, nl).trim();
      return { title, slug: slugify(title), html: md(p.slice(nl + 1)) };
    })
    .filter((s) => !DROP.has(s.title));
}

// ---------- Skills (optional, built by another workstream) ----------
export interface Skill {
  name: string;
  description: string;
  dir: string;
  files: string[];
}
export function skills(): Skill[] {
  if (!existsSync(SKILLS_DIR)) return [];
  const out: Skill[] = [];
  for (const name of readdirSync(SKILLS_DIR).sort()) {
    const dir = join(SKILLS_DIR, name);
    const file = join(dir, 'SKILL.md');
    if (!statSync(dir).isDirectory() || !existsSync(file)) continue;
    const { data } = matter(readFileSync(file, 'utf8'));
    const files: string[] = [];
    const walk = (d: string, rel = '') => {
      for (const f of readdirSync(d)) {
        const p = join(d, f);
        if (statSync(p).isDirectory()) walk(p, rel + f + '/');
        else files.push(rel + f);
      }
    };
    walk(dir);
    out.push({ name: String(data.name || name), description: String(data.description || ''), dir: name, files });
  }
  return out;
}

// ---------- Helpers ----------
export const pad = (n: number | string) => String(n).padStart(2, '0');
export function methodsInPhase(pid: string) {
  const ph = phaseById(pid);
  const ids = new Set(ph.groups.flatMap((g) => g.methods));
  return methods().filter((m) => ids.has(m.id) || m.phase === pid);
}
export function phaseOfMethod(m: Method) {
  return phaseById(m.phase);
}
