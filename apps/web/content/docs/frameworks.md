---
title: Frameworks
description: The exact lines for Next.js and React and Astro and Vite and Vue and plain HTML.
group: Start here
order: 3
---

The setup command handles the common cases, yet it helps to know what it does so you can place the buddy exactly where you want it. The idea is the same everywhere. You load the package once and then put the `<sprite-buddy>` element in a layout that appears on every page.

## React and Next.js

The React wrappers are safe to render on the server, so they work in a Next.js layout without a `use client` line of your own.

```tsx
import { SpriteBuddy, BuddyLab } from 'sprite-buddy/react';

// in your layout
<SpriteBuddy pets="/pets/index.json" labUrl="/buddy-lab" chatUrl="/api/chat" />

// on your settings page
<BuddyLab pets="/pets/index.json" chatUrl="/api/chat" />
```

Leave `chatUrl` out if you do not want the [chat](/docs/chat). Every attribute in [Attributes and methods](/docs/attributes) is also a prop. The `features` prop accepts either a list of names or a string.

## Vite and Astro and others

Importing the element defines both custom elements and is safe to run on the server. After that you write the element as plain HTML.

```js
import 'sprite-buddy/element';
```

```html
<sprite-buddy pets="/pets/index.json" lab-url="/buddy-lab"></sprite-buddy>
```

## Vue and Svelte

Both work the same way as Vite. Vue needs one extra step because its compiler warns about elements it does not know, so tell it that `sprite-buddy` and `buddy-lab` are custom elements in your Vue config.

## Plain HTML

```html
<script type="module" src="https://unpkg.com/sprite-buddy@0.2.0/dist/browser.js"></script>
<sprite-buddy></sprite-buddy>
```

## The chat function

The buddy is the same everywhere, and only the function behind the chat depends on your framework.

| Framework | Where the function goes |
|---|---|
| Next.js App Router | `app/api/chat/route.ts`, written by `npx sprite-buddy chat` |
| Vite or plain HTML on Vercel | `api/chat.ts`, written by the same command |
| Astro, SvelteKit, Nuxt and others | Your own server route. The command prints what it has to do |
| GitHub Pages and other static hosts | A small project somewhere else, with its full `https` address in `chat-url` |

## Using the player on its own

If all you want is to draw a buddy inside your own element without the floating companion there is a small player.

```ts
import { loadPet, PetPlayer } from 'sprite-buddy';

const pet = await loadPet('/pets/blip');
const player = new PetPlayer(document.getElementById('here')!, pet, { width: 96 });
player.setState('wave');
```

The nine animations on the [home page](/) are made exactly this way.
