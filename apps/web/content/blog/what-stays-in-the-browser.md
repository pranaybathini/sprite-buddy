---
title: What stays in the browser, and how to add settings of your own
description: Sprite Buddy has no server, so visitor choices stay local. Here is what that means and how to extend it.
date: 2026-12-13
---

There is no server behind Sprite Buddy. Every choice a visitor makes and every pet they upload is saved in their own browser, and nothing is sent anywhere. I wanted a site owner to be able to add a pet without adding a privacy policy section for it.

## What that gives you

The first consequence is that a visitor's settings belong to them. They can pick a pet or change its size or rewrite what it says, and the next visit remembers it. The second is that the package needs very little from your site. It has no runtime dependencies and runs under a strict content security policy, with one extra allowance for `img-src blob:` that is needed only when visitors upload their own pet.

## You decide what is offered

A choice a visitor can make is only one half of it, because the site owner decides which choices exist. The `features` attribute lists the parts you offer and leaves out the rest, and a value saved earlier for a part you removed is ignored. A site that only wants a size choice writes `features="size"` and nothing else appears.

## Settings of your own

When the built-in choices are not enough you can register your own with `defineSetting`. They appear in the buddy menu and on the settings page and are saved the same way.

```js
import { defineSetting, getSetting, onSetting } from 'sprite-buddy';

defineSetting({ id: 'confetti', label: 'Confetti when I save', type: 'toggle', default: true });
onSetting('confetti', (on) => console.log('confetti is', on));
if (getSetting('confetti')) launchConfetti();
```

A value outside what you defined is ignored, so a stored or edited value can never reach your code in a shape you did not expect. That limit is deliberate because anyone can edit their own browser storage.

## Try it

The [settings example](/examples#settings) registers two settings and shows the values your code would read. The [privacy docs](/docs/privacy-and-csp) summarise the rest, and the [features docs](/docs/features-and-settings) list the limits.
