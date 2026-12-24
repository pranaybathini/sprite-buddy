---
title: Make the buddy look like it belongs to your brand
description: Give the chat, the search and the menu your own colours, icons and words with plain CSS.
date: 2026-12-13
order: 5
cover: /img/ex-brand.webp
---

A friendly mascot can still look out of place. If your site is a warm dark brown and the chat bubbles are bright white it will feel like it was pasted on from somewhere else. The fix should not need a developer to read a manual.

## Colours are just CSS

Every colour in the chat, the search, the menu and the settings page is a CSS custom property. A custom property is a named value that starts with two dashes and can be changed from your stylesheet.

```css
sprite-buddy {
  --buddy-accent: #ff7a3d;
  --buddy-on-accent: #1a0a00;
  --buddy-bg: #1f140d;
  --buddy-surface: #2b1d14;
  --buddy-fg: #f6ede4;
  --buddy-radius: 4px;
}
```

These lines give the [coffee shop example](/examples#brand) its look. Setting them on a parent element works too, which is handy when you want the whole page to use the same values.

![A dark coffee roaster site with a chat in the same brown and orange](/img/ex-brand.webp)

## One thing to remember

When you set a colour it is pinned in both light and dark. If your site has a dark mode set the dark values under your own dark selector, so each mode gets the colours that suit it.

## Light and dark without effort

The buddy looks at your page to decide which mode it is in. It checks for a `dark` class or a `data-theme` attribute and then at your colour scheme and finally at the page background. If it guesses wrong you can force it with `theme="dark"`.

## When a property is not enough

For deeper changes the buddy exposes named parts. A part is a piece of its inside that you can style from the outside with `::part()`.

```css
sprite-buddy::part(bubble) { font-family: Georgia, serif; }
```

## Your own buttons

The buttons under the buddy can carry your words and your icons. This one turns the chat button green and names it "Ask us":

```html
<style>
  sprite-buddy::part(tool-chat) { background: #0f766e; color: #fff; }
</style>

<sprite-buddy chat-url="/api/chat" chat-label="Ask us"></sprite-buddy>
```

An icon is an `<svg>` or an `<img>` inside the element. The [theming docs](/docs/theming) have an example.

## The buddy itself

Colours only go so far for a brand mascot. If you can draw you can replace the buddy entirely. [Make your own buddy](/blog/make-your-own-pet) shows how. The full list of properties and parts is in the [theming docs](/docs/theming).
