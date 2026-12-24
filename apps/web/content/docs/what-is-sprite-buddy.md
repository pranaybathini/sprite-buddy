---
title: What is Sprite Buddy
description: A friendly tour for anyone who has never heard of it, with no web components jargon.
group: Start here
order: 1
---

Imagine you open a small website and a tiny creature waves at you from the corner. You pick it up and drop it somewhere else on the page. When you click it says something kind about the page you are reading, and when you ask it a question it answers. That creature is what Sprite Buddy adds to a website.

![A website with a small teal buddy standing in the corner and a speech bubble above it](/img/bubble.webp)

## What it can do

- **Answer questions.** The optional [chat](/docs/chat) shows answers in speech bubbles. They come from an AI model you connect or from a list you write.
- **Find pages.** The [page search](/docs/page-search) opens with Ctrl and K and is built from the links on your site.
- **Say something.** You write [a few lines](/docs/speech-lines) for each page and the buddy picks one.
- **Be somebody else.** Visitors can choose another buddy, change its size or hide it.

You decide which of these exist on your site.

## Where the buddy comes from

Every buddy is one picture called a spritesheet. A spritesheet is a grid of small frames that show the same character in slightly different poses. When the frames are shown one after the other very quickly the character appears to move, which is the same trick that flip books and old cartoons use.

![A spritesheet cut into rows, with each row labelled by the animation it holds](/img/spritesheet-explained.webp)

The package knows nine animations and every buddy has one row for each of them. The buddy can idle or run left and right or wave or jump or look worried or wait or look busy or look as if it is reviewing something. Because the format is simple you can draw your own buddy in any image editor.

## What the package gives you

Sprite Buddy gives your site two new elements that you can place in any page.

- `<sprite-buddy>` is the companion. It floats in the corner and visitors can drag it and click it.
- `<buddy-lab>` is a settings page. Visitors use it to preview every animation and to choose a buddy or upload one of their own.

You do not need a framework to use them because they are web components, which means any browser understands them. If you do use React the package also ships wrappers that behave well on the server.

## What stays private

Everything a visitor chooses is saved in their own browser. The package has no server and no accounts and it sends nothing anywhere. The one exception is the optional [chat](/docs/chat), which sends the conversation to the address you give it. A visitor who uploads a buddy keeps it on their own device.

## Is it for you

It suits a personal site that wants some warmth, a shop that answers the same questions every day and a documentation site that wants a search. It also suits a product that wants to point newcomers to the right page. It is not meant to be a loud mascot that competes with your content, which is why a site owner can switch off every feature they do not want.

## Where to go next

The quickest way to feel what it does is the [playground](/playground), where a real page with a real buddy updates as you click. When you are ready to add it to your own site continue to [Getting started](/docs/getting-started).
