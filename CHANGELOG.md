# Changelog

## Unreleased

- A redesigned chat and search. The chat keeps the comic speech bubbles: an ink outline and a pointed tail to
  the buddy, in a shape that suits the moment (a thought cloud with three floating dots while it thinks, a burst
  for a short exclamation, a jagged one for an error, a round one otherwise). The composer sits beside the
  buddy, the buddy's replies are drawn as Markdown (paragraphs, lists, code blocks with a copy button, bold,
  italic, links that can only be `http` or `https`), and the expand and close buttons are two round, ink-outlined buttons
  sitting on the outline of the top bubble, with the "earlier" button on the other side, and they step off it
  when the messages scroll, so they never cover words. Older messages are quieter and fold into
  an "earlier" button; asking something new folds them again. The buddy waits while you type, works while it
  thinks, jumps for an answer and is sorry for an error.
- The expanded chat is centred in the window whatever the buddy is doing, keeps its scroll position and draft
  when you switch views, and the search lists a page once, under Recent or Suggested but not both, with a lighter
  border and a buddy that no longer covers its results.
- The page search stays on the screen in a short window, such as a phone on its side or a page zoomed to 200%.
  With no room above or below the buddy it opens at the top, in front of it.
- The compact chat stays on the screen wherever the buddy is, on small phones and in short windows too. With no
  room beside the buddy, the box to write in goes under it, where the dock was.
- The compact chat keeps showing the newest words when the buddy is near the top, and is where you left it
  after a look at the expanded chat.
- On a right-to-left page the bubbles stay at the buddy, and each message reads in the direction of its own
  language.
- Your own words in the expanded chat use `--buddy-on-accent`, so they stay readable on a light accent colour.
- On touch screens the boxes of the chat and the search have 16px letters, so an iPhone does not zoom the page
  when one gets the focus.
- Escape now closes the chat and the search wherever the focus is. Before, it only worked while the cursor was
  in the box, so it did nothing after a click on the page.
- The page search has its box at the top, compact rows with a highlighted match, no raw paths unless a result
  has its own hint, a "Suggested" group before you type and a "Recent" group of what you searched for lately
  (kept only in the visitor's browser, at most 5). The buddy looks through its magnifier while it is open, with
  the panel tucked behind its head. "Ask <name> about …" sends a sentence as written and a topic as "Tell me
  about …". Nothing in the buddy is specific to one character.
- The function `sprite-buddy chat` writes now asks the model for short, plain answers with no emoji, acted-out
  actions or filler. It is the owner's file, so it can be changed.
- Chat: give `<sprite-buddy>` a `chat-url` (`chatUrl` in React) and a chat button joins the dock. The buddy
  sends the conversation to your endpoint and shows the streamed reply as plain text. Your API key stays on
  your server, and the package calls no model itself.
- `sprite-buddy chat` writes the endpoint for you: `api/chat.ts` for plain sites and Vite, `app/api/chat/route.ts`
  for the Next.js app router. `--provider` picks the SDK it uses: `anthropic` (default), `openai`, `google`
  or `ai-sdk`. You install that SDK and set your own key and model; sprite-buddy depends on none of them.
  The function checks the `Origin`, caps message and reply sizes, ignores any system prompt sent by the
  page and rate limits per visitor on a best effort basis. It ends the call to the model when the visitor
  leaves or after 60 seconds; on Vercel that needs a line in `vercel.json`, which the command prints. For
  other hosts or SDKs the README describes the few lines the endpoint has to speak. For Gemini it suggests
  `gemini-3.5-flash-lite` and warns that the free tier may train on prompts.
- The chat rests above the buddy by default and leaves the page usable. A button in its header opens it as
  a dialog instead, and the visitor's choice is remembered; `chat-view="docked"` or `"dialog"` sets the
  starting view. On a narrow screen it becomes a sheet along the bottom.
- New `chat` feature name and a "Chat" switch in the settings menu and the lab (the lab shows it when it has
  a `chat-url` too). Visitors can switch chat off; sites can leave it out of `features`.
- The chat now speaks in the buddy's own speech bubbles. A reply is a bubble with its tail on the buddy, the
  visitor's words are small pills, older ones quieten and shrink, and a thought bubble shows while an answer is
  on its way. A compact composer takes the dock's place, the send button turns into Stop while an answer is
  coming, and a failed answer offers Try again. The pet waves when the chat opens, waits while thinking, jumps
  for an answer and looks sorry when one fails. The expanded dialog is still there and keeps the conversation
  and anything half typed.
- New `chat-greeting` and `chat-suggestions` attributes (`chatGreeting` and `chatSuggestions` in React): what the
  buddy says first, and up to four short questions (separated by `|`) shown as buttons under it.
- The page search now opens as a small floating panel above the buddy, with the box nearest it and no dimmed
  page, instead of a box in the middle of the screen. It follows the buddy when it is dragged and opens below
  it when the buddy is near the top.
- When chat is on, the search ends with an "Ask <name> about <what you typed>" row. Choosing it opens the chat
  and asks "Tell me about <query>". Nothing is sent to the chat service until that row is chosen.
- Speech bubbles can now be drawn with a steady outline, no tail, a chosen shape and without a dismiss button.
  The existing wobbling bubbles are unchanged.
- With a bundler the chat code is its own chunk, fetched the first time a visitor opens the chat, so a site
  without chat does not download it. The single `browser.js` file for a script tag has to stay one file and
  grows by about 7 KB (2.3 KB gzipped). If you copied it into your site with `init`, delete the copy and run
  `init` again to get chat.
- The `Settings` type has two new fields, `chat` and `chatView`. Code that builds a whole `Settings` object by
  hand needs to add them.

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
