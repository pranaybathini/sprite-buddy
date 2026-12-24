---
title: A website chatbot without AI
description: Most visitors ask the same few questions. Here is a small chatbot with answers you write yourself, in about twenty lines, with no API key and no monthly bill.
date: 2026-12-24
order: 1
cover: /img/post-without-ai.webp
---

The buddy in the corner of this page can chat. Press the speech bubble under it and ask how to install it, or what it costs, or whether it is a real AI. It will tell you that it is not. I wrote every answer in advance and a small script picks the one that fits.

That is on purpose. The questions about a small package like this one are easy to guess, and a written answer is the same every time.

## When prepared answers are enough

Think of the last ten questions a visitor sent you. If you run a bakery it is probably the opening hours, allergies and how to order a cake. You already know those answers by heart, and they should be the same every time.

Prepared answers have a few things going for them:

- They cost nothing to run
- They never make something up
- Nobody's message goes to an AI company
- They still work when a provider has a bad day

The weak spot is easy to see too. Ask something I did not think of and you get a polite "I have no answer for that one". If your visitors ask a lot of different questions, a real model will serve them better.

## The whole thing in twenty lines

The buddy sends the conversation to an address on your site and shows whatever text comes back. It does not care who wrote that text. So the "bot" is a list and a bit of counting:

```ts
const answers = [
  { words: ['hour', 'open', 'close'], text: 'We are open from 8 to 6, Tuesday to Sunday.' },
  { words: ['vegan', 'nuts', 'allerg'], text: 'The seeded loaf is vegan. Our kitchen does use nuts.' },
  { words: ['order', 'cake', 'birthday'], text: 'Cakes need two days. Call us and we will sort it out.' },
]
const fallback = 'I do not know that one. Ask me about opening hours, allergies or ordering a cake.'

export async function POST(request: Request) {
  const { messages } = await request.json()
  const question = String(messages?.at(-1)?.content ?? '').toLowerCase()
  const score = (words: string[]) => words.filter((word) => question.includes(word)).length

  let best = { score: 0, text: fallback }
  for (const { words, text } of answers) {
    if (score(words) > best.score) best = { score: score(words), text }
  }
  return new Response(best.text)
}
```

In a Next.js project this file is `app/api/chat/route.ts`. On a plain site hosted on Vercel it is `api/chat.ts`.

Then tell the buddy where to send the questions:

```html
<sprite-buddy
  chat-url="/api/chat"
  chat-greeting="Hi! Ask me about opening hours, allergies or cakes."
  chat-suggestions="When are you open?|Is anything vegan?|Can I order a cake?"
></sprite-buddy>
```

## Small things that make it feel good

**Use half words.** `allerg` finds allergy, allergies and allergic. Watch out for very short ones though. A plain check like the one above finds "hi" inside "hide", and then says hello to somebody who wants the buddy gone.

**Offer the questions.** The `chat-suggestions` show up as buttons. Most people will press one instead of typing, and you already know those have an answer.

**Say what it is.** The greeting on this site tells you that the answers are written in advance. People are kinder to a simple bot when it does not pretend to be a clever one.

**Make the fallback useful.** "I do not understand" is a dead end. List what it does know, or link to your contact page.

## Moving to a real model later

Nothing in the page has to change. When the list gets too long, run `npx sprite-buddy chat` and it writes a function that talks to a model instead. The buddy keeps sending to the same address. [Let visitors chat with your buddy, free with Gemini](/blog/chat-with-your-buddy-using-gemini) shows that version.

If you want to see how this site does it, the list is one file in the [source on GitHub](https://github.com/pranaybathini/sprite-buddy/blob/main/apps/web/src/lib/replies.ts).
