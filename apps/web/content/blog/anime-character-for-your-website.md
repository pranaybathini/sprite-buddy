---
title: Put an anime character on your website
description: Meet Hana, Sora and Luna, three small anime characters that wave, wander and chat in the corner of this site, and see how to add a character of your own.
date: 2026-12-24
order: 7
cover: /img/post-anime.webp
---

There is a long tradition of anime characters living in the corner of personal blogs. They blink, they follow your mouse and they say something odd when you poke them.

This site has three of its own now.

![Hana with pink twin tails, Sora with blue hair and headphones, and Luna in a purple witch hat](/img/post-anime.webp)

## Meet the three

**Hana** is a schoolgirl with pink twin tails and a star in her hair. She is the cheerful one.

**Sora** has spiky blue hair, red headphones and a yellow hoodie. He cannot stand still.

**Luna** is a small witch with long lilac hair and a hat that is too big for her. She looks like she just woke up.

You can swap to any of them right now. Click the settings button under the buddy in the corner of this page and pick one. The [settings page](/lab) shows all their animations, including the sad one.

## How this differs from Live2D

Most anime widgets you see on blogs use Live2D. An artist cuts a drawing into layers and the software bends them while you watch, so hair swings and heads turn. It looks lovely. You need a model made for it and Live2D's own runtime on the page.

Mine are simpler. Every character is one picture with all its frames in a grid, like a character in an old game. They will never turn their head as smoothly as a Live2D model. In return you can draw one in any paint program, and the browser only has to show a picture.

The picture is not tiny, to be honest about it. The sheets of these three are between 0.6 and 0.8 MB each.

## Add your own character

You need one image and one short text file.

1. Draw your character on a grid. Each frame is 192 pixels wide and 208 pixels tall, eight frames in a row, and each row is one animation. Idle, running, waving and jumping are the ones people notice.
2. Save it as `spritesheet.webp` and write a `pet.json` next to it with the name. The [buddy format](/docs/pet-format) page has an example to copy.
3. Check it and add it to your site:

```bash
npx sprite-buddy inspect ./my-character
npx sprite-buddy add ./my-character
```

If you only want to see how it looks, skip the commands and drop the picture on the [settings page](/lab). It stays in your browser.

One tip from making these: make the head about half of the whole height and keep the outline thick. At the size of a corner buddy, thin lines and small faces turn to mush.

## Can I use Hana, Sora or Luna?

Not yet. For now they live on this website only and they are not in the npm package, which comes with Blip and Ember. If you would like to have them on your own site, [tell me on GitHub](https://github.com/pranaybathini/sprite-buddy/issues/new). That will help me decide.

Please also use characters that are yours. A drawing of a famous hero belongs to somebody, even when it is a small one.

## Let them talk

A character that answers is more fun than one that only waves. All five can chat on this site, and the answers are ones I wrote in advance. [A website chatbot without AI](/blog/website-chatbot-without-ai) shows how that works.
