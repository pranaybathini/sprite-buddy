---
title: Getting started
description: Install Sprite Buddy and add a pet to your site in a few minutes.
order: 1
---

Sprite Buddy is an npm package with no runtime dependencies. It adds two custom elements to your site. The first is `<sprite-buddy>`, the companion that sits in the corner. The second is `<buddy-lab>`, a settings page where each visitor picks a pet or adds their own.

## Install and run the setup command

```sh
npm install sprite-buddy
npx sprite-buddy init
```

The `init` command copies the sample pet and creates a settings page at `/buddy-lab`. It then adds the buddy to your layout after showing you the lines and asking. It never overwrites a file, and the `--dry-run` flag shows what it would do without changing anything. It knows how to set up Next.js and Astro and Vite and plain HTML sites.

## Just a script tag

If you do not use a build step, load the one-file build from a CDN.

```html
<script type="module" src="https://unpkg.com/sprite-buddy@0.1.1/dist/browser.js"></script>
<sprite-buddy></sprite-buddy>
```

This uses the sample pet. Add `<buddy-lab></buddy-lab>` to any page to give visitors a settings page.

## Upgrading a plain or Vite site

The `init` command copies the buddy script into your site and never overwrites it. After upgrading, delete `sprite-buddy/sprite-buddy.js` (under `public/` for Vite) and run `init` again.

## Where to go next

- [Frameworks](/docs/frameworks) shows the exact lines for each setup.
- [Attributes and methods](/docs/attributes) lists everything the element accepts.
- [Speech lines](/docs/speech-lines) explains how to make the pet talk.
- Try the options live in the [playground](/playground) and copy the code it writes for you.
