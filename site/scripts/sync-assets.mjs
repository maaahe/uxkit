// Copies read-only assets from ../content and ../skills into public/.
// Neither source folder is modified.
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { zipSync } from 'fflate';

const root = resolve(import.meta.dirname, '..');
const content = resolve(process.env.CONTENT_DIR || join(root, '../content'));
const skills = resolve(process.env.SKILLS_DIR || join(root, '../skills'));

// 1. Worksheet previews
const previewsSrc = join(content, 'worksheets/previews');
const previewsDst = join(root, 'public/worksheets/previews');
if (existsSync(previewsSrc)) {
  rmSync(previewsDst, { recursive: true, force: true });
  mkdirSync(previewsDst, { recursive: true });
  cpSync(previewsSrc, previewsDst, { recursive: true });
  console.log(`[sync] worksheet previews → public/worksheets/previews (${readdirSync(previewsDst).length})`);
}

// 2. Skills: one zip per skill, one zip with all of them, and each SKILL.md for viewing.
const skillsDst = join(root, 'public/skills');
rmSync(skillsDst, { recursive: true, force: true });
if (existsSync(skills)) {
  mkdirSync(skillsDst, { recursive: true });
  const all = {};
  const names = readdirSync(skills).filter((n) => {
    const d = join(skills, n);
    return !n.startsWith('.') && statSync(d).isDirectory() && existsSync(join(d, 'SKILL.md'));
  });
  for (const name of names) {
    const dir = join(skills, name);
    const files = {};
    const walk = (d) => {
      for (const f of readdirSync(d)) {
        if (f === '.DS_Store' || f.startsWith('.')) continue;
        const p = join(d, f);
        if (statSync(p).isDirectory()) walk(p);
        else files[`${name}/${relative(dir, p)}`] = readFileSync(p);
      }
    };
    walk(dir);
    Object.assign(all, files);
    writeFileSync(join(skillsDst, `${name}.zip`), zipSync(files, { level: 9 }));
    mkdirSync(join(skillsDst, name), { recursive: true });
    cpSync(join(dir, 'SKILL.md'), join(skillsDst, name, 'SKILL.md'));
  }
  for (const extra of ['README.md', 'LICENSE', 'LICENSE-CONTENT.md']) {
    if (existsSync(join(skills, extra))) all[extra] = readFileSync(join(skills, extra));
  }
  writeFileSync(join(skillsDst, 'uxkit-skills.zip'), zipSync(all, { level: 9 }));
  console.log(`[sync] skills → public/skills (${names.length} zips + uxkit-skills.zip)`);
} else {
  console.log('[sync] no ../skills folder yet; the skills page will show the planned set');
}
