import fs from 'node:fs';
import path from 'node:path';

export type Framework = 'next-app' | 'next-pages' | 'astro' | 'vite' | 'sveltekit' | 'nuxt' | 'html' | 'unknown';

export interface Project {
  root: string;
  framework: Framework;
  /** Folder whose files are served from the site root, relative to `root`. */
  publicDir: string;
  /** Where Next.js or Astro keep their source, relative to `root`. */
  sourceDir: string;
  typescript: boolean;
  installed: boolean;
}

export function detectProject(root: string): Project {
  const has = (p: string) => fs.existsSync(path.join(root, p));
  let deps: Record<string, unknown> = {};
  try {
    const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8')) as {
      dependencies?: Record<string, unknown>;
      devDependencies?: Record<string, unknown>;
    };
    deps = { ...pkg.dependencies, ...pkg.devDependencies };
  } catch {
    /* a plain site has no package.json */
  }
  const base = {
    root,
    publicDir: 'public',
    sourceDir: '',
    typescript: has('tsconfig.json'),
    installed: 'sprite-buddy' in deps,
  };
  const dir = (...options: string[]) => options.find(has);
  if ('next' in deps) {
    const app = dir('app', 'src/app');
    if (app) return { ...base, framework: 'next-app', sourceDir: app };
    const pages = dir('pages', 'src/pages');
    if (pages) return { ...base, framework: 'next-pages', sourceDir: pages };
    return { ...base, framework: 'unknown' };
  }
  if ('astro' in deps) return { ...base, framework: 'astro', sourceDir: 'src' };
  if ('@sveltejs/kit' in deps) return { ...base, framework: 'sveltekit', publicDir: 'static' };
  if ('nuxt' in deps) return { ...base, framework: 'nuxt' };
  if ('vite' in deps && has('index.html')) return { ...base, framework: 'vite' };
  if (has('index.html')) return { ...base, framework: 'html', publicDir: '.' };
  return { ...base, framework: 'unknown', publicDir: has('public') || has('package.json') ? 'public' : '.' };
}
