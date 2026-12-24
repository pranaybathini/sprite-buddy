---
title: How to add an animated mascot to your website
description: What makes a website mascot charming instead of annoying, which file format to pick, and how to put one in the corner of your page in a few minutes.
date: 2026-12-24
order: 6
cover: /img/post-mascot.webp
---

A mascot is the quickest way to make a site feel like somebody lives there. It is also the quickest way to annoy people, if you are old enough to remember a certain paper clip.

The difference is mostly manners. Let me start with those, and then we will put one on a page.

## Good manners for a mascot

**It stays out of the way.** The corner is fine. On top of the Buy button is not. Let people drag it somewhere else.

**It can leave.** One key or one click and it is gone, and it stays gone on the next page.

**It does not talk all the time.** A line when you arrive on a page is friendly. A line every ten seconds is a car alarm.

**It respects reduced motion.** Some people get dizzy from things that move. They have told their device about it, so listen.

**It is useful once in a while.** A mascot that can find a page or answer a question has a reason to be there.

## Which format to use

You have a few choices for the animation itself:

| Format | Good for | The catch |
|---|---|---|
| GIF or animated WebP | One loop that never changes | It cannot react to anything |
| Lottie or Rive | Smooth vector art from a designer | The page needs a player, and you need the design tool |
| Sprite sheet | Characters with many moods | You draw each frame |

A sprite sheet is one image with all the frames in a grid. The page shows one frame at a time, the way old video games did it. It needs nothing special in the browser, and switching from sleeping to waving is only a jump to another row. It is also how pets for Codex are made, so Sprite Buddy can play those as they are.

## Put one on your page

With plain HTML it is two lines before `</body>`:

```html
<script type="module" src="https://unpkg.com/sprite-buddy@0.2.0/dist/browser.js"></script>
<sprite-buddy></sprite-buddy>
```

With a project that uses npm, let the setup command do it. It works out which framework you use and asks before it changes a file:

```bash
npm install sprite-buddy
npx sprite-buddy init
```

You now have Blip in the corner. It waves, it can be dragged, and Alt and H hides it. The manners from above are built in.

![Five characters side by side: Blip, Ember, Hana, Sora and Luna](/img/post-mascot.webp)

## Give it something to say

Write a small file with a line or two for the pages that matter:

```json
{
  "/": ["Welcome in. The blog is the good part."],
  "/pricing": ["Not sure which plan? Start with the small one."]
}
```

Point the buddy at it with `lines="/lines.json"`. Write the way you would talk to somebody standing next to you. [Give your buddy a voice](/blog/give-your-pet-a-voice) has more on this.

## Make it your own character

The sample characters are a start. Your logo with two eyes and a pair of arms will do more for you than mine will. Draw nine rows of frames, one for each mood, and follow [Make your own buddy from a blank canvas](/blog/make-your-own-pet).

If you want to see moods, sizes and colours before you install anything, open the [playground](/playground) and play with it.
