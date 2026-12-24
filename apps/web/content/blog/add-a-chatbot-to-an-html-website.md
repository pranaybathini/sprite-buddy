---
title: How to add a chatbot to a plain HTML website
description: No React, no build step and no monthly plan. One script tag, one element and one small function are enough to put a chatbot on a static HTML site.
date: 2026-12-24
order: 3
cover: /img/post-html.webp
---

You can add a chatbot to a plain HTML site without signing up for a widget service. If you can edit an HTML file and put it online, you have what you need.

There are two parts. The page shows the chat. A small function on a server writes the answers, because that is the only safe place for an API key.

## Part one is the page

Add these two lines before `</body>`:

```html
<script type="module" src="https://unpkg.com/sprite-buddy@0.2.0/dist/browser.js"></script>
<sprite-buddy chat-url="/api/chat"></sprite-buddy>
```

Look at it through a small local server, for example with `npx serve`. The chat stays hidden when you open the file straight from your disk. A character sits in the corner with a chat button under it, and you can type already. It will only say sorry, because nobody is answering yet.

![A plain HTML page with a chat in speech bubbles above a small character](/img/post-html.webp)

## Part two is the function

Go to the folder of your site in a terminal and run:

```bash
npx sprite-buddy chat --provider google
```

This writes one file, `api/chat.ts`. It checks which site is asking, limits how much one visitor can send, and passes the question to Gemini. Google has a free tier, which makes it a good start. `openai`, `anthropic` and `ai-sdk` work as well.

The function needs Google's library, so install it next to your page:

```bash
npm install @google/genai
```

## Put it online

The file is written for [Vercel](https://vercel.com), which turns everything in a folder named `api` into a function. Upload your site there and set three values under Settings, then Environment Variables:

```text
GEMINI_API_KEY         your key from aistudio.google.com/apikey
CHAT_MODEL             gemini-3.5-flash-lite
CHAT_ALLOWED_ORIGINS   https://yoursite.com
```

The last one is your own address. Requests from pages on other sites are turned away.

The command also prints a line for `vercel.json`. Add it, because it stops the model when a visitor leaves in the middle of an answer.

## My site is on GitHub Pages

GitHub Pages only serves files, so it cannot run the function. That is fine. Move the `api` folder and `package.json` to a small project of their own on Vercel, and use its full address in the page:

```html
<sprite-buddy chat-url="https://your-project.vercel.app/api/chat"></sprite-buddy>
```

Set `CHAT_ALLOWED_ORIGINS` to your GitHub Pages address and the two can talk to each other. The same trick works for any host that only takes HTML files.

## Give it something to know

Out of the box the model knows a lot about the world and nothing about you. Open `api/chat.ts` and look for `SYSTEM_PROMPT` near the top. Add your facts there in plain sentences:

```text
This is the website of Corner Bakery in Leeds. Open Tuesday to Sunday, 8 to 6.
Cakes need two days' notice. If you do not know something, say so and give the phone number.
```

The last sentence matters. It keeps the model from guessing when a visitor asks for something you did not mention.

## If you do not want AI at all

Skip the key and write the answers yourself. [A website chatbot without AI](/blog/website-chatbot-without-ai) has the function, which is about twenty lines.

The [chat docs](/docs/chat) list every option, and the [playground](/playground) lets you try the look before you touch your own site.
