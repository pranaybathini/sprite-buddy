---
title: What stays in the visitor's browser
description: Every choice a visitor makes stays on their device. Here is where it is kept, what the optional chat sends and how to add settings of your own.
date: 2026-12-13
order: 6
cover: /img/lab.webp
---

Sprite Buddy has no server and no accounts. What a visitor changes is kept on their own device, and this post explains where.

## Where a choice lives

When a visitor picks a different buddy or makes it bigger the choice is written to the storage that their browser keeps for your site. The next visit reads it back. No request leaves their device and nobody else ever sees it.

![The settings page with a buddy picker and an upload area](/img/lab.webp)

That also covers buddies they upload. The picture is stored on their device and it stays there until they clear their browser data.

## The one exception

The chat is optional and off until you give it an address. When a visitor uses it, the conversation goes to the function you run, and from there to your model provider if you use one. Mention that in your privacy notice.

## What it means for you

The package has no runtime dependencies. It runs under a strict content security policy with one small allowance. Buddies that visitors upload are shown from `blob:` addresses, so a strict policy needs `img-src blob:`.

## You choose what exists

A choice a visitor can make is only half of the story. The other half is which choices you offer. The `features` list names the parts that exist and everything else is removed.

```html
<sprite-buddy features="size"></sprite-buddy>
```

## Settings of your own

When the built in choices are not enough you can add your own. They show up in the buddy menu and on the settings page and they are saved in the same place.

```js
import { defineSetting, getSetting } from 'sprite-buddy';

defineSetting({ id: 'confetti', label: 'Confetti when I save', type: 'toggle', default: true });
if (getSetting('confetti')) launchConfetti();
```

Anyone can edit their own browser storage, so a value outside what you defined is ignored. That means your code never receives something strange because someone changed a stored value by hand.

## Try the notes app

The [settings example](/examples#settings) is a small notes app that registers two settings. Open its buddy menu and change them and watch the values update. The [privacy docs](/docs/privacy-and-csp) cover the rest.
