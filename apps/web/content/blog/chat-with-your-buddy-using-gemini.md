---
title: Let visitors chat with your buddy, free with Gemini
description: Add a chat to your buddy in a few minutes with one generated function and a free Gemini key. Your key never reaches the browser.
date: 2026-12-24
order: 2
cover: /img/chat-bubbles.png
---

Your buddy can answer questions. A visitor types something, the buddy thinks for a moment and the answer appears in its speech bubble. This guide connects it to Gemini, because Google has a free tier that is enough for a small site.

You need Sprite Buddy 0.2.0 or newer on your site, and a host that can run a function. The examples use Vercel.

## How it fits together

An API key inside a page can be copied by anyone who opens it. So the buddy never holds one. It sends the conversation to a small function on your site, and that function adds the key and talks to Gemini.

## Set it up

**1. Write the function.** Run this in your project folder:

```bash
npx sprite-buddy chat --provider google
```

It creates `api/chat.ts` for a plain or Vite site, or `app/api/chat/route.ts` for the Next.js App Router. A file that exists is kept.

**2. Install Google's library:**

```bash
npm install @google/genai
```

**3. Set three variables.** Get a key at [Google AI Studio](https://aistudio.google.com/apikey). On Vercel the variables go under Project Settings, then Environment Variables:

```text
GEMINI_API_KEY         your key
CHAT_MODEL             gemini-3.5-flash-lite
CHAT_ALLOWED_ORIGINS   https://yoursite.com
```

**4. Turn the chat on:**

```html
<sprite-buddy chat-url="/api/chat"></sprite-buddy>
```

In React the prop is `chatUrl`. A chat button now sits under the buddy.

## Choose a model

`gemini-3.5-flash-lite` is part of the free tier and quick enough for answers of a sentence or two. Google retires model names over time, so take a current one from [the model list](https://ai.google.dev/gemini-api/docs/models) if this one is gone.

## Teach it about your site

Open the function and find `SYSTEM_PROMPT`. Whatever you write there is what the buddy knows about you:

```text
You are Blip, the helper on the website of Corner Bakery in Leeds.
We are open Tuesday to Sunday, 8 to 6. Cakes need two days' notice.
Answer in one or two sentences. If you do not know something, say so.
```

## Greet people and suggest questions

```html
<sprite-buddy
  chat-url="/api/chat"
  chat-greeting="Hey! What are you looking for?"
  chat-suggestions="When are you open?|Can I order a cake?"
></sprite-buddy>
```

The suggestions show as buttons under the greeting, and pressing one sends it. Answers can contain lists, links and code. A visitor can expand the chat into a larger window, and the buddy remembers that choice.

If the page search is on, it ends with a row such as "Ask Blip about cakes", which carries the question over to the chat.

## Limits that are already in place

- Only the sites in `CHAT_ALLOWED_ORIGINS` get an answer
- A page cannot send its own instructions to the model
- Messages, conversations and answers have a maximum length
- One visitor can send 20 messages a minute

The last limit is counted in the memory of each server, so turn on rate limiting at your host as well. On Vercel it is under Firewall.

## When it does not answer

The visitor sees a short apology and a Try again button. Open the Network tab of your browser and look at the status of the request to `/api/chat`:

| Status | What to fix |
|---|---|
| 403 | The address of the page is missing from `CHAT_ALLOWED_ORIGINS`. Include `https://` and leave out the slash at the end |
| 404 | The function is not deployed, or `chat-url` points somewhere else |
| 429 | Too many messages in one minute |
| 502 | Gemini refused the request. Your server log has the reason, usually a wrong key or model name |

## Privacy on the free tier

On the free tier Google may use prompts and answers to improve its products, and that includes what your visitors type. A paid key does not do this. Mention the chat in your privacy notice either way.

## Use another model

`--provider` also accepts `anthropic`, `openai` and `ai-sdk`. The part that calls the model is one function named `reply`, so you can put any other library in there. All options are in the [chat docs](/docs/chat).
