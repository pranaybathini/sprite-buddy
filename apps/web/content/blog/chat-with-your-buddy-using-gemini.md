---
title: Let visitors chat with your buddy, free with Gemini
description: Add a chat to your buddy in a few minutes with one generated function and a free Gemini key. Your key never reaches the browser.
date: 2026-12-24
order: 1
cover: /img/chat-bubbles.png
---

In an earlier post I said the buddy would learn to talk back. It can now. Chat is in the next release of Sprite Buddy, and this post walks through adding it with Gemini, because Google has a free tier that is enough to try it.

The picture above shows the chat on a test page. The reply in it was written in advance for the screenshot and did not come from Gemini.

## The one rule: your key stays on your server

A chat needs an API key, and a key in the page is a key anyone can copy. So the buddy never holds one. It sends the conversation to a small function that you run, and that function holds the key and talks to the model. The package calls no model itself and has no dependencies.

## Add it in four steps

1. Write the function. Run this in your project folder:

```bash
npx sprite-buddy chat --provider google
```

It creates `api/chat.ts` for a plain or Vite site, or `app/api/chat/route.ts` for the Next.js App Router. It never overwrites a file that exists.

2. Install the Gemini SDK in your project:

```bash
npm install @google/genai
```

3. Get a key at [Google AI Studio](https://aistudio.google.com/apikey) and set three variables where your site runs. On Vercel that is Project Settings, then Environment Variables:

```text
GEMINI_API_KEY         your key
CHAT_MODEL             gemini-3.5-flash-lite
CHAT_ALLOWED_ORIGINS   https://yoursite.com
```

4. Point the buddy at the function:

```html
<sprite-buddy chat-url="/api/chat"></sprite-buddy>
```

A chat button joins the dock. In React the prop is `chatUrl`.

## Which model

I used `gemini-3.5-flash-lite`. Google lists it as free for input and output, and for a buddy that answers in a sentence or two you do not need a bigger one. Model names change. While testing I tried an older Flash-Lite name and a new key got a not found error from Google, so pick a current name from Google's model list instead of copying one from an old post. When the model call fails the visitor sees a plain "Sorry, I couldn't answer that" and the details only go to your server log.

## Where the chat sits

The chat speaks in the buddy's own comic speech bubbles. The buddy waves, a bubble greets the visitor, and the box to type in opens beside the buddy. A thought cloud shows while an answer is on its way, and the answer comes back as a bubble with its tail on the buddy. Lists, code and links in an answer are drawn properly. You can give it a greeting and a few tap-to-ask suggestions with `chat-greeting` and `chat-suggestions`.

Two round buttons sit on the outline of the top bubble. One expands the chat into a dialog for longer conversations, and the visitor's choice is remembered. The other closes it. When chat is on, the page search also ends with a row like "Ask Blip about stilltab" that carries the question over.

## What the function protects

The generated function checks the `Origin` of every request against `CHAT_ALLOWED_ORIGINS`, keeps only user and assistant messages so a page cannot slip in its own instructions, caps how many messages and how long they can be, caps the reply, and limits how often one visitor can ask. The limit lives in the function's memory, so it is best effort. Turn on your host's own rate limiting too, because anyone can call a public address and every call costs you something.

## One thing to know about the free tier

On Gemini's free tier Google may use prompts and replies to improve its products. For a public site that means your visitors' messages could be used. A paid key does not do that. Decide before you put it on a busy page, and say so in your privacy notice either way.

## Other models

Gemini is one of four choices. `--provider anthropic` is the default, `openai` and `ai-sdk` are the others, and each writes a function for that provider's own SDK. The part that talks to the model is one short function at the top of the file, so you can also swap in any other SDK by editing it.

## What I tested

I ran the generated Gemini function against the real API from my own machine, opened the chat on a test page in a real browser, and sent a message. The reply streamed back, the key did not appear in the page or in anything the browser received, and Escape closed the window. I have not yet run this on a deployed site, so check your first deploy before you tell anyone.

If you try it, I would like to hear how it goes. You can tell me on [GitHub](https://github.com/pranaybathini/sprite-buddy/issues/new). The full guide is in the [chat docs](/docs/chat).
