---
title: Match Sprite Buddy to your brand
description: Colours and corners with custom properties, and deeper changes with CSS parts.
date: 2026-12-13
---

A mascot looks wrong when its menu and speech bubbles clash with the site around them. Sprite Buddy handles this with ordinary CSS rather than a configuration object, so a designer can change it without touching JavaScript.

## Custom properties

Every colour and the corner radius is a custom property you can set on the element or on any parent.

```css
sprite-buddy {
  --buddy-accent: #f97316;
  --buddy-on-accent: #1a0a00;
  --buddy-radius: 4px;
}
```

One detail is worth knowing. Setting a colour pins it in both light and dark, so if your site has a dark mode you should scope the dark values under your own dark selector.

## Light and dark

By default the buddy follows the page. It checks for a `dark` class or a `data-theme` attribute on the root element and then the page's `color-scheme` and finally its background colour. When you want to force a look you can set `theme="light"` or `theme="dark"`.

## Parts for the rest

When a property is not enough the buddy exposes named parts, which are `pet`, `sprite`, `bubble`, `panel`, `tool` and `back`. The lab exposes `stage`, `pets`, `picker`, `upload` and `settings`.

```css
sprite-buddy::part(bubble) { font-family: Georgia, serif; }
```

## Your own pet

Colours only go so far for a brand mascot. If you can draw a pet you can use it, because the buddy plays the Codex pet format and a sheet is a transparent image with a `pet.json` beside it. The [pet format docs](/docs/pet-format) list the sizes. I also wrote about the whole process on my main site in [Add a Codex pet to your website](https://pranaybathini.com/blog/add-codex-pet-to-your-website).

The [brand mascot example](/examples#brand) shows the result on a dark page.
