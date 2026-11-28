import fs from 'node:fs';
import path from 'node:path';
import { assertWritable } from './files';
import { addPet, readList } from './pets';
import type { Project } from './project';

export interface Plan {
  /** New files. A file that already exists is left as it is. */
  create: { file: string; content: string | Buffer }[];
  /** A change to an existing file, made only after the person agrees. */
  edit?: { file: string; added: string[]; next: string };
  /** Things the person has to do by hand. */
  notes: string[];
}

const doc = (body: string) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Buddy lab</title>
<link rel="icon" href="data:,">
<style>:root{color-scheme:light dark}body{margin:0;padding:32px 16px 64px;font-family:system-ui,sans-serif}h1{max-width:760px;margin:0 auto 24px}</style>
</head>
<body>
<h1>Buddy lab</h1>
${body}
</body>
</html>
`;

/** Adds lines just before the closing body tag, or returns nothing when there is no single place. */
function beforeBody(source: string, lines: string[]) {
  const at = source.lastIndexOf('</body>');
  if (at < 0) return null;
  const lineStart = source.lastIndexOf('\n', at) + 1;
  const indent = /^[ \t]*/.exec(source.slice(lineStart, at))![0];
  const eol = source.includes('\r\n') ? '\r\n' : '\n';
  const block = lines.map((l) => `${indent}  ${l}${eol}`).join('');
  return source.slice(0, at).replace(/[ \t]*$/, '') + (source.slice(0, at).trimEnd() === source.slice(0, lineStart).trimEnd() ? '' : eol) + block + indent + source.slice(at);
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

const read = (root: string, file: string) => (fs.existsSync(path.join(root, file)) ? fs.readFileSync(path.join(root, file), 'utf8') : null);
const present = (source: string) => /sprite-buddy|<Buddy\b|SpriteBuddy/.test(source);

export function planInit(project: Project, packageRoot: string): Plan {
  const { root, framework, sourceDir, publicDir } = project;
  const plan: Plan = { create: [], notes: [] };
  const pub = (file: string) => path.posix.join(publicDir, file);
  const add = (file: string, content: string | Buffer) => plan.create.push({ file, content });
  const manual = (where: string, lines: string[]) => plan.notes.push(`Add this ${where}:\n\n${lines.map((l) => `    ${l}`).join('\n')}\n`);
  const insert = (file: string, lines: string[], transform?: (s: string) => string) => {
    const source = read(root, file);
    if (source !== null && present(source)) return plan.notes.push(`${file} already has the buddy, so it was left alone.`);
    const next = source === null ? null : beforeBody(transform ? transform(source) : source, lines);
    if (next === null) return manual(`to ${file}, just before </body>`, lines);
    plan.edit = { file, added: lines, next };
  };
  const vendor = () => add(pub('sprite-buddy/sprite-buddy.js'), fs.readFileSync(path.join(packageRoot, 'dist/browser.js')));
  const labHtml = () => add(pub('buddy-lab.html'), doc(`<buddy-lab pets="pets/index.json"></buddy-lab>\n<sprite-buddy pets="pets/index.json"></sprite-buddy>\n<script type="module" src="sprite-buddy/sprite-buddy.js"></script>`));
  const attrs = 'pets="/pets/index.json" lab-url="/buddy-lab"';

  if (framework === 'next-app' || framework === 'next-pages') {
    const ext = project.typescript ? 'tsx' : 'jsx';
    const app = framework === 'next-app';
    const componentDir = app ? `${sourceDir}/_buddy` : path.posix.join(path.posix.dirname(sourceDir), 'components');
    add(
      `${componentDir}/Buddy.${ext}`,
      `'use client';\n\nimport { SpriteBuddy } from 'sprite-buddy/react';\n\nexport default function Buddy() {\n  return <SpriteBuddy pets="/pets/index.json" labUrl="/buddy-lab" />;\n}\n`,
    );
    const page = `import { BuddyLab } from 'sprite-buddy/react';\n\nexport default function BuddyLabPage() {\n  return (\n    <main style={{ padding: '32px 16px 64px' }}>\n      <h1 style={{ maxWidth: 760, margin: '0 auto 24px' }}>Buddy lab</h1>\n      <BuddyLab pets="/pets/index.json" />\n    </main>\n  );\n}\n`;
    add(app ? `${sourceDir}/buddy-lab/page.${ext}` : `${sourceDir}/buddy-lab.${ext}`, page);
    const target = app ? ['tsx', 'jsx', 'js'].map((e) => `${sourceDir}/layout.${e}`).find((f) => read(root, f) !== null) : undefined;
    if (target) {
      const importLine = "import Buddy from './_buddy/Buddy';";
      insert(target, ['<Buddy />'], (s) => addImport(s, importLine));
      if (plan.edit) plan.edit.added = [importLine, '<Buddy />'];
    } else if (app) manual('to your root layout', ["import Buddy from './_buddy/Buddy';", '<Buddy />']);
    else manual(`to ${sourceDir}/_app.${ext}`, ["import Buddy from '../components/Buddy';", '<Buddy />   // next to <Component {...pageProps} />']);
  } else if (framework === 'astro') {
    add('src/components/Buddy.astro', `<sprite-buddy ${attrs}></sprite-buddy>\n<script>\n  import 'sprite-buddy/element';\n</script>\n`);
    add(
      'src/pages/buddy-lab.astro',
      `---\nimport Buddy from '../components/Buddy.astro';\n---\n\n${doc(`<buddy-lab pets="/pets/index.json"></buddy-lab>\n<Buddy />`)}`,
    );
    const dir = path.join(root, 'src/layouts');
    const layouts = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith('.astro') && read(root, `src/layouts/${f}`)!.includes('</body>')) : [];
    const importLine = "import Buddy from '../components/Buddy.astro';";
    if (layouts.length === 1 && /^---\r?\n/.test(read(root, `src/layouts/${layouts[0]}`)!)) {
      insert(`src/layouts/${layouts[0]}`, ['<Buddy />'], (s) => s.replace(/^---(\r?\n)/, `---$1${importLine}$1`));
      if (plan.edit) plan.edit.added = [importLine, '<Buddy />'];
    } else manual('to your layout', [importLine, '<Buddy />']);
  } else if (framework === 'vite') {
    // the lab is a static page, so it needs no change to the build setup
    vendor();
    labHtml();
    insert('index.html', ['<sprite-buddy pets="/pets/index.json" lab-url="/buddy-lab.html"></sprite-buddy>', '<script type="module">', "  import 'sprite-buddy/element';", '</script>']);
  } else if (framework === 'html') {
    vendor();
    labHtml();
    insert('index.html', ['<sprite-buddy pets="pets/index.json" lab-url="buddy-lab.html"></sprite-buddy>', '<script type="module" src="sprite-buddy/sprite-buddy.js"></script>']);
    plan.notes.push('For pages in other folders, use paths that start with / or add the correct ../ in front.');
  } else {
    manual('to your site, in code that runs in the browser', ["import 'sprite-buddy/element';", `<sprite-buddy ${attrs}></sprite-buddy>`]);
    manual('on a settings page at /buddy-lab', ['<buddy-lab pets="/pets/index.json"></buddy-lab>']);
  }
  if (!project.installed && framework !== 'html') plan.notes.unshift('Install the package: npm install sprite-buddy');
  return plan;
}

export interface InitOptions {
  packageRoot: string;
  dryRun?: boolean;
  /** Asks before an existing file is changed. */
  confirm(question: string): Promise<boolean>;
  log(line: string): void;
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
    log(`\n${file} needs these lines:\n${added.map((l) => `  + ${l}`).join('\n')}\n`);
    if (!dryRun && (await opts.confirm(`Add them to ${file}?`))) {
      assertWritable(root, path.join(root, file));
      fs.writeFileSync(path.join(root, file), next);
      log(`  updated  ${file}`);
    } else if (!dryRun) log(`  skipped  ${file}. Add the lines yourself when you are ready.`);
  }
  if (plan.notes.length) log(`\n${plan.notes.join('\n')}`);
  return plan;
}
