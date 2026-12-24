---
title: Add an AI chatbot to a Next.js site with your own key
description: A chat for the Next.js App Router with streaming answers, your own API key and a character instead of a grey box. Four commands and one prop.
date: 2026-12-24
order: 4
cover: /img/post-nextjs.webp
---

Building a chat in Next.js is a nice weekend project. Then you find out that the window, the scrolling, the loading state, the errors and the mobile layout take much longer than the part that calls the model.

Here is the short way. You get the whole interface as one component, and the route that talks to the model is a file in your project that you can read and change.

## Install it

```bash
npm install sprite-buddy
npx sprite-buddy init
```

`init` shows you which lines it wants to add to `app/layout.tsx` and waits for a yes. It also creates `app/_buddy/Buddy.tsx`, a small client component with the buddy in it. Start your site and there is a character in the corner of every page.

## Write the route

```bash
npx sprite-buddy chat
npm install @anthropic-ai/sdk
```

The first command creates `app/api/chat/route.ts`. Without a flag it uses Claude. Add `--provider openai`, `--provider google` or `--provider ai-sdk` if you prefer another one, and it tells you which package to install.

If your project has no TypeScript you get a `route.js` instead.

## Add your key

Put this in `.env.local`:

```bash
ANTHROPIC_API_KEY=your-key
CHAT_ALLOWED_ORIGINS=http://localhost:3000
```

Do not start the name with `NEXT_PUBLIC_`. Next.js copies those values into the JavaScript that every visitor downloads, and then your key is public. I wrote more about that in [Keep your AI API key out of the browser](/blog/keep-your-ai-api-key-out-of-the-browser).

On your live site use your real address for `CHAT_ALLOWED_ORIGINS`.

## Turn the chat on

Open `app/_buddy/Buddy.tsx` and add one prop:

```tsx
<SpriteBuddy
  pets="/pets/index.json"
  labUrl="/buddy-lab"
  chatUrl="/api/chat"
  chatSuggestions={['What do you do?', 'Show me your work']}
/>
```

Restart the dev server so it reads the new variables. A chat button now sits under the buddy, and answers appear word by word as the model writes them.

![The chat open as a dialog on a Next.js site](/img/post-nextjs.webp)

This picture is from the site you are reading, which runs on Next.js. The answers here are prepared, so no model wrote them.

## Make it yours

`SYSTEM_PROMPT` at the top of the route is where the buddy gets its manners and its facts. Tell it who you are, what you offer and what it should say when it does not know.

The function called `reply` is the only part that knows about Claude. It hands over text piece by piece. If you already use another library, replace the inside of that function and leave the rest.

## Before you go live

- Turn on rate limiting at your host. The route has a limit of its own, but every copy of the server counts separately.
- Set a monthly spending cap at your model provider.
- On Vercel add the `supportsCancellation` line that the command prints. Without it the model keeps writing after a visitor has closed the page, and you pay for words nobody reads.

The [React and Next.js page](/docs/react-api) has all the props, and [Chat](/docs/chat) explains the limits.
