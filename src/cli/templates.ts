/** The text of the files `init` writes. Kept apart from the logic that decides where they go. */

export const attrs = 'pets="/pets/index.json" lab-url="/buddy-lab"';

const page = (body: string) => `<!doctype html>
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

/** A static settings page, for plain sites and Vite. */
export const labPage = page(
  `<buddy-lab pets="pets/index.json"></buddy-lab>\n<sprite-buddy pets="pets/index.json"></sprite-buddy>\n<script type="module" src="sprite-buddy/sprite-buddy.js"></script>`,
);

export const nextBuddy = `'use client';

import { SpriteBuddy } from 'sprite-buddy/react';

export default function Buddy() {
  return <SpriteBuddy pets="/pets/index.json" labUrl="/buddy-lab" />;
}
`;

export const nextLabPage = `import { BuddyLab } from 'sprite-buddy/react';

export default function BuddyLabPage() {
  return (
    <main style={{ padding: '32px 16px 64px' }}>
      <h1 style={{ maxWidth: 760, margin: '0 auto 24px' }}>Buddy lab</h1>
      <BuddyLab pets="/pets/index.json" />
    </main>
  );
}
`;

export const astroBuddy = `<sprite-buddy ${attrs}></sprite-buddy>
<script>
  import 'sprite-buddy/element';
</script>
`;

export const astroLabPage = `---
import Buddy from '../components/Buddy.astro';
---

${page(`<buddy-lab pets="/pets/index.json"></buddy-lab>\n<Buddy />`)}`;
