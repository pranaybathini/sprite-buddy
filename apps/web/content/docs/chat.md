---
title: Chat
description: Let visitors talk to the buddy. You run one small function that holds your API key.
group: Make it yours
order: 6.5
---

Chat is optional. A buddy without a `chat-url` has no chat button, sends nothing and behaves as before. Chat arrives in the next release of Sprite Buddy.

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

It writes `api/chat.ts` for a plain or Vite site and `app/api/chat/route.ts` for the Next.js App Router, and never overwrites a file that exists. For Astro, SvelteKit, Nuxt and other projects it prints what the function has to do. Then install the SDK it uses, for example `npm install @google/genai`, and set these in your host's environment settings:

| Variable | Meaning |
|---|---|
| `GEMINI_API_KEY`, `OPENAI_API_KEY`, `ANTHROPIC_API_KEY` | Your key, for the provider you chose |
| `CHAT_MODEL` | The model to use. Claude has a default. The others need one, for example `gemini-3.5-flash-lite` |
| `CHAT_ALLOWED_ORIGINS` | The sites allowed to chat, separated by commas, for example `https://example.com` |

Model names change. If the model call fails, the visitor sees a short apology and the real error goes to your server log, so check there first.

## Any other server

The buddy sends `POST` with JSON `{"messages":[{"role":"user","content":"hi"}]}`. Answer `200` with the reply as streamed `text/plain`. Keep your key on the server, check the `Origin` header, and limit message sizes. Nothing else is needed.

## Limits

The buddy sends at most 20 messages of 2,000 characters each, one request at a time, and gives up after 60 seconds. It reads at most 32 KB of reply and never sends cookies. The reply is shown as text, never as HTML.

## Where the chat sits

`chat-view="docked"` is the default. The chat rests above the buddy and the page stays usable. On a narrow screen it becomes a sheet along the bottom. `chat-view="dialog"` opens it as a dialog with a backdrop. A button in the chat header switches between the two and the visitor's choice is remembered, so it wins over the attribute. The speech bubble hides while the chat is open.

## Visitors and features

Visitors get a Chat switch in the menu and in the lab. Leave `chat` out of the `features` list to remove it for everyone. See [Features and settings](/docs/features-and-settings).

## Keep the cost in check

The function checks the `Origin`, ignores any system prompt a page sends, caps message and reply sizes, and limits each visitor to 20 requests a minute. That limit lives in the function's memory, so it is best effort and each server copy counts on its own. Turn on your host's rate limiting too, because anyone can call a public address. On Vercel that is Firewall, then Rate Limiting.

## Privacy

The conversation goes to your function and then to the model provider you chose. On Gemini's free tier Google may use prompts and replies to improve its products, so your visitors' messages could be used. A paid key does not do this. Say what you do in your privacy notice. If the page has a strict content security policy and the function is on another site, allow it in `connect-src`. See [Privacy and CSP](/docs/privacy-and-csp).

## Sites that copied the script

`init` copies the browser file into plain and Vite sites and never overwrites it. After upgrading, delete that copy and run `init` again to get chat.
