---
title: Make your own buddy
description: From a blank canvas to a buddy that waves on your site.
group: Buddies
order: 9
---

You do not need to be an animator to make a buddy. You need a transparent image that is the right size and a little patience. This page follows one idea from a sketch to a working buddy.

## Start with the frame

Every frame in the sheet is 192 pixels wide and 208 pixels tall. Open an image editor and make a canvas of that size. Draw your character facing the viewer with a transparent background and leave a little empty space around the edge so the animation has room to move.

## Build the idle row first

The idle animation is the first row and it is the one visitors see most. Two or three frames with a small bounce or a blink are enough. Copy the frame and move the body up or down by a few pixels or close the eyes in one of them. Keep every other row simple until you like how the idle one feels.

## Fill the nine rows

Work down the sheet in this order. Idle and run right and run left and wave and jump and failed and waiting and running and review. A row does not need eight frames. If a row has fewer you tell the player the real count in `frameCounts` so it does not play empty cells.

![The nine rows of a spritesheet, each with its own animation](/img/spritesheet-explained.webp)

## Describe the buddy

Create a `pet.json` next to the sheet.

```json
{
  "id": "mochi",
  "displayName": "Mochi",
  "description": "A sleepy dumpling that waves at visitors.",
  "spriteVersionNumber": 1,
  "spritesheetPath": "spritesheet.webp"
}
```

## Check it before you add it

The inspect command reads a folder and tells you in plain words what is wrong with it. It does not copy anything.

```bash
npx sprite-buddy inspect ./mochi
```

## Add it to your site

```bash
npx sprite-buddy add ./mochi
```

The buddy is copied into `public/pets/` and listed so it shows up in the picker. Visitors can also drop a sheet into the settings page and try a buddy without you adding anything, which is a good way to test while you are drawing.
