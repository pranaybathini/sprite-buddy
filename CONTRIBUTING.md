# Contributing

```sh
npm install
npm test            # unit tests
npm run typecheck
npm run demo        # build, then open the printed address
npm run check:package
```

- Add a test with every fix. Check anything visual in a real browser, in light and dark.
- The package has no runtime dependencies. Please keep it that way.
- Treat `pet.json`, spritesheets and lines files as untrusted input. Render text with `textContent`.
- Do not add artwork you did not make, and nothing based on existing characters.

| Folder | What it holds |
|---|---|
| `src/core` | Pet format, loader, player, settings and visitor storage |
| `src/elements` | The two web components |
| `src/react` | Thin wrappers around the elements |
| `src/cli` | The `sprite-buddy` command |
