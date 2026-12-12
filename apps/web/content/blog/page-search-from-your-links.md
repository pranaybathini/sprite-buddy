---
title: Turn the buddy into a page search for your docs
description: Keep only the search feature and your pet becomes a Ctrl or Cmd and K command palette.
date: 2026-12-13
---

Most small sites do not have a search box because adding one means running an index and a service. Sprite Buddy ships a page search that needs neither, which makes it a surprisingly good fit for a docs site or a portfolio with a few dozen pages.

## It starts from your links

With no setup the search reads the links on the page and offers them as results. If the page names a sitemap it uses that as well. Press Ctrl and K (Cmd and K on a Mac) or use the dock button under the pet and choosing a result goes to that path.

## A list you control

For better titles and hints you can write the results yourself or generate them at build time. The file is a list of entries with a path and a title and a hint.

```json
{
  "entries": [
    { "path": "/docs/theming", "title": "Theming", "hint": "CSS properties and parts" }
  ]
}
```

```html
<sprite-buddy features="search" search-index="/search-index.json"></sprite-buddy>
```

The `features="search"` part matters because it turns everything else off. You get a command palette with a friendly face and no speech bubbles, no pet picker and no size buttons. Up to 200 results are used and only paths on your own site, so a mistake in the file cannot send a visitor elsewhere.

## Single page apps

If your site is a single page app you do not want a full page load for every result. The buddy fires a `buddy-navigate` event with the chosen path, and calling `preventDefault()` on it lets your router take over.

## See it

The pet in the corner of this very site uses a search index. Press Ctrl or Cmd and K and try typing "theming". The [docs example](/examples#docs) shows the search-only setup on its own. The [page search docs](/docs/page-search) cover the rest.
