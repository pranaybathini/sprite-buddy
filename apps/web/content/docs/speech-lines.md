---
title: Speech lines
description: Make the pet say something different on each page with a small JSON file.
order: 4
---

Every pet can have its own lines. A lines file maps pages to things to say. Keys are paths and `*` matches anything and the most specific key wins. The `idle` lines appear now and then while someone stays on a page.

```json
{
  "/": ["Welcome! Take a look around."],
  "/blog/*": ["This one is worth reading to the end."],
  "*": ["Hello there."],
  "idle": ["Still here if you need me."]
}
```

## How lines are chosen

- A page with no matching key gets a random line from everything the pet can say.
- The same line is never said twice in a row.
- The `lines` attribute works as a file for every pet.

## A file for each pet

Name a lines file for a pet in `index.json`. The `add` command does this for you when the pet folder has a `lines.json`.

```json
{ "pets": [{ "id": "blip", "name": "Blip", "path": "blip/", "lines": "blip/lines.json" }] }
```

## Layers

Layers are applied in this order and a page in a later layer replaces the same page from an earlier one. First comes the `lines` attribute and then the pet's own file and last whatever the visitor wrote.

Visitors edit all of this per pet and per page on the settings page. They can change a page or add a new one or use the site's lines again. Their edits stay in their browser. Pets they add themselves start with no lines.

## Turning speech off

Leave `talk` out of the [features](/docs/features-and-settings) list and the speech bubbles and the speech editor disappear.
