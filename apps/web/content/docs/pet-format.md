---
title: Buddy format
description: What a spritesheet is and exactly how a Codex pet is laid out.
group: Buddies
order: 8
---

Sprite Buddy plays Codex pets, so a buddy you already have in `~/.codex/pets/` works on your site as it is. A buddy is a folder with two files, a `pet.json` that describes it and a transparent spritesheet in WebP or PNG.

![A spritesheet with its nine animation rows labelled](/img/spritesheet-explained.webp)

## Reading the picture

The sheet is a grid with eight columns. Each row holds one animation and a row can use up to eight frames. The rows come in a fixed order, which is how the player knows which row to play for each state.

| Row | Animation |
|---|---|
| 1 | idle |
| 2 | run right |
| 3 | run left |
| 4 | wave |
| 5 | jump |
| 6 | failed |
| 7 | waiting |
| 8 | running |
| 9 | review |

## Two versions

| | Version 1 | Version 2 |
|---|---|---|
| Sheet size | 1536 x 1872 | 1536 x 2288 |
| Grid | 8 x 9 cells of 192 x 208 | 8 x 11 |
| Extra rows | none | 16 look directions, clockwise from up |

Version 2 adds two rows of look directions so the buddy can turn its head toward your cursor.

## The description file

```json
{
  "id": "blip",
  "displayName": "Blip",
  "description": "One short sentence.",
  "spriteVersionNumber": 2,
  "spritesheetPath": "spritesheet.webp"
}
```

An optional list called `frameCounts` holds nine numbers that say how many frames each row actually uses. The `add` command writes it for you when `sharp` is installed.

## Good to know

- Buddies hosted on another domain need CORS headers on `pet.json` and on the sheet.
- A strict content security policy needs `img-src blob:` for buddies that visitors upload.
- Uploaded buddies live in that browser's storage, so clearing site data removes them.

## Licensing

The code is MIT. Blip and Ember are original to this project and released as CC0. No other buddies are included. Buddies that are based on existing characters belong to their rights holders, so check that you may use a buddy before you put it on your site.
