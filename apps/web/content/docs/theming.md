---
title: Theming
description: Match the buddy to your brand with CSS custom properties and parts.
order: 7
---

Set any of these on the element or on a parent.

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

Setting a colour pins it in both light and dark, so scope dark values under your own dark selector.

## Light and dark

The `theme` attribute accepts `light` or `dark`. Without it the buddy follows the page. It looks for a `dark` class or `data-theme` on `<html>` and then its `color-scheme` and then its background colour.

## Parts

For deeper changes use `::part()`. The buddy exposes `pet`, `sprite`, `bubble`, `panel`, `tool` and `back`. The lab exposes `stage`, `pets`, `picker`, `upload` and `settings`.

```css
sprite-buddy::part(bubble) { font-family: Georgia, serif; }
```

The [brand mascot example](/examples#brand) shows an orange accent with square corners on a dark page.
