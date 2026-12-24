---
title: Page search
description: A Ctrl or Cmd and K search that is built from your own links.
group: Make it yours
order: 5
---

Most small sites have no search box because adding one usually means running an index or paying for a service. Sprite Buddy ships a page search that needs neither, so a documentation site or a portfolio with a few dozen pages can have one for free.

![The search panel open next to the buddy on a documentation page, with a list of suggested pages](/img/search.webp)

## It starts from your links

With no setup at all the search reads the links on the page and offers them as results. If your page names a sitemap it uses that as well. Visitors open it with Ctrl and K (Cmd and K on a Mac) or with the magnifier on the small dock under the buddy, and choosing a result goes to that page.

## How it looks

The search opens as a small panel next to the buddy and does not dim the page. The box is at the top and the results are below it. Before the visitor types anything it offers a few pages under Suggested, and what they searched for lately under Recent. Recent searches are kept only in the visitor's browser, at most five of them. Escape closes the search, unless the visitor is typing in a field of your page. Before version 0.2.0 the same search opened as a box in the middle of the screen.

If the [chat](/docs/chat) is on, the last row hands the words the visitor typed to the buddy as a question.

## Better titles with a list you control

Links only tell the search what the page is called in the menu. To give each page a proper title and a short hint write a small file or generate one when you build your site.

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

At most 200 results are used and only paths on your own site, so a typing mistake in the file cannot send a visitor somewhere else.

## Search without the mascot chatter

The `features="search"` part switches every other feature off. The result is a command palette with a friendly face and no speech bubbles. The [docs site example](/examples#docs) shows this in a realistic setting.

## Single page apps

If your site is a single page app a full page load for every result feels slow. The buddy fires a `buddy-navigate` event with the chosen path. Calling `preventDefault()` on it lets your router take over. The [notes example](/examples#settings) opens its notes this way.

```js
buddy.addEventListener('buddy-navigate', (e) => {
  e.preventDefault();
  router.push(e.detail.path);
});
```

## What visitors can change

Visitors can add their own results or rename a page in the settings page under customise search. They can also switch the search off. If your site already uses Ctrl and K for something else you can leave the setting off for your visitors.
