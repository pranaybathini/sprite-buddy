---
title: Keep your AI API key out of the browser
description: You cannot hide a key in frontend code. Here is why, how to check whether yours is already public, and the small function that fixes it.
date: 2026-12-24
order: 5
cover: /img/post-key.webp
---

The first chat most people build calls OpenAI or Gemini straight from the page. It works on the first try, which is the problem. The key is now part of a file that you hand to every visitor.

## Why hiding it does not work

A browser has to download your code before it can run it. Anything in that code can be read by the person who owns the browser. It takes two clicks to open the developer tools and look at the network tab, and the key is right there in the request.

Making the code hard to read does not help, because the request still has to carry the real key. An `.env` file does not help by itself either. Build tools copy some variables into the page on purpose:

- Next.js does it for names that start with `NEXT_PUBLIC_`
- Vite does it for names that start with `VITE_`

Those prefixes mean "everybody may see this". They are fine for a public site id and wrong for a key.

## Check your own site

This takes a minute. Open your live site, open the developer tools and go to the Network tab. Use the chat once. If you see a request going to `api.openai.com`, `api.anthropic.com` or `generativelanguage.googleapis.com`, the browser is talking to the provider directly and your key is in that request.

You can also search what your build produced:

```bash
grep -rlE '\bsk-[A-Za-z0-9_-]{20}|AIza[A-Za-z0-9_-]{30}' dist .next/static 2>/dev/null
```

OpenAI and Anthropic keys start with `sk-`, and Google's have long started with `AIza`. The command prints the files that hold something of that shape, and each one is worth a closer look. No output is a good sign but not proof, because formats change.

## If you find it

Make a new key and delete the old one today. Do that before you clean up the code. A leaked key keeps working for whoever copied it, whatever your page looks like tomorrow. Then look at the usage page of your provider for days that seem too busy.

## The fix is a middleman

![The browser asks your function, your function holds the key and asks the model](/img/post-key.webp)

Your page sends the question to a small function on your own server. The function adds the key, asks the model and passes the answer back. The key never leaves the server.

You can write that function by hand. If you use Sprite Buddy for the chat, one command writes it for you:

```bash
npx sprite-buddy chat
```

The page then only knows an address:

```html
<sprite-buddy chat-url="/api/chat"></sprite-buddy>
```

## A middleman still needs a lock

Now the key is safe, but the address is public. Someone could send thousands of questions to it and you would get the bill. So the function should do a few boring things:

- Answer only the sites you list. This stops other websites from borrowing your chat. It does not stop a determined person with a script, because a script can claim to be any site.
- Limit how often one visitor can ask, and how long a question can be.
- Accept only questions and answers from the page, so nobody can swap your instructions for their own.
- Stop the model when the visitor leaves.

The generated function does all of these. Two more are up to you, and they matter most on a bad day: turn on rate limiting at your host, and set a monthly spending cap at your provider.

## No key, no problem

If your visitors mostly ask the same things, you may not need a model. The chat on this site has prepared answers and no key at all, which is the safest key there is. That is the story in [A website chatbot without AI](/blog/website-chatbot-without-ai).
