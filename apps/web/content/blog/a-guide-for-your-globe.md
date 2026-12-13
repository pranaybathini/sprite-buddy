---
title: A buddy as the guide of a story on a globe
description: How Sprite Buddy buddies can walk readers through a Journey Atlas story.
date: 2026-12-13
order: 9
cover: /img/atlas-guide.webp
---

Sprite Buddy started as a companion for the corner of a page. Then I built a second package called Journey Atlas that tells a story on a 3D globe, and I needed a character to lead readers from city to city. The buddy was already there.

## The story

Journey Atlas takes a list of places and a few sentences for each and turns them into a scroll story. The globe flies from stop to stop and a card tells what happened. By default the guide on that card is an emoji. It does the job and it has no personality.

![A globe story where a buddy guides the reader to the next city](/img/atlas-guide.webp)

## Swapping in a buddy

An adapter reads a Sprite Buddy folder of buddies and plays the right animation for each line of the story.

```tsx
import { spriteBuddyNarrator } from 'journey-atlas/sprite-buddy';

<Journey content={content} assets={assets} narrator={spriteBuddyNarrator('/pets/index.json')} />
```

Each chapter can name the gestures the guide should make, such as waving on arrival and pointing at the next stop. The buddy performs them as the text appears.

## The same buddies in both places

You do not need to draw anything twice. A buddy that lives in the corner of your blog can also guide a trip diary or a company timeline on another page. The sample buddy Blip is released as CC0 so it is safe to use in both.

## Try it

Open the [Journey Atlas playground](https://journeyatlas.pranaybathini.com/playground) and press the buddy guide button. The [Sprite Buddy docs page](/docs/journey-atlas) has the short version.
