---
title: Frameworks
description: Next.js, React, Astro, Vite, Vue, Svelte and plain HTML.
order: 2
---

The `init` command sets up Next.js and Astro and Vite and plain HTML for you. Everything it does can also be done by hand, as shown below.

## React and Next.js

The React wrappers are safe to render on the server, so they work in a Next.js layout as written.

```tsx
import { SpriteBuddy, BuddyLab } from 'sprite-buddy/react';

// in your layout
<SpriteBuddy pets="/pets/index.json" labUrl="/buddy-lab" onPetClick={(pet) => openSearch()} />

// on your settings page
<BuddyLab pets="/pets/index.json" />
```

The props mirror the attributes. In React the `features`, `sitemap`, `searchIndex`, `lines` and `hideOn` props are all available. `features` accepts either a list of names or a string.

## Vite, Astro, Vue, Svelte and others

Importing the element defines both custom elements and is safe to run on the server.

```js
import 'sprite-buddy/element';
```

```html
<sprite-buddy pets="/pets/index.json" lab-url="/buddy-lab"></sprite-buddy>
```

In Vue you need to tell the compiler that `sprite-buddy` and `buddy-lab` are custom elements.

## Plain HTML

```html
<script type="module" src="https://unpkg.com/sprite-buddy@0.1.1/dist/browser.js"></script>
<sprite-buddy></sprite-buddy>
```

## Without the elements

If you only want to draw a pet inside your own element, use the player directly.

```ts
import { loadPet, PetPlayer } from 'sprite-buddy';

const pet = await loadPet('/pets/blip');
const player = new PetPlayer(document.getElementById('here')!, pet, { width: 96 });
player.setState('wave');
```

The [home page](/) uses exactly this to show every animation of a pet.
