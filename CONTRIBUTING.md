# Contributing

You need Node 22.13 or newer to work on the package. The published CLI supports Node 20.9 and newer.

```sh
npm install
npm run demo          # build, then open the printed address
npm run verify        # lint, types, unit tests with coverage, build, smoke test, package check
```

| Command | What it does |
|---|---|
| `npm test` | Unit tests (Vitest, jsdom) |
| `npm run coverage` | The same, failing below the coverage thresholds |
| `npm run lint` / `npm run format` | ESLint and Prettier |
| `npm run test:e2e` | Browser tests (Playwright) in Chromium, Firefox, WebKit and a phone size |
| `npm run smoke` | Runs the built CLI and imports every entry in plain Node |
| `npm run check:package` | publint and "are the types wrong" |

Install the browsers once with `npx playwright install chromium firefox webkit`.

## Expectations

- Add a test with every fix. jsdom cannot lay out, animate or decode images, so anything visual or
  browser specific belongs in `e2e/`. Check it in light and dark.
- The package has no runtime dependencies. Please keep it that way.
- Treat `pet.json`, spritesheets and lines files as untrusted input. See [SECURITY.md](SECURITY.md).
- Do not add artwork you did not make, and nothing based on existing characters.

How the code fits together: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

By taking part you agree to the [Code of Conduct](CODE_OF_CONDUCT.md).
