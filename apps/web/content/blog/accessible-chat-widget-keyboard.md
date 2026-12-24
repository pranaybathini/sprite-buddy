---
title: A chat widget that works without a mouse
description: Seven things to check so that people who use a keyboard or a screen reader can use the chat on your website, with the mistakes I made in mine.
date: 2026-12-24
order: 8
cover: /img/post-keyboard.webp
---

Put your mouse in a drawer and try the chat on your favourite website. Can you open it? Can you get out again? A lot of them fail at one of those two.

I went through my own chat this way before I released it and found more than I expected. This is the list I use now. It works for any chat widget, not only mine.

## 1. You can reach the button

Press Tab until you get to the chat. If you never do, it is probably a clickable `div`. Use a real `button`. You also need to see where you are, so do not remove the focus outline without drawing another one.

## 2. Opening it puts you in the box

When the chat opens, the cursor should be in the text field. Nobody opens a chat to look at it.

## 3. Escape closes it, and you are back where you were

After closing, the focus belongs on the button that opened the chat. Otherwise a keyboard user starts again at the top of the page.

There is a trap here. My chat first listened for Escape everywhere on the page. So if you pressed Escape in a form next to it, the chat closed too. Now it leaves that key alone when you are busy somewhere else.

## 4. It never steals your cursor

I had this bug. A visitor asks something, goes back to filling in a form, and the answer arrives. My chat grabbed the cursor and the rest of their sentence landed in the chat box. An answer may appear whenever it likes, but it may not move the focus.

## 5. Enter does one thing

Enter sends the message. It should not also cancel the answer that is on its way because the button happens to say Stop at that moment. Mine did.

If you write in Japanese or Chinese, Enter also confirms the word you are composing. The browser tells you when that is happening with `event.isComposing`, so check it before you send:

```js
input.addEventListener('keydown', (event) => {
  if (event.key !== 'Enter' || event.isComposing) return
  send()
})
```

## 6. A screen reader hears the answer

Text that shows up on a page is silent unless you say otherwise. Put the conversation in an element with `role="log"`. New messages are then read out politely, after whatever the reader was saying. Mark it as busy while an answer is still arriving, or people hear it in scraps.

## 7. It is calm and readable

If someone asked their device for less motion, skip the bouncing. Text needs enough contrast, and 4.5 to 1 is the usual minimum for normal text. On phones, give the text field letters of at least 16 pixels, because Safari on an iPhone zooms the whole page when they are smaller.

![The chat with its text field in focus and a visible outline around it](/img/post-keyboard.webp)

## Try it on this page

The buddy in the corner follows this list. Its buttons come last on the page, so click near the bottom and press Tab until they light up. Open the chat with Enter, then press Escape. Ctrl and K (Cmd and K on a Mac) opens the search from anywhere.

If you find something that does not work for you, I would really like to know. [Open an issue](https://github.com/pranaybathini/sprite-buddy/issues/new) and tell me which browser and screen reader you use. The full list of shortcuts is in [Keyboard and accessibility](/docs/keyboard-and-accessibility).
