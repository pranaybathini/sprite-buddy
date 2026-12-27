# Changelog

## Unreleased

- The website now provides a multi-size favicon at a stable URL.

## 0.2.0 (2026-12-24)

The buddy can now chat, if you connect it to a model of your own, the page search has a new design, and the
buttons under the buddy can be made your own. A site that sets no `chat-url` gets no chat button and sends
nothing. Pets, speech lines, attributes and the choices visitors saved with 0.1.1 keep working.

Chat (optional):

- Give `<sprite-buddy>` a `chat-url` and a chat button joins the dock. The buddy sends the conversation to that
  address and shows the reply as it arrives. The package calls no model itself and never sees a key. The address
  must be `https:`, or a path on your site; plain `http:` to another host works only for localhost.
- `sprite-buddy chat` writes the endpoint: `api/chat.ts` for plain and Vite sites, `app/api/chat/route.ts` (or
  `route.js`) for the Next.js app router. `--provider` picks the SDK: `anthropic` (default), `openai`, `google` or
  `ai-sdk`. You install that SDK and set your key and model; sprite-buddy depends on none of them. The function
  answers only the origins you list, caps requests and replies, ignores a system prompt sent by the page, limits
  each visitor on a best effort basis, and stops the model when the visitor leaves or after a minute. For other
  hosts the README describes what an endpoint has to answer.
- The chat speaks in the buddy's comic speech bubbles above the buddy, with the message box beside it, and the
  page stays usable. Two round buttons on the outline of the top bubble expand it into a dialog in the middle of
  the window, which is remembered, or close it. Older messages fold into an "earlier" button. An answer can be
  stopped, one that breaks off keeps the words that arrived, and a failed one offers Try again.
- It stays on the screen wherever the buddy is, on small phones and in short windows too. With no room beside the
  buddy, the message box goes under it. On a right-to-left page the bubbles stay at the buddy, and each message
  reads in the direction of its own language.
- Replies are drawn as Markdown: paragraphs, lists, code blocks with a copy button, bold, italic, and links that
  can only be `http` or `https`. Nothing in a reply can become markup, and a link whose words name another site
  shows where it really leads.
- `chat-greeting` sets the buddy's first words, `chat-suggestions` offers up to four short questions as buttons
  (separated by `|`), and `chat-view` picks the starting view, `docked` (default) or `dialog`. In React these are
  `chatUrl`, `chatGreeting`, `chatSuggestions` (a list works too) and `chatView`.
- Visitors can switch chat off in the menu, and in the lab when `<buddy-lab>` has the `chat-url` too. `chat` is a
  new name for `features`; a list you already have leaves chat out until you add it.

Search:

- The page search opens as a small panel next to the buddy instead of a box in the middle of a dimmed page. The
  part of a title that matches is highlighted, and a result shows a hint only when it has one of its own, no longer
  the raw path.
- Before anything is typed it offers up to five pages and the visitor's last five searches, which are kept only in
  their browser. "Reset settings" in the lab forgets them.
- When chat is on, the last row is "Ask Blip about …", with your own pet's name. It opens the chat with that question. Nothing is sent
  until it is chosen, and the question is not kept.
- It stays on the screen in a short window, such as a phone on its side. With no room above or below the buddy it
  opens at the top, in front of it. On touch screens its box has 16px letters, so an iPhone does not zoom the page.
- Escape closes the search even when the cursor has left its box, unless the visitor is typing in a field of your
  page. The Enter that ends a composed word, as in Japanese, no longer opens a result.

Buttons under the buddy:

- Each one is a CSS part (`tool`, plus `tool-search`, `tool-chat`, `tool-settings` or `tool-lab`), takes your own
  icon in a slot (`icon-search`, `icon-chat`, `icon-settings`, `icon-lab`) and your own words (`search-label`,
  `chat-label`, `settings-label`, `lab-label`). React has matching props and takes the icons as children.

Fixed:

- The `tool` CSS part named in the docs did not exist.
- The outline of the speech bubbles had small nicks on screens with ordinary resolution.
- The tooltip of the search button ran off the screen when the buddy was at the left edge.

Upgrading:

- If `init` copied `sprite-buddy/sprite-buddy.js` into your site (plain and Vite sites; under `public/` for Vite),
  delete that copy and run `init` again. An old copy has no chat, and saving a setting with it forgets a
  visitor's chat choices.
- The `Settings` type has two new fields, `chat` and `chatView`. Code that builds a whole `Settings` object by hand
  needs to add them.
