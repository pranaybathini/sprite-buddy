---
title: Getting started
description: Put a buddy on your site in about five minutes with one command.
group: Start here
order: 2
---

This page walks you from an empty terminal to a buddy in the corner of your own site. You do not need to know how the package works yet, because the setup command does most of the typing for you.

## Before you begin

You need a website folder with a `package.json` file in it, which is how you will recognise a Node project. If your site is plain HTML with no build step skip ahead to the script tag section.

## Step 1 and install the package

```bash
npm install sprite-buddy
```

This downloads the package and its sample buddies into your project.

## Step 2 and run the setup command

```bash
npx sprite-buddy init
```

The command looks at your project and works out whether it is Next.js or Astro or Vite or plain HTML. It then shows you the exact lines it plans to add and waits for you to say yes. It copies a sample buddy into your public folder and it creates a settings page at `/buddy-lab`.

It never overwrites a file, so it is safe to run on a project you care about. If you want to see what it would do without changing anything add the dry run flag.

```bash
npx sprite-buddy init --dry-run
```

## Step 3 and look at your site

Start your site as you normally do and open any page. The buddy is in the corner. Drag it somewhere else and click it. Open `/buddy-lab` to see the settings page your visitors get.

![The buddy menu opened above the buddy, showing a buddy picker and size buttons](/img/menu.webp)

## No build step at all

If your site is a plain HTML file you can skip the install and load the one-file build from a CDN.

```html
<script type="module" src="https://unpkg.com/sprite-buddy@0.2.0/dist/browser.js"></script>
<sprite-buddy></sprite-buddy>
```

This version uses the sample buddy. Add `<buddy-lab></buddy-lab>` to any page when you want a settings page.

## Upgrading later

The setup command copies the buddy script into plain and Vite sites and it never overwrites an existing copy. After you upgrade the package delete `sprite-buddy/sprite-buddy.js` (under `public/` for Vite) and run `init` again so the newest copy is used.

## What to do next

- Read [Frameworks](/docs/frameworks) if you want to wire it by hand.
- Open the [playground](/playground) to see which attributes change what.
- Continue to [Speech lines](/docs/speech-lines) to give your buddy something to say.
