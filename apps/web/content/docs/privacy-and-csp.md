---
title: Privacy and CSP
description: What is stored and where and what a strict content security policy needs.
group: Reference
order: 14
---

Sprite Buddy has no server, which is the reason it can be private by default. Everything happens in the visitor's browser or on your own machine when you run the command line tool. The one exception is the optional [chat](/docs/chat): when a visitor uses it, the conversation goes to the function you run, and from there to your model provider.

## What is stored

What a visitor chooses, any buddy they upload and their last five page searches stay in their own browser storage. Nothing is sent anywhere unless you turn on the chat, and the package has no accounts. If you need either you can serve the files from your own backend and read the events the element emits.

## Content security policy

The package has no inline styles and no runtime dependencies, which means it works under a strict content security policy. The one addition is `img-src blob:`, and it is only needed for buddies that visitors upload.

```text
Content-Security-Policy: default-src 'self'; img-src 'self' blob:
```

## Chat

The chat sends requests to the address in `chat-url`. If that is on another site, allow it:

```text
Content-Security-Policy: default-src 'self'; img-src 'self' blob:; connect-src 'self' https://your-function-host.example
```

A function on your own site needs no change. The visitor's messages are not stored by the package. If you use a free model tier, check whether the provider may use them to improve its products.

## The chat on this site

The buddy on this website answers with text that was written in advance. Your question goes to a small function on this site, which picks an answer. The question is not stored and it is not sent to an AI company.

## Size

The one-file browser build is about 41 KB gzipped.

## Clearing everything

A visitor can press Reset settings on the settings page to forget every choice and their recent searches. Buddies they uploaded and the lines and search results they edited are kept until they clear the site data of their browser.
