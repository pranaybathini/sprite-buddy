---
title: Meet Sprite Buddy, a small buddy for your website
description: The story of why a personal site felt lifeless and how a tiny animated companion fixed it.
date: 2026-12-13
order: 1
cover: /img/ex-portfolio.webp
---

A few years ago I opened my own website and noticed something uncomfortable. Everything on it was correct. The words were clear and the pages loaded quickly and the links all worked. Yet nobody who visited could tell that a person had made it.

I wanted something small that said hello without getting in the way. I did not want a pop up or a chat window or a banner. I wanted something closer to a cat that sleeps in the corner of a shop and looks up when you walk in.

## What I built

Sprite Buddy is a package you add to a website. It places an animated buddy in the corner of every page. The buddy waves and you can pick it up and drop it somewhere else. When you click it says a line that I wrote for the page you are on.

![A portfolio website with a small teal buddy in the bottom corner](/img/ex-portfolio.webp)

## A buddy is just a picture

The part that surprised people is how simple the buddies are. A buddy is one image that holds a grid of frames, and that image is called a spritesheet. Each row of the grid is a different animation such as idling or waving or jumping. The page shows one frame at a time and moves along the row fast enough that the character looks alive.

Because the format is only an image and a short description file you can draw your own buddy. You can also use pets made for Codex without converting them, which I added because I wanted to reuse the ones I already had.

## Why visitors get a say

A buddy that cannot be turned off would be annoying, so I gave visitors control. They can drag the buddy anywhere and they can hide it with a keyboard shortcut. They can open a settings page and choose a different buddy or upload one they made. All of those choices are saved in their own browser and nothing is sent to a server.

## Why you get a say too

You are the host of your site, so you decide which of those controls exist. A documentation site might only want the search. A reading site might only want the size buttons. You list the features you want and everything else disappears.

## Try it before you install it

The fastest way to understand all of this is to touch it. The [playground](/playground) has a real page with a real buddy that updates as you change options. The [example sites](/examples) show six different ways to use it. When you are ready the [getting started guide](/docs/getting-started) takes about five minutes.
