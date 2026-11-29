import fs from 'node:fs';
import path from 'node:path';
import { assertWritable, printable } from './files';
import { addPet, readList } from './pets';
import type { Project } from './project';
import * as templates from './templates';

export interface Plan {
  /** New files. A file that already exists is left as it is. */
  create: { file: string; content: string | Buffer }[];
  /** A change to an existing file, made only after the person agrees. */
  edit?: { file: string; added: string[]; next: string };
  /** Things the person has to do by hand. */
  notes: string[];
}

/** Adds lines just before the closing body tag, or returns nothing when there is no single place. */
function beforeBody(source: string, lines: string[]) {
  const at = source.lastIndexOf('</body>');
  if (at < 0) return null;
  const lineStart = source.lastIndexOf('\n', at) + 1;
  const indent = /^[ \t]*/.exec(source.slice(lineStart, at))![0];
  const eol = source.includes('\r\n') ? '\r\n' : '\n';
  const block = lines.map((l) => `${indent}  ${l}${eol}`).join('');
  return (
    source.slice(0, at).replace(/[ \t]*$/, '') +
    (source.slice(0, at).trimEnd() === source.slice(0, lineStart).trimEnd() ? '' : eol) +
    block +
    indent +
    source.slice(at)
  );
}

/** A whole import statement, with or without a semicolon, possibly spread over lines. */
const IMPORT = /^import\s+(?:[\w$*{}\s,]+?\s+from\s+)?(['"])[^'"\r\n]+\1[ \t]*;?[ \t]*(?=\r?$)/gm;
/** Comments and directives such as 'use client', which must stay first. */
const PROLOGUE = /^(?:\s*(?:\/\/[^\n]*\n|\/\*[\s\S]*?\*\/|(['"])use [\w ]+\1[ \t]*;?))*[ \t]*(?:\r?\n)?/;

export function addImport(source: string, line: string) {
  const eol = source.includes('\r\n') ? '\r\n' : '\n';
  const last = [...source.matchAll(IMPORT)].at(-1);
  if (last) {
    const end = last.index + last[0].length;
    return `${source.slice(0, end)}${eol}${line}${source.slice(end)}`;
  }
  const start = PROLOGUE.exec(source)![0].length;
  return `${source.slice(0, start)}${line}${eol}${eol}${source.slice(start)}`;
}

const read = (root: string, file: string) =>
  fs.existsSync(path.join(root, file)) ? fs.readFileSync(path.join(root, file), 'utf8') : null;
const present = (source: string) => /sprite-buddy|<Buddy\b|SpriteBuddy/.test(source);

/** The pieces every framework's plan is built from. */
interface Planner {
  project: Project;
  plan: Plan;
  /** A path inside the public folder. */
  pub: (file: string) => string;
  add: (file: string, content: string | Buffer) => void;
  /** A step the person has to do by hand. */
  manual: (where: string, lines: string[]) => void;
  /** Adds lines before </body> in an existing file, or asks for it by hand. */
  insert: (file: string, lines: string[], transform?: (s: string) => string) => void;
  /** Copies the browser bundle into the site, for pages that load it as a plain script. */
  vendor: () => void;
  /** Adds the static settings page. */
  labHtml: () => void;
}

function planner(project: Project, packageRoot: string): Planner {
  const plan: Plan = { create: [], notes: [] };
  const pub = (file: string) => path.posix.join(project.publicDir, file);
  const add = (file: string, content: string | Buffer) => plan.create.push({ file, content });
  const manual = (where: string, lines: string[]) =>
    plan.notes.push(`Add this ${where}:\n\n${lines.map((l) => `    ${l}`).join('\n')}\n`);
  const insert: Planner['insert'] = (file, lines, transform) => {
    const source = read(project.root, file);
    if (source !== null && present(source))
      return void plan.notes.push(`${printable(file)} already has the buddy, so it was left alone.`);
    const next = source === null ? null : beforeBody(transform ? transform(source) : source, lines);
    if (next === null) return manual(`to ${printable(file)}, just before </body>`, lines);
    plan.edit = { file, added: lines, next };
  };
  const vendor = () =>
    add(pub('sprite-buddy/sprite-buddy.js'), fs.readFileSync(path.join(packageRoot, 'dist/browser.js')));
  const labHtml = () => add(pub('buddy-lab.html'), templates.labPage);
  return { project, plan, pub, add, manual, insert, vendor, labHtml };
}

function planNext({ project, add, manual, insert, plan }: Planner) {
  const { root, sourceDir } = project;
  const ext = project.typescript ? 'tsx' : 'jsx';
  const app = project.framework === 'next-app';
  const componentDir = app ? `${sourceDir}/_buddy` : path.posix.join(path.posix.dirname(sourceDir), 'components');
  add(`${componentDir}/Buddy.${ext}`, templates.nextBuddy);
  add(app ? `${sourceDir}/buddy-lab/page.${ext}` : `${sourceDir}/buddy-lab.${ext}`, templates.nextLabPage);
  const layout = app
    ? ['tsx', 'jsx', 'js'].map((e) => `${sourceDir}/layout.${e}`).find((f) => read(root, f) !== null)
    : undefined;
  const importLine = "import Buddy from './_buddy/Buddy';";
  if (layout) {
    insert(layout, ['<Buddy />'], (s) => addImport(s, importLine));
    if (plan.edit) plan.edit.added = [importLine, '<Buddy />'];
  } else if (app) manual('to your root layout', [importLine, '<Buddy />']);
  else
    manual(`to ${sourceDir}/_app.${ext}`, [
      "import Buddy from '../components/Buddy';",
      '<Buddy />   // next to <Component {...pageProps} />',
    ]);
}

function planAstro({ project, add, manual, plan, insert }: Planner) {
  add('src/components/Buddy.astro', templates.astroBuddy);
  add('src/pages/buddy-lab.astro', templates.astroLabPage);
  const dir = path.join(project.root, 'src/layouts');
  const layouts = fs.existsSync(dir)
    ? fs
        .readdirSync(dir)
        .filter((f) => f.endsWith('.astro') && read(project.root, `src/layouts/${f}`)!.includes('</body>'))
    : [];
  const importLine = "import Buddy from '../components/Buddy.astro';";
  const layout = layouts.length === 1 ? `src/layouts/${layouts[0]}` : undefined;
  if (layout && /^---\r?\n/.test(read(project.root, layout)!)) {
    insert(layout, ['<Buddy />'], (s) => s.replace(/^---(\r?\n)/, `---$1${importLine}$1`));
    if (plan.edit) plan.edit.added = [importLine, '<Buddy />'];
  } else manual('to your layout', [importLine, '<Buddy />']);
}

function planVite({ insert, vendor, labHtml }: Planner) {
  // the lab is a static page, so it needs no change to the build setup
  vendor();
  labHtml();
  insert('index.html', [
    '<sprite-buddy pets="/pets/index.json" lab-url="/buddy-lab.html"></sprite-buddy>',
    '<script type="module">',
    "  import 'sprite-buddy/element';",
    '</script>',
  ]);
}

function planHtml({ insert, vendor, labHtml, plan }: Planner) {
  vendor();
  labHtml();
  insert('index.html', [
    '<sprite-buddy pets="pets/index.json" lab-url="buddy-lab.html"></sprite-buddy>',
    '<script type="module" src="sprite-buddy/sprite-buddy.js"></script>',
  ]);
  plan.notes.push('For pages in other folders, use paths that start with / or add the correct ../ in front.');
}

function planOther({ manual }: Planner) {
  manual('to your site, in code that runs in the browser', [
    "import 'sprite-buddy/element';",
    `<sprite-buddy ${templates.attrs}></sprite-buddy>`,
  ]);
  manual('on a settings page at /buddy-lab', ['<buddy-lab pets="/pets/index.json"></buddy-lab>']);
}

export function planInit(project: Project, packageRoot: string): Plan {
  const p = planner(project, packageRoot);
  switch (project.framework) {
    case 'next-app':
    case 'next-pages':
      planNext(p);
      break;
    case 'astro':
      planAstro(p);
      break;
    case 'vite':
      planVite(p);
      break;
    case 'html':
      planHtml(p);
      break;
    default:
      planOther(p);
  }
  if (!project.installed && project.framework !== 'html')
    p.plan.notes.unshift('Install the package: npm install sprite-buddy');
  return p.plan;
}

export interface InitOptions {
  packageRoot: string;
  dryRun?: boolean;
  /** Asks before an existing file is changed. */
  confirm: (question: string) => Promise<boolean>;
  log: (line: string) => void;
}

export async function runInit(project: Project, opts: InitOptions) {
  const { root } = project;
  const { log, dryRun } = opts;
  log(`Project: ${project.framework}${dryRun ? ' (dry run, nothing is written)' : ''}`);
  const petsDir = path.join(root, project.publicDir, 'pets');
  if (readList(petsDir).length) log(`  kept     ${path.relative(root, petsDir)}/index.json`);
  else {
    const sample = path.join(opts.packageRoot, 'assets/blip');
    const added = await addPet(sample, { root, petsDir, dryRun, force: true, sharp: null });
    log(`  added    ${path.relative(root, added.dir)}/ (sample pet)`);
  }
  const plan = planInit(project, opts.packageRoot);
  for (const { file, content } of plan.create) {
    const target = path.join(root, file);
    if (fs.existsSync(target)) {
      log(`  kept     ${file}`);
      continue;
    }
    if (!dryRun) {
      assertWritable(root, target);
      fs.mkdirSync(path.dirname(target), { recursive: true });
      fs.writeFileSync(target, content, { flag: 'wx' });
    }
    log(`  created  ${file}`);
  }
  if (plan.edit) {
    const { file, added, next } = plan.edit;
    const shown = printable(file);
    log(`\n${shown} needs these lines:\n${added.map((l) => `  + ${l}`).join('\n')}\n`);
    if (!dryRun && (await opts.confirm(`Add them to ${shown}?`))) {
      assertWritable(root, path.join(root, file));
      fs.writeFileSync(path.join(root, file), next);
      log(`  updated  ${shown}`);
    } else if (!dryRun) log(`  skipped  ${shown}. Add the lines yourself when you are ready.`);
  }
  if (plan.notes.length) log(`\n${plan.notes.join('\n')}`);
  return plan;
}
