---
title: Chat
description: Let visitors talk to the buddy. You run one small function that holds your API key.
group: Make it yours
order: 6.5
---

Chat is optional. A buddy without a `chat-url` has no chat button, sends nothing and behaves as before. It needs version 0.2.0 or newer.

The buddy on this page has a chat, so you can try it. Its answers are written in advance and no model is involved. [A website chatbot without AI](/blog/website-chatbot-without-ai) shows how that is done.

## How it works

The buddy sends the conversation to an address you give it. That address is a function on your server. The function holds your API key, asks the model and streams the answer back as plain text. The key never reaches the browser, and the package has no dependency on any model SDK.

```html
<sprite-buddy chat-url="/api/chat"></sprite-buddy>
```

In React use `chatUrl="/api/chat"`. The address must be `https:`, or a path on your own site. `http:` is accepted only for `localhost` and `127.0.0.1` while you develop. Any other address is ignored and the chat button stays hidden.

## Write the function

```bash
npx sprite-buddy chat                    # Anthropic, the default
npx sprite-buddy chat --provider openai
npx sprite-buddy chat --provider google  # Gemini
npx sprite-buddy chat --provider ai-sdk  # any model, through the Vercel AI SDK
```

It writes `api/chat.ts` for a plain or Vite site and `app/api/chat/route.ts` for the Next.js App Router (`route.js` when the project has no TypeScript). A file that exists is kept. To change provider later run it again with `--force`, which loses the edits you made to it. For Astro, SvelteKit, Nuxt and other projects it prints what the function has to do. Then install the SDK it uses, for example `npm install @google/genai`, and set these in your host's environment settings:

| Variable | Meaning |
|---|---|
| `GEMINI_API_KEY`, `OPENAI_API_KEY`, `ANTHROPIC_API_KEY`, `AI_GATEWAY_API_KEY` (for `ai-sdk`) | Your key, for the provider you chose |
| `CHAT_MODEL` | The model to use. Claude has a default. The others need one, for example `gemini-3.5-flash-lite` |
| `CHAT_ALLOWED_ORIGINS` | The sites allowed to chat, separated by commas, for example `https://example.com`. Add your local address while you develop, such as `http://localhost:3000` |

Model names change. If the model call fails, the visitor sees a short apology and the real error goes to your server log, so check there first.

On Vercel, add this to `vercel.json`. Vercel only tells a function that the visitor has left when it is asked to, and without it the model keeps writing, and costing you, until the answer is done. For Next.js the path is that of the route, for example `app/api/chat/route.ts`; the command prints the right one.

```json
{ "functions": { "api/chat.ts": { "supportsCancellation": true } } }
```

## Any other server

The buddy sends `POST` with JSON `{"messages":[{"role":"user","content":"hi"}]}`. Answer `200` with the reply as streamed `text/plain`. The reply may use simple Markdown. Keep your key on the server, check the `Origin` header, and limit message sizes. Nothing else is needed.

## Limits

The buddy sends at most 20 messages of 2,000 characters each, one request at a time, and gives up after 60 seconds. It reads at most 32 KB of reply and never sends cookies.

Replies are drawn as Markdown: paragraphs, lists, code blocks, bold, italic, inline code and links. Anything else is shown as plain text, so a reply can never add HTML, a script or an image to your page. A link must be `http` or `https`, and it opens in a new tab.

## How it looks

The default view is compact and is made of comic speech bubbles with an ink outline. When the chat opens the buddy waves and a bubble greets the visitor. The dock steps aside and a pill-shaped box to type in opens beside the buddy. The newest answer has a pointed tail to the buddy, and the visitor's words are small pills.

The shape of a bubble follows the moment. A thought cloud shows while an answer is on its way. A short answer that ends with an exclamation mark is a burst, an error is a jagged bubble, and everything else is round. The buddy joins in. It waits while the visitor types, works while it thinks, jumps when the answer arrives and looks sorry when it fails. The send button turns into a Stop button during an answer, and a failed answer offers Try again. When an answer breaks off, the words that arrived stay.

The three newest messages stay in view. Older ones fold into a button such as "2 earlier", and pressing it shows them again.

Two round buttons sit on the outline of the top bubble. One expands the chat and the other closes it. Escape also closes it, unless the visitor is typing in a field of your page or has one of your dialogs open.

The expanded view is a dialog in the middle of the window, with a backdrop and the whole conversation to scroll. A button in its header goes back to the compact view. The conversation and anything the visitor was typing stay as they are. Set `chat-view="dialog"` to start in this view. The visitor's own choice is remembered and wins over the attribute. The ordinary speech bubble hides while the chat is open.

```html
<sprite-buddy
  chat-url="/api/chat"
  chat-greeting="Hey! What are you looking for?"
  chat-suggestions="Explore projects|Find an article|Ask a question"
></sprite-buddy>
```

`chat-greeting` is what the buddy says first, up to 140 characters. It is shown but never sent to the model. `chat-suggestions` is up to four short questions of up to 40 characters, separated by `|`. They show as buttons under the greeting and tapping one sends it. They go away once the visitor has asked something. In React use `chatGreeting` and `chatSuggestions` (a list works too).

## From search to chat

When chat is on and the visitor has typed something, the page search ends with a row such as "Ask Blip about stilltab". Choosing it closes the search, opens the chat and asks "Tell me about stilltab". A question or a longer phrase is sent as it was written. Nothing is sent to your function until the row is chosen.

## Visitors and features

Visitors get a Chat switch in the menu, and in the lab when `<buddy-lab>` has the same `chat-url`. Leave `chat` out of the `features` list to remove it for everyone. See [Features and settings](/docs/features-and-settings).

## Keep the cost in check

The function checks the `Origin`, ignores any system prompt a page sends, refuses a request over 256 KB, and caps message and reply sizes. It ends the call to the model when the visitor leaves or after 60 seconds, and one question reaches the provider at most twice.

It also limits each visitor to 20 requests a minute. That limit lives in the function's memory, so it is best effort and each server copy counts on its own. It tells visitors apart by the `x-forwarded-for` header, so it only works behind a host or proxy that overwrites that header, as Vercel does. Turn on your host's rate limiting too, because anyone can call a public address. On Vercel that is Firewall, then Rate Limiting.

## Privacy

The conversation goes to your function and then to the model provider you chose. On Gemini's free tier Google may use prompts and replies to improve its products, so your visitors' messages could be used. A paid key does not do this. Say what you do in your privacy notice. If the page has a strict content security policy and the function is on another site, allow it in `connect-src`. See [Privacy and CSP](/docs/privacy-and-csp).

## Sites that copied the script

`init` copies the browser file into plain and Vite sites and never overwrites it. After upgrading, delete that copy and run `init` again to get chat.
