# sprite-buddy

[![CI](https://github.com/pranaybathini/sprite-buddy/actions/workflows/ci.yml/badge.svg)](https://github.com/pranaybathini/sprite-buddy/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

![A sprite buddy in the corner of a page, beside the settings page where visitors pick a pet](.github/preview.png)

Put an animated sprite buddy on any website. It sits in the corner, can be dragged around, talks if
you give it lines, and comes with a settings page where each visitor picks a pet or adds their own.

- **One command** sets up Next.js, Astro, Vite or plain HTML
- **Two elements**: `<sprite-buddy>` (the companion) and `<buddy-lab>` (the settings page)
- **React** wrappers that are safe to render on the server
- **Plays [Codex pet](#pet-format) spritesheets**, versions 1 and 2
- No runtime dependencies, about 28 KB gzipped (the one-file `browser` build), respects reduced motion, works under a strict CSP
- Private by design: visitor choices and uploaded pets stay in their browser

## Quick start

```sh
npm install sprite-buddy
npx sprite-buddy init
```

`init` copies the sample pet, creates a settings page at `/buddy-lab`, and adds the buddy to your
layout after showing you the lines and asking. It never overwrites a file, and `--dry-run` shows
what it would do.

### Just a script tag

```html
<script type="module" src="https://unpkg.com/sprite-buddy@0.1.0/dist/browser.js"></script>
<sprite-buddy></sprite-buddy>
```

This uses the sample pet. Add `<buddy-lab></buddy-lab>` to any page for settings.

### React and Next.js

```tsx
import { SpriteBuddy, BuddyLab } from 'sprite-buddy/react';

// in your layout
<SpriteBuddy pets="/pets/index.json" labUrl="/buddy-lab" onPetClick={(pet) => openSearch()} />

// on your settings page
<BuddyLab pets="/pets/index.json" />
```

### Vite, Astro, Vue, Svelte and others

```js
import 'sprite-buddy/element'; // defines both elements, safe to import on the server
```

```html
<sprite-buddy pets="/pets/index.json" lab-url="/buddy-lab"></sprite-buddy>
```

In Vue, tell the compiler that `sprite-buddy` and `buddy-lab` are custom elements.

### Upgrading a plain or Vite site

`init` copies the buddy script into your site and never overwrites it. After upgrading, delete
`sprite-buddy/sprite-buddy.js` (under `public/` for Vite) and run `init` again.

## What people use it for

| Use it for | How |
|---|---|
| **Personality on a portfolio or blog** | `npx sprite-buddy init`, then give it a `lines` file with a remark per page |
| **A docs-site helper** | `<sprite-buddy features="search">` is a Ctrl or Cmd and K page search built from your links, a `sitemap` or a `search-index` |
| **Onboarding tips in a product** | per-page lines such as `/billing` say "Invoices are here" (`features="talk"`, `hide-on="/checkout*"`) |
| **A brand mascot** | draw your own Codex pet, then match it with `--buddy-*` properties and CSS parts |
| **A site visitors can make their own** | link to `<buddy-lab>`: visitors upload a pet, edit what it says and rename search results, all in their browser |
| **Strict-CSP and privacy-minded sites** | no dependencies, no server, no inline styles, nothing leaves the browser |
| **React, Next.js, Vite, Astro or plain HTML** | `init` sets each one up; React gets server-safe wrappers |
| **Games, kids' and education sites** | animated states (idle, running, waving and more) and `buddy.say()` for your own events |
| **A command palette with no mascot chatter** | `features="search"` keeps only the search |

## Add your own pets

```sh
npx sprite-buddy add ~/.codex/pets/<name>      # copies it to public/pets/ and lists it
npx sprite-buddy add node_modules/sprite-buddy/assets/ember   # the second sample pet
npx sprite-buddy list
npx sprite-buddy remove <id>
npx sprite-buddy inspect ~/.codex/pets/<name>  # check a folder without copying
```

Install `sharp` (`npm install -D sharp`) and `add` also shrinks the sheet and records the frame
counts, so browsers load the pet faster. Options: `--dir`, `--cwd`, `--force`, `--dry-run`.

## `<sprite-buddy>`

| Attribute | Meaning | Default |
|---|---|---|
| `pets` | A pet list (`index.json`), a pet folder or a `pet.json` URL | `/pets/index.json` (script tag: the sample pet) |
| `pet` | Id of the starting pet | first in the list |
| `size` | `S`, `M` or `L` | `M` |
| `wander` | Stroll around now and then | off |
| `lines` | URL of a speech lines file used for every pet (a pet's own file replaces the same pages) | none |
| `sitemap` | A sitemap whose pages are offered in the page search and the speech editor. A `<link rel="sitemap">` is used too | none |
| `search-index` | URL of a JSON list of search results `{ path, title, hint }` made by your server or build (see Page search) | none |
| `features` | What to offer at all: `search`, `talk`, both or neither, e.g. `features="talk"`. Left out, everything is on | `search talk` |
| `lab-url` | Link to your settings page, shown in the menu | none |
| `hide-on` | Comma separated paths to stay away from, e.g. `/checkout*,/play` | none |
| `inline` | Sit in the page flow instead of floating | off |
| `theme` | `light` or `dark` | follows the page: a `dark` class or `data-theme` on `<html>`, its `color-scheme`, or its background colour |

A visitor's own choices override `pet`, `size` and `wander`.

**Methods:** `play(state, ms?)`, `say(text, ms?)`, `hide()`, `show()`.

**Events:** `buddy-click` and `buddy-change` carry `detail.pet`; `buddy-error` carries `detail.error`.

```js
const buddy = document.querySelector('sprite-buddy');
buddy.addEventListener('buddy-click', () => openMySearch());
buddy.play('review');
buddy.say('Saved!');
```

**States:** `idle`, `runRight`, `runLeft`, `wave`, `jump` (plays once), `failed`, `waiting`,
`running`, `review`.

**Visitors can:** drag it, move it with the arrow keys (Shift for bigger steps, Home for the
corner), press Alt+H (Option+H on a Mac) to hide it or bring it back and Alt+C to send it to its corner from anywhere on the page, change pet and size, toggle behaviour, change what it says per pet and per page, hide it and
bring it back.

### Two ways to use it

**Take it as it is.** Add the element and nothing else. The buddy finds your pages from their links,
speaks the lines its pet brings, and visitors tune it in `<buddy-lab>`. Everything runs in the
browser, so there is no server to set up.

**Make parts of it yours.** Each part has a place where your own data goes, and each can come from
your server or build, or be left to the visitor's browser:

| Part | Your server or build provides | The visitor's browser keeps | Turn it off |
| --- | --- | --- | --- |
| Pets | `pets` list and the pet folders | pets they upload | not listing any |
| Dialogue | `lines` file, and a `lines` file per pet in `index.json` | their own lines per pet and page | `features` without `talk` |
| Search | `search-index` file, `sitemap`, or just your links | their own results and renames | `features` without `search` |
| Look | `--buddy-*` properties, `theme`, CSS `part`s | nothing | |
| Behaviour | `size`, `wander`, `hide-on`, and the `buddy-click`, `buddy-change` and `buddy-navigate` events | their toggles | |

Layers are applied from your site to the visitor, and the later one wins for the same page or path. A
file you serve is only data, so you can generate it from a CMS or at build time in any language.
`features` is a site decision: a part you leave out has no buttons, shortcut or settings. The visitor's
own switches ("Speech bubbles", "Page search") only choose among what you offer. Give `<buddy-lab>` the
same `features`, `lines`, `sitemap` and `search-index` as your buddy.

What it does not do: it does not render on the server, it has no accounts, and nothing a visitor edits
is sent anywhere. If you need those, serve the files above from your own backend and read the events.

### Page search

Under the buddy there is a small dock with three buttons: search, settings and pets. Search (or Ctrl+K,
Cmd+K on a Mac) opens a box that finds the site's pages from its links, and from a sitemap if the page
names one. Choosing a result goes to that path. Your own list goes in a JSON file named by `search-index`, either a list or `{ "entries": [...] }` of
`{ "path": "/pricing", "title": "Plans", "hint": "What it costs" }`, up to 200 results, and only
paths on your site are used. A single page app can take over by calling
`preventDefault()` on the `buddy-navigate` event, whose `detail.path` is the path:

```js
buddy.addEventListener('buddy-navigate', (e) => {
  e.preventDefault();
  router.push(e.detail.path);
});
```

Visitors can add their own results or rename a page in `<buddy-lab>` under "Customize search", and
switch the search off with "Page search". If your site already uses Ctrl+K for its own search, turn it
off for your visitors by leaving the setting off in the lab, or style your own shortcut differently.

### Speech lines

Every pet can have its own lines. Name a lines file for it in `index.json` (`sprite-buddy add`
does this for you when the pet folder has a `lines.json`):

```json
{ "pets": [{ "id": "blip", "name": "Blip", "path": "blip/", "lines": "blip/lines.json" }] }
```

A lines file maps pages to things to say. Keys are paths, `*` matches anything, and the most specific
key wins. `idle` lines appear now and then while someone stays on a page.

```json
{
  "/": ["Welcome! Take a look around."],
  "/blog/*": ["This one is worth reading to the end."],
  "*": ["Hello there."],
  "idle": ["Still here if you need me."]
}
```

- A page with no matching key gets a random line from everything the pet can say.
- The same line is never said twice in a row.
- The `lines` attribute still works as a file for every pet. Layers are applied in this order, and
  a page in a later layer replaces the same page from an earlier one: the `lines` attribute, then
  the pet's own file, then what the visitor wrote.
- Visitors edit all of this per pet and per page on the settings page: change a page, add a new one
  (a path that is not one means any page), or use the site's lines again. Their edits stay in their
  browser. The same goes for pets they add themselves, which start with no lines.

## `<buddy-lab>`

A preview of every animation, a pet picker, upload (drop a spritesheet, optionally with its
`pet.json`), rename and remove, behaviour settings, an editor for what each pet says on each page, and a
list of keyboard shortcuts. It accepts `pets`, `pet`, `size`, `wander`,
`lines` and `theme`; give it the same values as your buddy. It has no page title, so add your own heading.

## Theming

Set any of these on the element or a parent:

```css
sprite-buddy, buddy-lab {
  --buddy-accent: #0f766e;
  --buddy-on-accent: #fff;
  --buddy-bg: #fff;
  --buddy-surface: #f4f4f5;
  --buddy-fg: #18181b;
  --buddy-muted: #52525b;
  --buddy-border: #e4e4e7;
  --buddy-danger: #b91c1c;
  --buddy-radius: 10px;
  --buddy-font: inherit;
}
sprite-buddy { --buddy-offset: 24px; --buddy-z: 50; }
```

Setting a colour pins it in both light and dark, so scope dark values under your own dark selector.
For deeper changes use `::part()`: `pet`, `sprite`, `bubble`, `panel`, `tool`, `back` on the buddy,
and `stage`, `pets`, `picker`, `upload`, `settings` on the lab.

## Without the elements

```ts
import { loadPet, PetPlayer } from 'sprite-buddy';

const pet = await loadPet('/pets/blip');
const player = new PetPlayer(document.getElementById('here')!, pet, { width: 96 });
player.setState('wave');
```

## Pet format

A folder with `pet.json` and a spritesheet (WebP or PNG, transparent).

| | Version 1 | Version 2 |
|---|---|---|
| Sheet size | 1536 x 1872 | 1536 x 2288 |
| Grid | 8 x 9 cells of 192 x 208 | 8 x 11 |
| Extra rows | none | 16 look directions, clockwise from up |

```json
{
  "id": "blip",
  "displayName": "Blip",
  "description": "One short sentence.",
  "spriteVersionNumber": 2,
  "spritesheetPath": "spritesheet.webp"
}
```

Rows in order are the nine states above. `frameCounts` (nine numbers) is optional and added by
`add` when `sharp` is available. The pixels are only skipped when `spriteVersionNumber` is also set.

## Good to know

- Pets hosted on another domain need CORS headers on `pet.json` and the sheet.
- A strict CSP needs `img-src blob:` for pets that visitors upload.
- Uploaded pets live in that browser's storage. Clearing site data removes them.

## Pets and licensing

The code is [MIT](LICENSE). Blip and Ember, the sample pets, are original to this project and released as
[CC0](assets/LICENSE.md). **No other pets are included.** Pets based on existing characters belong
to their rights holders, so check that you may use a pet before putting it on your site.

## More

[Architecture](docs/ARCHITECTURE.md) · [Contributing](CONTRIBUTING.md) · [Code of Conduct](CODE_OF_CONDUCT.md) · [Security](SECURITY.md) ·
[Changelog](CHANGELOG.md)

sprite-buddy reads the pet format used by OpenAI's Codex. It is an independent project, not
affiliated with or endorsed by OpenAI.
