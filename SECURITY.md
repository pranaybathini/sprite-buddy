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
| `javascript:` in `lab-url` | Only http, https and relative links are shown | `elements/menu.ts` |
| Losing an owner's files | `init` never overwrites; edits need consent; `remove` deletes only its own files | `cli/` |

## Limits

- Visitor pets and settings are only as private as the site's origin: other scripts on it can read them.
- The browser loader limits a pet list (256 KB, 500 pets) and a measured sheet (20 MB, size from its header), but it cannot limit a sheet that `pet.json` declares frames for, because the browser fetches that as a CSS background. Only point `pets` at hosts you trust.
- `init` copies the browser bundle into plain and Vite projects. Upgrading the package does not
  update that copy. Delete it and run `init` again.

Areas of most interest: the CLI reading or writing outside its target folders, and untrusted pet
files or lines files executing script on a page.
