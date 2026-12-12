---
title: Give your pet a voice with per-page lines
description: A small JSON file makes the pet say something different on every page of your site.
date: 2026-12-13
---

A pet that sits silently in the corner is charming for about ten seconds. A pet that says something about the page you are reading feels like it belongs to the site, which is why speech lines are the feature I would turn on first.

## One file with paths as keys

You give the buddy a JSON file and the keys are paths. A key can end in `*` to match everything below it and the most specific key wins, so a post can have its own remark while the rest of the site shares a general one.

```json
{
  "/": ["Welcome! Take a look around."],
  "/blog/*": ["This one is worth reading to the end."],
  "*": ["Hello there."],
  "idle": ["Still here if you need me."]
}
```

Point the element at it with the `lines` attribute.

```html
<sprite-buddy lines="/lines.json"></sprite-buddy>
```

## What the pet does with it

When a page has several lines the pet picks one at random and never repeats the line it just said. The `idle` lines appear now and then while someone stays on a page, so a long article does not get the same remark twice. A page that matches no key falls back to a random line from everything the pet can say, which means a missing entry never leaves the pet with nothing to say.

## Each pet can bring its own lines

The sample pets ship with their own `lines.json` files that are listed in `index.json`. The layers stack in a clear order. The `lines` attribute comes first and the pet's own file replaces it for the same pages and whatever the visitor wrote replaces both. That last layer is the quiet strength of the design, because visitors can rewrite what their pet says on the settings page and those edits never leave their browser.

## Try it

Open the [playground](/playground) and type your own lines in the box. The preview uses exactly this mechanism and the code panel shows the file it generated. The full format is in the [speech lines docs](/docs/speech-lines).
