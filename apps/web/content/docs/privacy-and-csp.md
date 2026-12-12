---
title: Privacy and CSP
description: What stays in the browser, what needs a content security policy and how motion is handled.
order: 9
---

Sprite Buddy is built to run without a server. Everything happens in the visitor's browser or on your own machine when you run the command line tool.

## What is stored

What a visitor chooses and any pet they upload stay in their own browser storage. Nothing is sent anywhere and the package has no accounts. If you need either, serve the files from your own backend and read the events the element emits.

## Content security policy

The package has no inline styles and no runtime dependencies, so it works under a strict CSP. The one addition is `img-src blob:`, which is needed only for pets that visitors upload.

## Motion and keyboard

The buddy respects the reduced motion setting. Every control works from the keyboard, and visitors can move the pet with the arrow keys or hide it with Alt and H.

## Size

The one-file browser build is about 30 KB gzipped.
