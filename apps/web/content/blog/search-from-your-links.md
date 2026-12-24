---
title: A search box for sites that do not have one
description: Give a small site a Ctrl or Cmd and K search made from its own links, with a buddy that answers when no page fits.
date: 2026-12-13
order: 4
cover: /img/search.webp
---

A small documentation site or portfolio rarely needs a search service. With a few dozen pages you could list every one of them by hand, and that list is all the buddy needs to give your site a search box.

## A palette that already knows your pages

The buddy has a page search built in. It starts from the links on the page you are looking at and from a sitemap if you have one. A visitor presses Ctrl and K (or Cmd and K on a Mac) and a small panel opens next to the buddy. They type a few letters and pick a page.

![The search panel open next to the buddy on a documentation page](/img/search.webp)

## Making it good

Links only carry the words that were written on them, so the first results can feel rough. For better titles and a short hint for each one you write a list of pages.

```json
{
  "entries": [
    { "path": "/docs/theming", "title": "Theming", "hint": "CSS properties and parts" }
  ]
}
```

You can write it by hand or let your build produce it. Then you tell the buddy where it is.

```html
<sprite-buddy features="search" search-index="/search-index.json"></sprite-buddy>
```

## When no page fits

With the [chat](/docs/chat) on, the search always has one more row. Somebody types "refund", no page has that name, and the last row says "Ask Blip about refund". Choosing it opens the chat with that question. Nothing is sent before that.

The search also remembers the last five things a visitor looked for. The list stays in their browser.

## Turning the mascot down

The `features="search"` part is the important one. It switches every other feature off, so there are no speech bubbles and no buddy picker and no size buttons. What is left is a command palette that happens to have a small friendly face.

## Safe by design

The list is trimmed to 200 entries and only paths on your own site are used. If the file has a typing mistake or someone else edits it the worst that happens is a missing result, because a result can never send a visitor to another site.

## Single page apps

If your site is a single page app a full page load for every result would feel slow. The buddy sends an event with the chosen path and your router can take over by cancelling the default behaviour. The [page search docs](/docs/page-search) show the three lines of code.

## See a real one

The [docs site example](/examples#docs) is a made up documentation site with a working search. Press Ctrl or Cmd and K inside it.
