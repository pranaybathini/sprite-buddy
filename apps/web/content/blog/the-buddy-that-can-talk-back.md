---
title: The buddy that can talk back
description: What the Sprite Buddy chat gives your visitors, who decides what it says, and why it is a character instead of a chat box.
date: 2026-12-24
order: 9
cover: /img/post-talk-back.webp
---

A buddy with a few prepared lines is a bit like a shop assistant who reads from a card. That is fine for a friendly hello. It falls short when somebody has a question.

Since version 0.2.0 you can connect the buddy to something that answers, and it turns into a chat with a face.

![Luna answering a question in a speech bubble on a dark page](/img/post-talk-back.webp)

## Why a buddy and not a chat box

Most chat widgets look like a support ticket. The buddy is already on the page and visitors can drag it aside or hide it, so asking it something is a small step.

It also shows what is going on without a spinner. It waits while you type and gets busy while the answer is on its way, with a thought cloud above its head. When the answer arrives it jumps. If something goes wrong it looks sorry and offers to try again.

## You decide who answers

The buddy sends the question to an address on your site and shows the text that comes back. What sits behind that address is up to you:

- **An AI model.** `npx sprite-buddy chat` writes the function for Claude, Gemini, OpenAI or the Vercel AI SDK. You describe your site in a few sentences and choose what it may talk about.
- **Your own answers.** A short list of questions and replies, with no AI and no key. The buddy on this site works like that.
- **Something you already have.** Any server that takes JSON and returns plain text will do.

## Short answers and long ones

The conversation starts in speech bubbles next to the buddy, so the page stays readable. For a longer talk the visitor can expand it into a window in the middle of the screen and go back at any time without losing a message.

## It stays optional

A buddy without a `chat-url` has no chat button and sends nothing. If you update from 0.1.1, your site works as it did. Visitors can also switch the chat off in the buddy's menu.

## Add it to your site

- [Let visitors chat with your buddy, free with Gemini](/blog/chat-with-your-buddy-using-gemini) uses a model
- [A website chatbot without AI](/blog/website-chatbot-without-ai) uses answers you write
- The [chat docs](/docs/chat) have every option

If you are missing something, [open an issue on GitHub](https://github.com/pranaybathini/sprite-buddy/issues/new).
