---
title: Attributes and methods
description: Everything the sprite-buddy element accepts, its methods, events and states.
order: 3
---

## Attributes of `<sprite-buddy>`

| Attribute | Meaning | Default |
|---|---|---|
| `pets` | A pet list (`index.json`), a pet folder or a `pet.json` URL | `/pets/index.json` (script tag build uses the sample pet) |
| `pet` | Id of the starting pet | first in the list |
| `size` | `S`, `M` or `L` | `M` |
| `wander` | Stroll around now and then | off |
| `lines` | URL of a speech lines file used for every pet | none |
| `sitemap` | A sitemap whose pages are offered in the page search and the speech editor | none |
| `search-index` | URL of a JSON list of search results `{ path, title, hint }` | none |
| `features` | What to offer at all, as a list of names. Left out, everything is on | all |
| `lab-url` | Link to your settings page, shown in the menu | none |
| `hide-on` | Comma separated paths to stay away from, such as `/checkout*,/play` | none |
| `inline` | Sit in the page flow instead of floating | off |
| `theme` | `light` or `dark` | follows the page |

A visitor's own choices override `pet`, `size` and `wander`. That is why the [playground](/playground) saves its controls the way the menu would.

## Methods

`play(state, ms?)` plays an animation and `say(text, ms?)` shows a speech bubble. `hide()` and `show()` hide the pet and bring it back.

```js
const buddy = document.querySelector('sprite-buddy');
buddy.addEventListener('buddy-click', () => openMySearch());
buddy.play('review');
buddy.say('Saved!');
```

## Events

`buddy-click` and `buddy-change` carry `detail.pet`. `buddy-error` carries `detail.error`. `buddy-navigate` carries `detail.path` and can be cancelled with `preventDefault()` so a single page app can route the visitor itself.

## Animation states

`idle`, `runRight`, `runLeft`, `wave`, `jump` (plays once), `failed`, `waiting`, `running` and `review`.

## What visitors can do

Visitors can drag the pet and move it with the arrow keys (Shift for bigger steps and Home for the corner). Alt and H hides it or brings it back and Alt and C sends it to its corner from anywhere on the page. They can also change the pet and its size and toggle behaviour and change what it says per pet and per page.

## Attributes of `<buddy-lab>`

The settings page accepts `pets`, `pet`, `size`, `wander`, `lines` and `theme`. Give it the same values as your buddy. It has no page title of its own, so add your own heading. You can see it running on the [settings page](/lab) of this site.
