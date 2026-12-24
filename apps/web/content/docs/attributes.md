---
title: Attributes and methods
description: Everything the element accepts and every event it can send.
group: Reference
order: 11
---

This page is a reference, so it is meant to be searched and not read from top to bottom. If you are new start with [Getting started](/docs/getting-started).

## Attributes of sprite-buddy

| Attribute | Meaning | Default |
|---|---|---|
| `pets` | A buddy list (`index.json`) or a buddy folder or a `pet.json` URL | `/pets/index.json` |
| `pet` | Id of the starting buddy | first in the list |
| `size` | `S` or `M` or `L` | `M` |
| `wander` | Stroll around now and then | off |
| `lines` | URL of a speech lines file used for every buddy | none |
| `sitemap` | A sitemap whose pages feed the page search | none |
| `search-index` | URL of a JSON list of search results | none |
| `features` | What to offer at all as a list of names | all |
| `chat-url` | Address of your chat function. Without it there is no chat | none |
| `chat-greeting` | What the buddy says first in the chat (up to 140 characters) | a short hello |
| `chat-suggestions` | Up to four short questions separated by `\|`, shown as buttons | none |
| `chat-view` | Where the chat starts: `docked` or `dialog` (a visitor's choice wins) | `docked` |
| `search-label` | Your words for the search button (up to 40 characters). The keyboard hint stays | `Search` |
| `chat-label` | Your words for the chat button (up to 40 characters) | `Chat` |
| `settings-label` | Your words for the settings button (up to 40 characters) | `Settings` |
| `lab-label` | Your words for the button that opens the lab (up to 40 characters) | `Pet Lab` |
| `lab-url` | Link to your settings page shown in the menu | none |
| `hide-on` | Comma separated paths to stay away from such as `/checkout*` | none |
| `inline` | Sit in the page flow instead of floating | off |
| `theme` | `light` or `dark` | follows the page |

A visitor's own choices override `pet` and `size` and `wander`. That is why the playground saves its controls the same way the menu would.

## Slots

Put your own `<svg>` or `<img>` inside the element to replace the icon of a dock button. The slots are `icon-search` and `icon-chat` and `icon-settings` and `icon-lab`. There is an example in [Theming](/docs/theming).

```html
<sprite-buddy>
  <img slot="icon-settings" src="/icons/gear.svg" alt="" />
</sprite-buddy>
```

## Floating and inline

By default the buddy floats in the bottom right corner and visitors can drag it. With `inline` it sits where you put it in the page flow and cannot be dragged. Use inline for a small decorative buddy inside an article.

## Methods

```js
const buddy = document.querySelector('sprite-buddy');
buddy.play('review');   // play an animation
buddy.say('Saved!');    // show a speech bubble
buddy.hide();           // hide the buddy
buddy.show();           // bring it back
```

`play(state, ms?)` and `say(text, ms?)` take an optional time in milliseconds.

## Events

| Event | Detail |
|---|---|
| `buddy-click` | `detail.pet` |
| `buddy-change` | `detail.pet` |
| `buddy-error` | `detail.error` |
| `buddy-navigate` | `detail.path` and it can be cancelled |

```js
buddy.addEventListener('buddy-click', () => openMySearch());
```

## Animation states

`idle` and `runRight` and `runLeft` and `wave` and `jump` (plays once) and `failed` and `waiting` and `running` and `review`.

## Attributes of buddy-lab

The settings page accepts `pets` and `pet` and `size` and `wander` and `lines` and `theme` and `features` and `sitemap` and `search-index` and `chat-url`. Give it the same values as your buddy. Without the `chat-url` it has no Chat switch. It has no page title of its own so add your own heading. See it on the [settings page](/lab) of this site.
