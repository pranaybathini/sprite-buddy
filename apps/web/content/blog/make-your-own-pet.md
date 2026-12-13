---
title: Make your own buddy from a blank canvas
description: A friendly walkthrough of drawing a buddy and teaching a website to play it.
date: 2026-12-13
order: 7
cover: /img/spritesheet-explained.webp
---

The two sample buddies that come with Sprite Buddy are fine, but the real fun starts when the buddy is yours. Maybe it is a dumpling or a robot or your actual cat. This is how to go from nothing to a buddy that waves.

## The only rule is the grid

Every buddy is one image cut into frames. Each frame is 192 pixels wide and 208 pixels tall and the frames sit in a grid with eight columns. Each row of the grid is one animation.

![A spritesheet cut into nine rows and labelled](/img/spritesheet-explained.webp)

## Start with one frame

Make a canvas of 192 by 208 pixels with a transparent background. Draw your character facing the viewer and leave some empty space around it. Do not worry about animation yet, because a good single frame is most of the work.

## Make it move a little

The first row is the idle animation. Copy your frame and move the whole body up by two pixels. In another copy close the eyes. Put the frames next to each other in the first row. When these loop the buddy already feels alive.

## The other rows

Work down the sheet in order. After idle come running right and running left and waving and jumping. The rest are a worried face and a waiting pose and a busy pose and a reviewing pose. A row does not have to use all eight frames, so two or three are fine.

## Tell the website about it

Next to the sheet you write a short description file.

```json
{
  "id": "mochi",
  "displayName": "Mochi",
  "description": "A sleepy dumpling that waves at visitors.",
  "spriteVersionNumber": 1,
  "spritesheetPath": "spritesheet.webp"
}
```

## Check and add

```bash
npx sprite-buddy inspect ./mochi
npx sprite-buddy add ./mochi
```

The first command reads the folder and tells you what is wrong in plain words. The second copies the buddy into your site and lists it in the picker.

## Or skip the install

You can also drop your sheet into the [settings page](/lab) and try the buddy at once. It is stored in your browser only. The full layout is described in [Buddy format](/docs/pet-format).
