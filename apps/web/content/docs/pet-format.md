---
title: Pet format
description: Codex pets, the spritesheet layout and how to add your own pets.
order: 8
---

Sprite Buddy plays Codex pets, so a pet you already have in `~/.codex/pets/` works on your site as it is. A pet is a folder with a `pet.json` and a transparent spritesheet in WebP or PNG.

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

The rows in order are the nine animation states. `frameCounts` (nine numbers) is optional and is added by the `add` command when `sharp` is available.

## Add your own pets

```sh
npx sprite-buddy add ~/.codex/pets/<name>
npx sprite-buddy list
npx sprite-buddy remove <id>
npx sprite-buddy inspect ~/.codex/pets/<name>
```

The `add` command copies a pet to `public/pets/` and lists it. Install `sharp` with `npm install -D sharp` and it also shrinks the sheet and records the frame counts, so browsers load the pet faster. The `inspect` command checks a folder without copying anything. Options are `--dir` and `--cwd` and `--force` and `--dry-run`.

## Good to know

- Pets hosted on another domain need CORS headers on `pet.json` and the sheet.
- A strict CSP needs `img-src blob:` for pets that visitors upload.
- Uploaded pets live in that browser's storage, so clearing site data removes them.

## Pets and licensing

The code is MIT. Blip and Ember are original to this project and released as CC0. No other pets are included. Pets based on existing characters belong to their rights holders, so check that you may use a pet before putting it on your site.
