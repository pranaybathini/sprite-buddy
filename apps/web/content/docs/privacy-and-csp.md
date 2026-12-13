---
title: Privacy and CSP
description: What is stored and where and what a strict content security policy needs.
group: Reference
order: 14
---

Sprite Buddy has no server, which is the reason it can be private by default. Everything happens in the visitor's browser or on your own machine when you run the command line tool.

## What is stored

What a visitor chooses and any buddy they upload stay in their own browser storage. Nothing is sent anywhere and the package has no accounts. If you need either you can serve the files from your own backend and read the events the element emits.

## Content security policy

The package has no inline styles and no runtime dependencies, which means it works under a strict content security policy. The one addition is `img-src blob:`, and it is only needed for buddies that visitors upload.

```text
Content-Security-Policy: default-src 'self'; img-src 'self' blob:
```

## Size

The one-file browser build is about 30 KB gzipped.

## Clearing everything

A visitor can reset every setting from the buddy menu. Buddies they uploaded are kept until they clear the site data of their browser.
