---
title: Add a buddy to your site in five minutes
description: A beginner walkthrough from an empty terminal to a buddy in the corner of your page.
date: 2026-12-13
order: 2
cover: /img/menu.webp
---

This guide adds a buddy to a small site from start to finish. It includes the small steps, so you can follow it if you have never installed a package before.

## The site we start with

Imagine a simple personal site made with Next.js, Astro or Vite. It does not matter which. If you open the project folder you will find a file called `package.json`. That file is how you know the folder is a Node project and it is where installed packages are remembered.

## Install the package

Open a terminal inside the project folder and run this.

```bash
npm install sprite-buddy
```

The terminal downloads the package and writes its name into `package.json`. Nothing on your site has changed yet.

## Let the setup command do the typing

```bash
npx sprite-buddy init
```

The word `npx` runs a tool that comes with a package. This tool looks at your project and works out which framework you use. It then shows you the exact lines it plans to add to your layout and waits for you to answer yes or no. Nothing is written until you agree, and it never overwrites a file you already have.

## What it created for you

It copied a sample buddy called Blip into your public folder. It also created a settings page at `/buddy-lab` and it added one element to your layout.

```html
<sprite-buddy pets="/pets/index.json" lab-url="/buddy-lab"></sprite-buddy>
```

## Look at it

Start your site the way you normally do. The buddy should be standing in the corner. Click it and it jumps and says something. Move the mouse over it and a row of small buttons shows up below. The settings button opens a menu.

![The buddy menu open, with a buddy picker and size buttons](/img/menu.webp)

Open `/buddy-lab` (`/buddy-lab.html` on a Vite site) and you will see the settings page that your visitors can use. Try dropping a spritesheet there and the new buddy appears straight away.

## If something looks wrong

The most common problem is a path. The buddy files live in `public/pets` and the element points at `/pets/index.json`, so both have to agree. The [troubleshooting page](/docs/troubleshooting) lists the other common causes.

## Where next

You now have a buddy that waves and can be dragged. Two small steps make it more useful:

- [Give your buddy a voice](/blog/give-your-pet-a-voice) with one line for each page
- [Let visitors ask it questions](/blog/website-chatbot-without-ai), with answers you write or with an AI model
