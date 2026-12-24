---
title: A chat widget that works without a mouse
description: Seven things a chat widget needs so that people with a keyboard or a screen reader can use it, with the code for each and how Sprite Buddy does it.
date: 2026-12-24
order: 8
cover: /img/post-keyboard.webp
---

Put your mouse aside and try the chat on a website you like. Can you open it with the keyboard? Can you close it again?

These seven points cover what a keyboard or screen reader user needs. They apply to any chat widget. Under each one is how the Sprite Buddy chat handles it.

## 1. A real button opens it

Use a `button` and not a clickable `div`. A button can be reached with Tab and pressed with Enter or Space without any extra code. Keep a visible outline on it when it has the focus.

*In Sprite Buddy the chat, search and settings buttons under the buddy are real buttons with labels.*

## 2. The cursor starts in the text field

Somebody who opens a chat wants to type. Move the focus into the field when it opens:

```js
chat.hidden = false
input.focus()
```

*In Sprite Buddy the field is ready as soon as the chat is open.*

## 3. Escape closes it and returns the focus

Put the focus back on the button that opened the chat. Without this a keyboard user is sent back to the top of the page.

Listen for Escape with care. If the visitor is in a form or a dialog of your page, that key belongs to the page.

*In Sprite Buddy Escape closes the chat and the focus returns to the chat button. The key is left alone while the visitor is typing in one of your fields.*

## 4. New answers leave the focus alone

A visitor may ask something and go on filling in a form while the answer is written. If the chat takes the focus when the answer arrives, the rest of their sentence ends up in the wrong box.

*In Sprite Buddy an answer never moves the cursor out of a field on your page.*

## 5. Enter sends and does nothing else

Many chats turn the Send button into a Stop button while an answer is running. Make sure that Enter does not press it by accident. A button with `type="button"` is not triggered by Enter in the text field.

Enter also confirms a word in Japanese, Chinese and Korean input. The browser tells you when that is happening:

```js
input.addEventListener('keydown', (event) => {
  if (event.key !== 'Enter' || event.isComposing) return
  send()
})
```

*In Sprite Buddy only a press on Stop itself stops an answer.*

## 6. A screen reader announces the answer

New text on a page is silent by default. Give the conversation `role="log"` and new messages are read out after the current sentence. Set `aria-busy` while an answer is still arriving, so it is read as a whole:

```html
<div role="log" aria-label="Chat" aria-busy="true"></div>
```

*Sprite Buddy does both.*

## 7. It is calm and easy to read

- Skip the animations for people who asked their device for less motion
- Keep the contrast of normal text at 4.5 to 1 or higher
- Use letters of at least 16 pixels in the text field on phones, because Safari on an iPhone zooms the page when they are smaller

*Sprite Buddy follows the reduced motion setting and uses 16 pixel letters on touch screens. If you change its colours, check the contrast of your own.*

![The chat with its text field in focus and a visible outline around it](/img/post-keyboard.webp)

## Try it on this page

The buddy in the corner has a chat. Its buttons come last on the page, so click near the bottom and press Tab until they light up. Enter opens the chat and Escape closes it. Ctrl and K (Cmd and K on a Mac) opens the page search from anywhere.

All shortcuts are listed in [Keyboard and accessibility](/docs/keyboard-and-accessibility). If something does not work with your browser or screen reader, please [open an issue](https://github.com/pranaybathini/sprite-buddy/issues/new).
