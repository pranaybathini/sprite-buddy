# sprite-buddy

[![npm version](https://img.shields.io/npm/v/sprite-buddy.svg)](https://www.npmjs.com/package/sprite-buddy)
[![npm downloads](https://img.shields.io/npm/dm/sprite-buddy.svg)](https://www.npmjs.com/package/sprite-buddy)
[![CI](https://github.com/pranaybathini/sprite-buddy/actions/workflows/ci.yml/badge.svg)](https://github.com/pranaybathini/sprite-buddy/actions/workflows/ci.yml)
[![types: included](https://img.shields.io/npm/types/sprite-buddy.svg)](https://www.npmjs.com/package/sprite-buddy)
[![License: MIT](https://img.shields.io/npm/l/sprite-buddy.svg)](https://github.com/pranaybathini/sprite-buddy/blob/main/LICENSE)

![A sprite buddy in the corner of a portfolio, answering a question in a speech bubble](https://raw.githubusercontent.com/pranaybathini/sprite-buddy/main/.github/preview.png)

Put an animated sprite buddy on any website. It sits in the corner, answers questions in speech
bubbles, finds pages with Ctrl or Cmd and K, and says a line about the page you are on. The answers
come from an AI model you connect or from a list you write.

The live site with docs and a demo is at [spritebuddy.pranaybathini.com](https://spritebuddy.pranaybathini.com).

- **One command** sets up Next.js, Astro, Vite or plain HTML
- **Chat, if you want it**: `npx sprite-buddy chat` writes the function for Claude, Gemini, OpenAI or the AI SDK, and your key stays on your server
- **Page search** built from your own links, with a row that hands the question to the chat
- **Two elements**: `<sprite-buddy>` (the companion) and `<buddy-lab>` (the settings page)
- **React** wrappers that are safe to render on the server
- **Works with Codex pets**: drop in a pet made for [Codex](#pet-format) (spritesheet versions 1 and 2) and it runs on your site, no conversion needed
- No runtime dependencies, about 41 KB gzipped (the one-file `browser` build), respects reduced motion, works under a strict CSP
- Private by default: visitor choices and uploaded pets stay in their browser, and only the optional chat sends anything

## Quick start

```sh
npm install sprite-buddy
npx sprite-buddy init
```

`init` copies the sample pet, creates a settings page at `/buddy-lab`, and adds the buddy to your
layout after showing you the lines and asking. It never overwrites a file, and `--dry-run` shows
what it would do.

### Let it chat

```sh
npx sprite-buddy chat --provider google   # or openai, ai-sdk, anthropic (the default)
```

It writes the function and prints which package and variables it needs. Then add
`chat-url="/api/chat"` to the buddy. More under [Chat](#chat).

### Just a script tag

```html
<script type="module" src="https://unpkg.com/sprite-buddy@0.2.0/dist/browser.js"></script>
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
| **Answers to the same questions every day** | `chat-url` points at a function with a model, or at [a list of answers you wrote](https://spritebuddy.pranaybathini.com/blog/website-chatbot-without-ai) |
| **Help inside a product** | search and chat together: the search ends with "Ask Blip about …" when no page fits |
| **Personality on a portfolio or blog** | `npx sprite-buddy init`, then give it a `lines` file with a remark per page |
| **A docs-site helper** | `<sprite-buddy features="search">` is a Ctrl or Cmd and K page search built from your links, a `sitemap` or a `search-index` |
| **Onboarding tips in a product** | per-page lines such as `/billing` say "Invoices are here" (`features="talk"`, `hide-on="/checkout*"`) |
| **A brand mascot** | draw your own Codex pet, then match it with `--buddy-*` properties and CSS parts |
| **A site visitors can make their own** | link to `<buddy-lab>`: visitors upload a pet, edit what it says and rename search results, all in their browser |
| **Strict-CSP and privacy-minded sites** | no dependencies, no inline styles, and without a `chat-url` nothing leaves the browser |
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
counts, so browsers load the pet faster. Options: `--dir`, `--cwd`, `--force`, `--yes`, `--dry-run`.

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
| `features` | What to offer at all, as a list of names (see [Choose what visitors get](#choose-what-visitors-get)). Left out, everything is on | all |
| `chat-url` | Address of your chat function. Without it there is no chat | none |
| `chat-greeting` | What the buddy says first in the chat, up to 140 characters | a short hello |
| `chat-suggestions` | Up to four short questions separated by `\|`, shown as buttons | none |
| `chat-view` | Where the chat starts: `docked` or `dialog` | `docked` |
| `lab-url` | Link to your settings page, shown in the menu | none |
| `search-label`, `chat-label`, `settings-label`, `lab-label` | Your words for a dock button: its tooltip and accessible name, up to 40 characters (see [Theming](#theming)) | `Search`, `Chat`, `Settings`, `Pet Lab` |
| `hide-on` | Comma separated paths to stay away from, e.g. `/checkout*,/play` | none |
| `inline` | Sit in the page flow instead of floating | off |
| `theme` | `light` or `dark` | follows the page: a `dark` class or `data-theme` on `<html>`, its `color-scheme`, or its background colour |

A visitor's own choices override `pet`, `size`, `wander` and `chat-view`.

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
`features` is a site decision: a part you leave out has no buttons, shortcut or settings, and a value the
visitor saved earlier for it is ignored. The visitor's own switches only choose among what you offer. Give
`<buddy-lab>` the same `features`, `lines`, `sitemap`, `search-index` and `chat-url` as your buddy.

### Choose what visitors get

`features` lists what the site offers. Leave the attribute out and everything is on. Name only what you want:

| Name | What it gives the visitor |
|---|---|
| `search` | The Ctrl or Cmd and K page search, its dock button and its switch |
| `chat` | The chat button and its switch (needs `chat-url`) |
| `talk` | Speech bubbles, the speech editor in the lab and its switch |
| `pets` | Choosing a pet: the picker in the menu and in the lab |
| `upload` | Adding their own pet in the lab (needs `pets`) |
| `size` | The S, M and L buttons |
| `wander` | The "Wander around" switch |
| `look` | The "Watch the cursor" switch |
| `hide` | Hiding the buddy, with Alt+H |
| `corner` | "Back to corner", with Alt+C |
| `shortcuts` | The keyboard shortcuts list in the lab |

```html
<!-- almost nothing: the buddy and a size choice -->
<sprite-buddy features="size"></sprite-buddy>
<!-- everything -->
<sprite-buddy></sprite-buddy>
```

When nothing is left for the menu, its button goes away, and the dock goes away when no button is left.

### Add settings of your own

Register your own switches and choices from code. They appear in the buddy's menu and in `<buddy-lab>`, are
saved in the visitor's browser and are cleared by "Reset settings". Your code reads them back:

```js
import { defineSetting, getSetting, onSetting } from 'sprite-buddy';

defineSetting({ id: 'confetti', label: 'Confetti when I save', type: 'toggle', default: true, icon: 'settings' });
defineSetting({
  id: 'voice',
  label: 'Voice',
  type: 'choice',
  choices: [
    { value: 'soft', label: 'Soft' },
    { value: 'loud', label: 'Loud' },
  ],
  default: 'soft',
});

onSetting('voice', (value) => speak(value));
if (getSetting('confetti')) launchConfetti();
```

Settings live in JavaScript, so call `defineSetting` in code that runs on every page that shows the buddy or
the lab: your layout, your app entry or a script both pages load. A settings page that is its own HTML file,
such as the `buddy-lab.html` that `init` makes for plain and Vite sites, needs the same script, or it will not
list them. The same goes for `features`: give `<buddy-lab>` the list you gave the buddy. In React, the
`SpriteBuddy` and `BuddyLab` props `features` (names or a string), `sitemap`, `searchIndex` and `lines` do this.

`defineSetting` returns a function that removes the setting, so a framework can call it when a component goes
away (`useEffect(() => defineSetting({ ... }), [])` in React). Defining the same `id` again replaces it.
`setSetting(id, value)` changes a value from your own UI. Limits: an id is lower case letters, digits and
dashes (32 at most), labels are 60 characters, a choice has up to 8 options and a site can add 12 settings.
A value outside what you defined is ignored, so a stored or edited value can never reach your code. `icon` is
the name of one of the buddy's own icons and unknown names are ignored.

What it does not do: it does not render on the server, it has no accounts, and nothing a visitor edits
is sent anywhere. If you need those, serve the files above from your own backend and read the events.

### Page search

Under the buddy there is a small dock with up to four buttons: search, chat (with `chat-url`), settings, and a paw that opens the
lab (all settings) when `lab-url` is set. Settings opens one menu with the pet picker, size and switches. Search (or Ctrl+K,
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

### Chat

Set `chat-url` (`chatUrl` in React) and the dock gets a chat button. The buddy sends the conversation to
that address and shows the reply as it arrives. The package never calls a model and never sees a key:
your own endpoint does that.

```html
<sprite-buddy chat-url="/api/chat"></sprite-buddy>
```

`sprite-buddy chat` writes the endpoint for a plain site, Vite or Next.js (app router) on Vercel. It uses
the SDK of the provider you pick, so you bring your own token and your own model:

```sh
npx sprite-buddy chat                       # Claude, with @anthropic-ai/sdk (the default)
npx sprite-buddy chat --provider openai     # OpenAI, with openai (also any OpenAI compatible service)
npx sprite-buddy chat --provider google     # Gemini, with @google/genai
npx sprite-buddy chat --provider ai-sdk     # any model, with the Vercel AI SDK and its gateway
```

The command prints what is left to do: install that SDK in your project (`npm install openai`, for
example), then set its API key, `CHAT_MODEL` (the model to use; Claude has a default) and
`CHAT_ALLOWED_ORIGINS` (the sites allowed to chat, comma separated) in your host's environment settings.
For Gemini, `gemini-3.5-flash-lite` is a good start and has a free tier. On the free tier Google may use
prompts and replies to improve its products, so visitors' messages could be used; a paid key does not do
this. sprite-buddy itself depends on none of these SDKs. The part that talks to the model is one short `reply`
function at the top of the file, so you can change provider later, or swap in any other SDK, by editing
it: it only has to yield the answer piece by piece, and hand the SDK the `signal` that stops it when the
visitor leaves or after 60 seconds. On Vercel that signal needs a line in `vercel.json`, which the command
prints. The origin check, the size limits and the rate limit
around it stay as they are. Edit `SYSTEM_PROMPT` in the file to give your buddy its personality. Turn on
your host's rate limiting as well (on Vercel: Firewall, Rate Limiting): the function's own limit is best
effort, because a public endpoint spends your money.

The chat speaks in the buddy's own speech bubbles. The buddy waves, a bubble greets the visitor, and each
answer is a bubble with its tail on the buddy; the visitor's words are small pills, older messages fold into
an "earlier" button, and a pill-shaped box opens beside the buddy. The page stays usable behind it and
ordinary speech bubbles stay quiet while it is open. Send turns into Stop during an answer, and a failed
answer offers Try again. Two round buttons on the outline of the top bubble expand the conversation into a
dialog, which the visitor's browser remembers, or close it. Escape closes it too. A site can pick
the starting view with `chat-view="dialog"` (`chatView="dialog"` in React); the visitor's own choice wins.
`chat-greeting` sets the first words and `chat-suggestions="Projects|Writing"` adds up to four tap-to-ask
buttons. When chat is on, the page search ends with an "Ask <name> about <query>" row that opens the chat
with that question; nothing is sent until it is chosen.

Any server can answer instead. The contract is small:

- The page sends `POST` with `{"messages":[{"role":"user","content":"hi"}]}` as JSON (at most 20 messages of
  2,000 characters, roles `user` and `assistant` only).
- Answer `200` with the reply as streamed `text/plain`, at most 32 KB and within 60 seconds. Any other
  status shows the visitor a plain apology.
- The system prompt belongs to the endpoint. Check the `Origin` header and keep the key on the server.

Good to know:

- **Static hosts.** GitHub Pages and plain HTML hosting have no functions. Deploy the endpoint somewhere
  else (a small Vercel project works) and point `chat-url` at it.
- **CORS.** An endpoint on another site must answer the preflight and send `Access-Control-Allow-Origin` for
  your site, never `*`. The generated function does both for the sites in `CHAT_ALLOWED_ORIGINS`.
- **Content Security Policy.** Allow the endpoint in `connect-src`, for example `connect-src 'self' https://chat.example.com`.
- `chat-url` must be `https:` or a path on your site. `http://localhost` works while developing.
- Visitors can switch chat off in the menu. Leave `chat` out of `features` to remove it for everyone.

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
list of keyboard shortcuts. It accepts `pets`, `pet`, `size`, `wander`, `lines`, `theme`, `features`,
`sitemap`, `search-index` and `chat-url`; give it the same values as your buddy. Without the `chat-url` it
has no Chat switch. It has no page title, so add your own heading.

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
For deeper changes use `::part()`: `buddy`, `pet`, `sprite`, `bubble`, `dock`, `tool`, `panel`, `search`,
`chat`, `back` on the buddy, and `stage`, `pets`, `picker`, `upload`, `settings`, `speech`, `search`,
`shortcuts` on the lab.

`tool` is every button in the dock; `tool-search`, `tool-chat`, `tool-settings` and `tool-lab` are one each.
Give a button your own icon with a child in the slot `icon-search`, `icon-chat`, `icon-settings` or
`icon-lab`, and your own words with the `*-label` attributes:

```html
<style>
  sprite-buddy::part(tool-chat) { background: #0f766e; color: #fff; }
  sprite-buddy:not(:defined) { display: none; } /* no loose icon while the script loads */
</style>
<sprite-buddy chat-url="/api/chat" chat-label="Ask us">
  <svg slot="icon-chat" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="9" /></svg>
</sprite-buddy>
```

An icon is an `<svg>` or `<img>`, drawn 16 pixels wide unless your CSS says otherwise. In React, pass it as a
child of `<SpriteBuddy>` and use `searchLabel`, `chatLabel`, `settingsLabel` and `labLabel`.

## Without the elements

```ts
import { loadPet, PetPlayer } from 'sprite-buddy';

const pet = await loadPet('/pets/blip');
const player = new PetPlayer(document.getElementById('here')!, pet, { width: 96 });
player.setState('wave');
```

## Pet format

sprite-buddy plays **Codex pets**, so a pet you already have in `~/.codex/pets/` works on your site as it is.
A pet is a folder with `pet.json` and a spritesheet (WebP or PNG, transparent).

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

The code is [MIT](https://github.com/pranaybathini/sprite-buddy/blob/main/LICENSE). Blip and Ember, the sample pets, are original to this project and released as
[CC0](https://github.com/pranaybathini/sprite-buddy/blob/main/assets/LICENSE.md). **No other pets are included.** Pets based on existing characters belong
to their rights holders, so check that you may use a pet before putting it on your site.

## More

[Architecture](https://github.com/pranaybathini/sprite-buddy/blob/main/docs/ARCHITECTURE.md) · [Contributing](https://github.com/pranaybathini/sprite-buddy/blob/main/CONTRIBUTING.md) · [Code of Conduct](https://github.com/pranaybathini/sprite-buddy/blob/main/CODE_OF_CONDUCT.md) · [Security](https://github.com/pranaybathini/sprite-buddy/blob/main/SECURITY.md) ·
[Changelog](https://github.com/pranaybathini/sprite-buddy/blob/main/CHANGELOG.md)

sprite-buddy reads the pet format used by OpenAI's Codex. It is an independent project, not
affiliated with or endorsed by OpenAI.

## Support

If this project helped you, you can [support my work](https://pranaybathini.com/support).
