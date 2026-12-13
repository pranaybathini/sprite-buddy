---
title: Give your buddy a voice
description: One small file makes the buddy say something different on every page of your site.
date: 2026-12-13
order: 3
cover: /img/bubble.webp
---

A buddy that sits silently in the corner is charming for about ten seconds. After that it becomes furniture. The moment it says something about the page you are reading it feels like it belongs to your site.

## Start with what you would say

Think about three pages on your site. Maybe a home page and a blog post and a contact page. Write one sentence you would say to a visitor on each. That is genuinely all the content you need.

## Put it in a file

The file is JSON, which is a plain way of writing lists and names that every programming language can read. The names on the left are the paths of your pages and the lists on the right are what the buddy may say.

```json
{
  "/": ["Welcome! Take a look around."],
  "/blog/*": ["This one is worth reading to the end."],
  "/contact": ["Say hello, people like hearing from you."],
  "*": ["Hello there."]
}
```

The star means everything. A path that ends in a star matches every page below it and a lone star is the fallback for any page you did not mention. When two lines could match the more specific one wins.

One thing to know before you try this with the sample buddies. Blip and Ember already bring a lines file of their own, and a buddy's file replaces any key that it shares with yours. That is why the example above uses specific paths and not only the lone star, because a specific path is never replaced by a buddy's general fallback.

## Point the buddy at it

```html
<sprite-buddy lines="/lines.json"></sprite-buddy>
```

![A buddy with a speech bubble in the corner of a portfolio page](/img/bubble.webp)

## It does a little more than pick a line

When a page has several lines the buddy chooses one at random and never says the same one twice in a row. If someone stays on a page for a while it can say one of the `idle` lines to keep them company. A page you forgot to list still gets something, because the buddy falls back to any line it knows.

## Visitors can answer back

On the settings page visitors can rewrite what their buddy says on each page. Their words are stored in their own browser and they replace yours for that visitor only. Your lines stay as the friendly default.

## See it happen

Open the [playground](/playground), type a few lines into the box and press the button that makes the buddy speak. The page shows you the exact file it made so you can copy it. The details are in the [speech lines docs](/docs/speech-lines).
