---
title: Theming
description: Match the buddy to your brand with plain CSS.
group: Make it yours
order: 7
---

A mascot looks wrong when its menu and bubbles clash with the site around it. Sprite Buddy handles this with ordinary CSS, so a designer can change it without touching any JavaScript.

![A dark coffee shop website with a buddy that has an orange accent and square corners](/img/ex-brand.webp)

## Custom properties

Every colour and the corner radius is a custom property. Set them on the element or on any parent.

```css
sprite-buddy, buddy-lab {
  --buddy-accent: #0f766e;
  --buddy-on-accent: #fff;
  --buddy-bg: #fff;
  --buddy-surface: #f4f4f5;
  --buddy-fg: #18181b;
  --buddy-muted: #52525b;
  --buddy-border: #e4e4e7;
  --buddy-danger: #b91c1c;
  --buddy-radius: 10px;
  --buddy-font: inherit;
}
sprite-buddy { --buddy-offset: 24px; --buddy-z: 50; }
```

One detail is worth knowing. Setting a colour pins it in both light and dark, so if your site has a dark mode you should set the dark values under your own dark selector.

## Light and dark

By default the buddy follows the page. It looks for a `dark` class or a `data-theme` attribute on the root element and then at the page `color-scheme` and finally at the page background colour. If you want to force a look set `theme="light"` or `theme="dark"`.

## Parts for the rest

When a property is not enough the buddy exposes named parts that you can style with `::part()`.

| Element | Parts |
|---|---|
| `<sprite-buddy>` | `pet` and `sprite` and `bubble` and `panel` and `tool` and `back` |
| `<buddy-lab>` | `stage` and `pets` and `picker` and `upload` and `settings` |

```css
sprite-buddy::part(bubble) { font-family: Georgia, serif; }
```

## When colours are not enough

If you can draw a buddy you can make your own, because the buddy plays the Codex pet format. The next sections show how to [draw one](/docs/make-your-own-pet) and what the [format](/docs/pet-format) looks like.
