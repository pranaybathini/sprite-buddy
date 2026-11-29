# AGENTS.md

Guidance for AI coding agents working in this repository. Humans should start with
[CONTRIBUTING.md](CONTRIBUTING.md); this file adds the rules that are easy to break by accident.

## What this is

`sprite-buddy` is a dependency-free npm package: a `<sprite-buddy>` companion and a `<buddy-lab>`
settings page (web components), React wrappers, and a `sprite-buddy` command that adds pets to a site.
Everything runs in the visitor's browser or on the site owner's machine. There is no server.

Pets use the Codex pet format: a `pet.json` and a `spritesheet.webp` of 1536 x 1872 (version 1) or 1536 x 2288 (version 2).

## Commands

| Task | Command |
|---|---|
| Install | `npm install` (Node 22.13 or newer) |
| Everything CI checks | `npm run verify` |
| Unit tests (Vitest, jsdom) | `npm test`, or `npx vitest run test/<file>` for one file |
| Lint and format | `npm run lint`, `npm run format` |
| Types | `npm run typecheck` |
| Browser tests (Playwright) | `npm run test:e2e` |
| Built CLI and imports in plain Node | `npm run smoke` |

Run `npm run verify` before saying a change is done. It is the same gate CI uses and
`npm publish` runs it too. Report what it printed, not what you expect it to print.

## Layout

```
src/core/       pet format, loading, playback, settings, visitor pets, fetch limits (no UI)
src/elements/   <sprite-buddy> and <buddy-lab>
src/react/      thin wrappers that render the elements
src/cli/        the sprite-buddy command (init, add, list, remove, inspect)
test/           unit tests, one file per area; e2e/ holds browser tests
scripts/        build, smoke test, demo server (dev only, never published)
```

`core` never imports from `elements`. The CLI uses only the parts of `core` that need no DOM.
[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) explains how the pieces fit.

## Rules that must hold

**No runtime dependencies.** `sharp` and `react` are optional peers. Do not add a dependency; if you
think you need one, say why instead of adding it.

**All outside input is hostile.** `pet.json`, spritesheets, `index.json`, lines files, project file
names, stored visitor pets and URLs are written by someone else. [SECURITY.md](SECURITY.md) lists
what protects each one. When you change a protection, change that row in the same commit.

- Text reaches the page through text nodes (`h()` in `elements/dom.ts`). ESLint bans `innerHTML`,
  `outerHTML` and `insertAdjacentHTML`. Never build HTML from a string.
- Anything the CLI prints that came from a file, a folder name or a downloaded pet goes through
  `printable()` (one line, no control characters). `stripControls()` keeps line breaks and is only the
  last-resort filter in `cli/run.ts` and for stack traces. Do not rely on it for names.
- Anything fetched in the browser from a host the site owner picked goes through `core/limits.ts`:
  `readLimited` or `readBytes` for the size, `withTimeout` for time, `queue` for concurrency. Do not
  call `res.json()` or `res.text()` on remote content directly.
- A remote or uploaded image is checked from its header (`core/image.ts`, `imageInfo` and
  `sheetRowCount`) before anything decodes it.
- Never turn user text into a regular expression. `matchPath` is a linear scan on purpose.
- Anything written to disk must pass `assertWritable` and `fileInFolder`. Do not follow symlinks out
  of the project or pet folder.

**Elements.** Anything started in `connectedCallback` is stopped in `disconnectedCallback`. Element
members never share a name with an attribute (React and Vue would assign the property). Importing
any entry on a server must not touch browser globals; `npm run smoke` checks this.

**Styles and CSP.** Constructable stylesheets and the Web Animations API only, so strict CSP works.

## Code style

- TypeScript, strict. Prefer small functions with one job; a function that needs a long comment to
  explain its branches should be split. `init.ts` shows the pattern: one `plan<Framework>` per
  target, the file text in `templates.ts`.
- Comments say why, not what. Keep doc comments short and in plain language.
- Name things for what they are. No abbreviations beyond common ones (`url`, `id`).
- No dead code, no commented-out code, no `TODO` without an issue.
- Keep exports to what other modules use. Do not export a symbol only for a test unless the test is
  of that module's public behaviour.
- Prettier and ESLint decide formatting. Run `npm run format`, do not fight it.

## Tests

- Every fix and feature gets a test, and a fix gets one that fails without it.
- jsdom cannot lay out, animate or decode images. Anything visual or browser specific belongs in
  `e2e/`, checked in light and dark.
- Test behaviour through the public entry points. Hostile-input cases live in `test/cli-output.test.ts`, `test/limits.test.ts`
  and `test/visitor.test.ts`; add new ones next to the nearest existing case.
- Coverage thresholds are enforced in `vitest.config.ts`. Do not lower them.

## Git

- Small commits in the imperative mood, Conventional Commits style: `feat:`, `fix:`, `docs:`,
  `test:`, `refactor:`, `chore:`. One logical change per commit, tests and docs with it.
- Do not push, tag, open a PR, or run `npm publish` unless the user asked for exactly that.
- Never commit secrets, tokens, `.env` files, local tool folders, absolute home-directory paths or
  personal data other than the maintainer's public author line.
- Do not rewrite commits that are already on `origin`.

## Release

Publishing is manual: the `Publish` workflow runs `npm publish` with provenance, and npm trusts it through
a trusted publisher set up on npmjs.com, so there is no token to store. Nothing in this repository should
call it, and agents must not.

## Before you finish

1. `npm run verify` passes.
2. New outside input has a limit, a test and a row in `SECURITY.md`.
3. `CHANGELOG.md` mentions anything a user would notice.
4. `git status` shows only files you meant to change.
