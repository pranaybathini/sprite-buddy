---
title: Page search
description: A Ctrl or Cmd and K search built from your own links, a sitemap or a search index.
order: 5
---

Under the buddy there is a small dock with up to three buttons. One opens the search and one opens a settings menu and a paw opens the lab when `lab-url` is set. Search can also be opened with Ctrl and K (Cmd and K on a Mac).

By default the search finds your site's pages from their links and from a sitemap if the page names one. Choosing a result goes to that path.

## Your own list

Put your results in a JSON file and name it with `search-index`. It can be a list or an object with an `entries` list of `{ path, title, hint }`.

```json
{
  "entries": [
    { "path": "/pricing", "title": "Plans", "hint": "What it costs" }
  ]
}
```

At most 200 results are used and only paths on your own site. You can generate the file at build time from a CMS or from your routes in any language.

## Single page apps

A single page app can take over navigation by calling `preventDefault()` on the `buddy-navigate` event.

```js
buddy.addEventListener('buddy-navigate', (e) => {
  e.preventDefault();
  router.push(e.detail.path);
});
```

## Search only

Set `features="search"` to keep the search and nothing else. That turns the buddy into a command palette without mascot chatter, as in the [docs-site example](/examples#docs).

## Visitors

Visitors can add their own results or rename a page in the lab under customize search. They can switch the search off with the page search setting. If your site already uses Ctrl and K for its own search you can leave the setting off for your visitors.
