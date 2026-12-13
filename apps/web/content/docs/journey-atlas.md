---
title: Use it with Journey Atlas
description: A buddy that guides readers through a story on a 3D globe.
group: Reference
order: 16
---

Sprite Buddy is not only a mascot for a page. The same buddies can be the guide in [Journey Atlas](https://journeyatlas.pranaybathini.com), a package that turns a list of places into a scroll story on a 3D globe.

![A globe story with an animated buddy guiding the reader from city to city](/img/atlas-guide.webp)

## How it works

Journey Atlas has an adapter that reads a Sprite Buddy folder of buddies. The buddy gestures along with the story, so a chapter about arriving somewhere new can have it wave and a closing chapter can have it dance.

```tsx
import { Journey } from 'journey-atlas/react';
import { spriteBuddyNarrator } from 'journey-atlas/sprite-buddy';

<Journey content={content} assets={assets} narrator={spriteBuddyNarrator('/pets/index.json')} />
```

You install both packages and point the adapter at the same `index.json` you would use for a buddy on its own. The sample buddy Blip is released as CC0 so it is safe to ship.

## Try it

The [Journey Atlas playground](https://journeyatlas.pranaybathini.com/playground) has a buddy guide button that switches the narrator live.
