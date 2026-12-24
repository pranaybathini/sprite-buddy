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
| `<sprite-buddy>` | `buddy` and `pet` and `sprite` and `bubble` and `dock` and `panel` and `search` and `chat` and `back` |
| `<sprite-buddy>` dock buttons | `tool` for all of them and `tool-search` and `tool-chat` and `tool-settings` and `tool-lab` for one |
| `<buddy-lab>` | `stage` and `pets` and `picker` and `upload` and `settings` and `speech` and `search` and `shortcuts` |

```css
sprite-buddy::part(bubble) { font-family: Georgia, serif; }
```

## The buttons under the buddy

The dock under the buddy has up to four buttons. You can change how each one looks and which icon it shows and what it says. This arrives in the next release.

| Button | Part | Icon slot | Words |
|---|---|---|---|
| Search | `tool-search` | `icon-search` | `search-label` |
| Chat | `tool-chat` | `icon-chat` | `chat-label` |
| Settings | `tool-settings` | `icon-settings` | `settings-label` |
| Lab | `tool-lab` | `icon-lab` | `lab-label` |

This example gives every button squarer corners. The chat button turns green and shows a star and says "Ask us".

```html
<style>
  sprite-buddy::part(tool) { border-radius: 8px; }
  sprite-buddy::part(tool-chat) { background: #0f766e; color: #fff; }
  sprite-buddy::part(tool-chat):hover { background: #115e59; }
  /* keeps your icon out of the page until the buddy has loaded */
  sprite-buddy:not(:defined) { display: none; }
</style>

<sprite-buddy chat-url="/api/chat" chat-label="Ask us">
  <svg slot="icon-chat" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 2l3 7 7 .6-5.3 4.7 1.6 7.2-6.3-3.8-6.3 3.8 1.6-7.2L2 9.6 9 9z" />
  </svg>
</sprite-buddy>
```

Your colours also win while the pointer is over a button, so add a `:hover` rule if you want a change there.

An icon is an `<svg>` or an `<img>` and it is drawn 16 pixels wide. To change that style your own icon, for example `[slot="icon-chat"] { width: 20px; }`. An svg that uses `currentColor` follows the colour of its button. The icon is only a picture, so screen readers hear the words and not the icon.

The words are the tooltip and the name that screen readers use. They are cut to 40 characters and search keeps its keyboard hint. Anything you leave out keeps its default.

## When colours are not enough

If you can draw a buddy you can make your own, because the buddy plays the Codex pet format. The next sections show how to [draw one](/docs/make-your-own-pet) and what the [format](/docs/pet-format) looks like.
