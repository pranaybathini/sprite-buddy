# Security

Please report a vulnerability privately through GitHub's "Report a vulnerability" button on the
repository's Security tab rather than in a public issue. Include steps to reproduce it.

You can expect a first reply within a week. Fixes go into the latest release, and the changelog
says what was fixed once it is out. Only the latest minor version is supported.

## What is trusted

The site owner and their code are trusted. These are not:

| Input | Where it comes from |
|---|---|
| `pet.json`, `index.json`, spritesheets | Downloaded pet folders, other domains, visitor uploads |
| Lines files | Any URL given to the `lines` attribute |
| Saved settings and stored pets | Browser storage, which other scripts on the origin can write |
| Requests to the function `sprite-buddy chat` writes | Anyone on the internet, with any headers and any body |

## Protections

| Risk | Protection | Where |
|---|---|---|
| Script injection through names, descriptions or lines | Text nodes only; `innerHTML` is banned by lint | `elements/dom.ts` |
| Breaking out of a CSS `url()` | Sheet addresses are escaped | `core/player.ts` |
| The CLI reading outside a pet folder | Paths and symlinks are confined to the folder | `cli/files.ts` |
| The CLI writing outside the project | Ids are sanitised; writes through leaving symlinks are refused | `cli/files.ts` |
| Terminal escape codes in pet names, file names and errors | Control, direction and invisible characters are removed from everything the CLI prints, and an error keeps line breaks only in its stack | `cli/files.ts`, `cli/report.ts`, `cli/run.ts` |
| Huge images exhausting memory | File size limit, and dimensions read from the header before decoding: in the CLI, in the upload form and when a remote sheet is measured (20 MB limit). A sheet the page only shows as a background, because `pet.json` declares its frames, is left to the browser | `core/image.ts`, `core/load.ts` |
| Huge JSON files, long pet lists, hosts that never answer | Size limit in the CLI and the upload form; in the browser a 256 KB limit read as a stream, at most 500 pets in a list, a timeout on every fetch and decode, and four pet loads at a time | `cli/files.ts`, `elements/upload.ts`, `core/limits.ts`, `core/load.ts` |
| A pet's own lines file | Same limits as any lines file (256 KB, timeout, 500 keys, 20 lines of 200 characters per page); only web addresses are followed; `add` cleans the file it copies | `core/lines.ts`, `core/load.ts`, `cli/pets.ts` |
| Visitor's own speech lines | Shown as text; at most 50 pets, 30 pages each, 20 lines of 200 characters per page; checked again on every read because other scripts can write storage | `core/own-lines.ts` |
| Site pages found for the lines editor | Only same-origin links and a sitemap the page names are read; the sitemap goes through `readLimited` and `withTimeout`, at most 100 pages are kept, names are shown as text | `elements/pages.ts` |
| Visitor's own search results | Shown as text; paths must start with `/` so a result can only lead to this site; at most 30 results, 60 characters of name; checked again on every read | `core/own-search.ts`, `elements/search.ts` |
| Site search index (`search-index`) | Fetched with `readLimited` and `withTimeout`; only paths starting with `/` are kept, at most 200 results, shown as text; a failed fetch is reported and can be retried | `core/search-index.ts` |
| Slow or polluting lines patterns | Patterns are matched with a linear scan, not a regular expression; at most 500 keys of 200 characters; `__proto__` ignored; lines file limited to 256 KB | `core/paths.ts`, `elements/talker.ts` |
| Site-defined settings and the values visitors keep for them | Definitions are checked when added (id, label and choice limits, at most 12); a stored value is accepted only if the definition allows it (a boolean, or one of its choices), only ids that are defined are read, stored text over 2,000 characters is ignored, and labels are shown as text | `core/extras.ts`, `elements/extras.ts` |
| Chat replies | Shown as text nodes only, in the speech bubbles and in the expanded view; read with a 32 KB limit as they stream, a 60 second timeout and one request at a time; a failed request shows a fixed message, never the endpoint's own text; the request is cancelled when the window or the element goes away | `core/chat.ts`, `core/limits.ts`, `elements/chat.ts` |
| Greeting and suggestions on the chat | `chat-greeting` is cut to 140 characters and `chat-suggestions` to 4 entries of 40 characters; all of it is shown as text, and a suggestion only sends its own words as a chat message the visitor chose to tap | `core/chat.ts`, `elements/chat.ts` |
| Words and icons a site gives the dock buttons | `search-label`, `chat-label`, `settings-label` and `lab-label` are made one line, lose their control characters and are cut to 40 characters, then only set as attributes, never as markup; an icon stays in the page and is shown through a slot marked `inert`, so nothing in it can take a click or the focus from the button | `elements/dock.ts` |
| Replies from the chat endpoint, drawn as Markdown | Only paragraphs, lists, fenced code, bold, italic, inline code and links are drawn, all as text nodes and a few fixed elements, so a reply can never add markup, a script or an image; a link must be `http` or `https` with no password in it and opens in a new tab with `noopener noreferrer nofollow`, anything else stays as the text that was written; a link whose words are the address of another site shows its real address, and characters that turn the direction of the text are dropped; the renderer scans once from the start and never builds a regular expression from the reply, so odd input stays fast; replies are cut to 32 KB before they are drawn | `elements/markdown.ts`, `test/markdown.test.ts` |
| Recent searches | What the visitor searched for is kept only in their own browser, never a question handed to the chat, at most 5 entries of 100 characters, shown as text, and read back through a check that drops anything that is not a short string; a full or blocked store is ignored | `core/recent.ts`, `test/recent.test.ts` |
| Where a chat is sent | `chat-url` must be `https:` or a path on this site (`http:` only for localhost); the request carries no cookies; a conversation is cut to 20 messages of 2,000 characters before it is sent | `core/chat-endpoint.ts`, `core/chat.ts` |
| Who may use the owner's chat key (the function `sprite-buddy chat` writes) | `Origin` must be listed in `CHAT_ALLOWED_ORIGINS`; CORS answers only a listed origin, never `*`; only `user` and `assistant` messages are kept and the page's own system prompt is ignored; 20 messages of 2,000 characters and 500 reply tokens at most, and a reply stops at 32 KB when a provider ignores that; a best effort limit of 20 requests a minute per visitor, which remembers the last 5,000 visitors by the first 64 characters of their address and does not count refused requests; provider errors are never passed on, only logged on the server | `cli/chat-template.ts`, `cli/chat.ts` |
| Huge requests to the same function | The body is read as a stream and refused with a 413 above 256 KB, before it is parsed; the buddy's longest conversation is 240 KB | `cli/chat-template.ts` |
| A model call that outlives its visitor, or a provider that never answers (the same function) | One signal ends the call when the visitor leaves, when the host stops reading the reply, or after 60 seconds; one question reaches the provider at most twice. On Vercel the visitor leaving is only reported when `supportsCancellation` is set in `vercel.json`, which the command says | `cli/chat-template.ts`, `cli/chat.ts` |
| `javascript:` in `lab-url` | Only http, https and relative links are shown | `elements/menu.ts` |
| Losing an owner's files | `init` never overwrites; edits need consent; `remove` deletes only its own files | `cli/` |

## Limits

- A public chat endpoint spends the owner's money. The generated function's limits are a floor: its per visitor
  limit lives in memory, so each running copy counts on its own. Turn on the host's rate limiting too.
- The `Origin` check keeps other websites from using the owner's chat key in a visitor's browser. A script outside
  a browser can send any `Origin`, so only the rate limit and the size caps stop it.
- The function tells visitors apart by `x-forwarded-for`. That is only true behind a host or proxy that overwrites
  the header, as Vercel does. On a server that passes on what the visitor sent, a script can invent a new address
  for every request and the per visitor limit does not hold it back.
- Visitor pets and settings are only as private as the site's origin: other scripts on it can read them.
- The browser loader limits a pet list (256 KB, 500 pets) and a measured sheet (20 MB, size from its header), but it cannot limit a sheet that `pet.json` declares frames for, because the browser fetches that as a CSS background. Only point `pets` at hosts you trust.
- `init` copies the browser bundle into plain and Vite projects. Upgrading the package does not
  update that copy. Delete it and run `init` again.

Areas of most interest: the CLI reading or writing outside its target folders, and untrusted pet
files or lines files executing script on a page.