- The one-file `browser.js`, which holds the chat too, grows from 89 KB to 121 KB (30 KB to 41 KB gzipped). With a
  bundler the chat is a separate chunk, fetched when a visitor first opens it.

## 0.1.1 (2026-11-29)

The code is the same as 0.1.0. This release is published from GitHub through npm trusted publishing, so
the npm page links it to the commit and workflow run that built it. The type declarations are built with
tsup 9, which writes type-only exports in a different form and renames their shared chunk; the exported
names and types are unchanged. The README's script tag now points at 0.1.1.

## 0.1.0 (2026-11-29)

First release: `<sprite-buddy>` companion, `<buddy-lab>` settings page, React wrappers, core loader
and player, and the `init`, `add`, `list`, `remove` and `inspect` commands. The `engines` field now says
Node 20.9 or newer, which is what the command line has always needed.

Lab and buddy:

- `features` now names every part the site can offer: `search`, `talk`, `pets`, `upload`, `size`, `wander`,
  `look`, `hide`, `corner` and `shortcuts`. A part that is left out has no control, no shortcut, and ignores
  a value the visitor saved earlier. The menu button and the dock disappear when nothing is left in them.
- The React `SpriteBuddy` and `BuddyLab` take `features`, `sitemap` and `searchIndex`, and `BuddyLab` takes `lines`.
- `defineSetting`, `getSetting`, `setSetting`, `onSetting` and `listSettings` let a site add its own switches
  and choices to the menu and the lab. Values stay in the visitor's browser and are checked on every read.

- A second sample pet, Ember (a small fox spirit), ships in `assets/ember` with its own lines. `npm run sample`
  draws both pets from a shared drawing kit.
- Every pet can have its own speech lines: `index.json` entries take a `lines` file, and `add` copies a
  pet's `lines.json`. A page with no match gets a random line, and a line is never repeated twice in a
  row. The `lines` attribute still applies to every pet underneath.
- Visitors can edit what each pet says on each page in `<buddy-lab>`, kept in their browser. The editor
  finds the site's pages from its links (and a sitemap named by `sitemap` or `<link rel="sitemap">`),
  has a search like a command palette, and shows one row per line with + and - buttons. `<buddy-lab>` accepts the `lines` attribute too.
- Speech bubbles are drawn as hand-made comic outlines in seven styles, with a tail aimed at the pet.
- The lab and buddy follow the site's own light or dark theme (class, `data-theme`, `color-scheme` or
  background colour, and they react when the site switches) instead of the visitor's system setting.
  `theme="light"` or `"dark"` still pins one.
- The buddy has a dock of icon buttons under it: Search, Settings and, when `lab-url` is set, a paw that opens
  the lab (all settings). Settings is one menu: the pet, a Pet Lab link, a paged pet picker, size, switches and
  the corner and hide actions. Search (also Ctrl or
  Cmd and K) opens a page search like a command palette, with the `buddy-navigate` event for single page
  apps. In `<buddy-lab>`, "Customize search" adds, renames and removes results, and "Page search" turns it off.
- `features` turns search or dialogue off for a whole site, and `search-index` gives the page search a list
  served by your own server or build. The README explains the two ways to use the package.
- Icons now come from Lucide, the set the author's site uses.
- `<buddy-lab>` is tidier: behaviour settings sit in a bordered list, with Hide and Back to corner
  buttons and a keyboard shortcuts list.
- The lab's shortcuts list leaves out the search shortcut when `features` turns search off.
- Alt+H (Option+H on a Mac) hides the buddy or brings it back, and Alt+C sends it to its corner, from
  anywhere on the page except while typing. The menu and lab show the shortcuts beside their buttons.

Hardening before release:

- Visitor pets save and removal can be confirmed in Safari; Escape closes the menu there too.
- Upload checks image dimensions before decoding; CLI output is stripped of control characters;
  Windows device names are avoided; lines files are guarded against slow patterns.
- Security audit fixes: CLI output (including `init` file names, prompts and errors) is stripped of
  control, direction and invisible characters; `matchPath` no longer uses a regular expression and
  `safeId` no longer stalls on long runs of dashes; `lab-url` shows only http, https or relative
  links; lines files are limited to 256 KB and 500 keys; remote pet lists are limited to 256 KB and
  500 pets, with timeouts, four loads at a time, and a size check from the header before a remote
  sheet is decoded; stored visitor pets are validated and the pet limit is counted inside the write;
  the demo server answers only loopback hosts and refuses dot files and links out of its folder;
  CI checkouts no longer keep credentials; `init` no longer replaces a `pets/blip` folder it did not write.
- Lint, coverage thresholds, cross-browser and accessibility tests in CI.
