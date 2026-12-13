---
title: Speech lines
description: Make the buddy say something different on each page with one small file.
group: Make it yours
order: 4
---

A buddy that sits silently is charming for about ten seconds. A buddy that says something about the page you are reading feels like it belongs to your site. Speech lines are how you do that.

![A buddy in the corner of a portfolio with a speech bubble that says hello](/img/bubble.webp)

## The idea

You write a small JSON file. The keys are paths on your site and the values are lists of things the buddy might say there. A key can end with a star to match every page below it, and when several keys match the most specific one wins.

```json
{
  "/": ["Welcome! Take a look around."],
  "/blog/*": ["This one is worth reading to the end."],
  "*": ["Hello there."],
  "idle": ["Still here if you need me."]
}
```

Then you point the element at the file.

```html
<sprite-buddy lines="/lines.json"></sprite-buddy>
```

## How a line is chosen

When a page has several lines the buddy picks one at random and never repeats the line it just said. The `idle` lines appear now and then while someone stays on a page, so a long article does not get the same remark twice. A page that matches no key falls back to a random line from everything the buddy can say, which means a missing entry never leaves the buddy silent.

## A file for each buddy

Every buddy can bring its own lines. Name the file in the buddy list and the buddy loads it automatically. The `add` command does this for you when a buddy folder contains a `lines.json`.

```json
{ "pets": [{ "id": "blip", "name": "Blip", "path": "blip/", "lines": "blip/lines.json" }] }
```

## Who wins when lines clash

Lines can come from three places and a later place replaces an earlier one for the same page. The `lines` attribute is applied first and the buddy's own file comes second. Whatever the visitor wrote on the settings page comes last. That last layer matters because visitors can rewrite what their buddy says and those edits never leave their browser.

## A gotcha with the sample buddies

The sample buddies Blip and Ember bring their own lines, and a buddy's own file replaces any key it shares with yours. If your file only says `"*"` the buddy's own `"*"` will win and your words will never appear. Write more specific keys such as `"/*"` or `"/blog/*"` or a real path like `"/pricing"`, because the most specific key always wins. You can also remove the `lines` entry for the buddy in `index.json` so that only your file is used.

## Turning speech off

Leave `talk` out of the [features](/docs/features-and-settings) list and the bubbles and the speech editor disappear completely.

## Try it

Open the [playground](/playground) and type your own lines in the box. The preview uses exactly this mechanism and shows you the file it generated.
