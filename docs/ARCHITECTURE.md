# Architecture

Everything runs in the visitor's browser or on the site owner's machine. There is no server.

```
src/core/       pet format, loading, playback, settings, visitor pets, fetch limits (no UI)
src/elements/   <sprite-buddy> and <buddy-lab>
src/react/      thin wrappers that render the elements
src/cli/        the sprite-buddy command; `templates.ts` holds the files `init` writes
```

`core` never imports from `elements`, and the CLI only uses the parts of `core` that run without a DOM.

## The elements

`shared.ts` holds what both elements need: the pet list, settings, events, thumbnails, the `features`
switch and the site's search index. The site owner's data (files and attributes) sits under the visitor's
own choices, which are kept in `core/own-lines.ts`, `core/own-search.ts`, `core/recent.ts` and `core/settings.ts`.

| File | Job |
|---|---|
| `buddy.ts` | The companion: lifecycle, rendering and placement |
| `dock.ts` | The buttons under the companion: their parts, icon slots and words |
| `gestures.ts` | Dragging, keyboard movement and clicks |
| `walker.ts` | Wandering |
| `talker.ts` | When and what the companion says, from the site's, the pet's and the visitor's lines |
| `bubble.ts` | The comic speech bubble outline, drawn as SVG |
| `speech.ts` | The per-pet, per-page lines editor in the lab: page search and one row per line |
| `search.ts` | The page search palette opened from the dock: box on top, grouped rows, recents, and the "Ask" row that hands the words to the chat |
| `rest.ts` | Where a floating piece rests next to the buddy: which side, above or below, and how wide. The chat and the search share it |
| `markdown.ts` | Draws a reply as safe page content (text nodes and a few fixed elements; links only `http` or `https`) |
| `chat.ts` | The chat window opened from the dock, docked next to the buddy or as a dialog: one reply at a time, drawn by `markdown.ts` (the transport is `core/chat.ts`). It is loaded with `import()` the first time the chat opens, so `core/chat-endpoint.ts` (the address check) stays in the main code |
| `search-editor.ts` | "Customize search" in the lab |
| `pages.ts` | Finds the site's pages from its links and an advertised sitemap |
| `icons.ts` | Lucide icon shapes (ISC) drawn as inline SVG |
| `menu.ts` | The quick settings menu |
| `extras.ts` | Rows for the settings a site adds with `defineSetting` (the logic is in `core/extras.ts`) |
| `lab.ts` | The settings page: preview, picker and preferences |
| `upload.ts`, `own-pet.ts` | Adding, renaming and removing a visitor's pets |
| `controls.ts`, `dom.ts`, `theme.ts` | Shared controls, DOM helpers and styles |

`walker`, `talker` and `gestures` talk to the companion through a small host interface, so each can
be tested on its own.

## Data flow

1. A control calls `saveSettings`. Only values the visitor changed are stored.
2. `onSettings` fires in this tab and, through the `storage` event, in others.
3. Each element renders again from `site attributes + saved settings`.

Visitor pets are stored in IndexedDB as bytes (Safari cannot always store a `Blob`) and announced to
other tabs with a `BroadcastChannel`.

## Rules to keep

- Element members never share a name with an attribute. React and Vue would assign the property.
- Importing any entry on a server must not touch browser globals (`npm run smoke` checks it).
- Styles use constructable stylesheets, and animation uses the Web Animations API, for strict CSP.
- Untrusted text reaches the page through text nodes only. ESLint bans `innerHTML` in `src`.
- Anything started in `connectedCallback` is stopped in `disconnectedCallback`.
- Anything fetched from a host the site owner chose is size limited, time limited and loaded a few at a
  time (`core/limits.ts`), and an image is checked from its header before it is decoded.
