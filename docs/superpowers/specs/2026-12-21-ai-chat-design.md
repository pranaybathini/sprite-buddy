# AI chat for the buddy (design)

Status: built for 0.2.0. Kept as a record of the first plan; `docs/ARCHITECTURE.md` and the README describe what shipped.

## Intent

Visitors can talk to the pet. The site owner supplies the model and the key, and the key never reaches
the browser. The package stays dependency-free and has no server of its own.

The reason the maintainer gave is "AI chat and BYOT in the next version". They have not yet said what a visitor should
get from chatting that they do not get from speech bubbles and page search. That is the first thing to
confirm (see Open questions).

## Goals

- A chat panel opened from the buddy, streaming the reply as it arrives.
- A small, documented contract between the element and any endpoint, so owners are not tied to one provider.
- `sprite-buddy chat` writes a working Vercel function for the owner's choice of provider SDK and prints what to install and set.
- The key lives only in the owner's host environment.
- Hostile input rules in `AGENTS.md` hold for the new input (model replies and the endpoint response).

## Non-goals

- A hosted service run by this package.
- Visitor-supplied keys (option A). The contract leaves room for it later.
- Chat history saved across visits, tools, images, or markdown rendering. Replies are plain text.
- Button customization. It ships first as its own small change and decides where the chat button sits.

## Anti-goals

- A public endpoint that lets anyone use the owner's key as a free general chatbot.
- Any provider SDK or other runtime dependency in the package.
- Model output reaching the page as HTML.

## Approaches considered

1. **Visitor's own key, direct from the browser.** No server, but the key sits in `localStorage` readable by
   any script on the origin, providers differ on browser calls, and visitors must own a key. Deferred.
2. **Owner's function behind a `chat-url` contract (chosen by the maintainer).** Key stays server side. The
   package ships the element and a template. Costs the owner abuse protection, which the template provides.
3. **Hosted by the package.** Breaks "no server" and shifts cost to the maintainer. Rejected.

## Design

### Contract

`POST <chat-url>` with `Content-Type: application/json`:

```json
{ "messages": [{ "role": "user", "content": "hi" }] }
```

The response is `200` with a streamed `text/plain` body of the reply. Any other status is an error and the
body is ignored. Roles are `user` and `assistant` only; the system prompt is the endpoint's job.

### Element (`src/elements/chat.ts`, wired from `buddy.ts`)

- New attribute `chat-url`. With it unset, no chat button appears and nothing is fetched.
- Panel built with `h()` only. Reply text is appended as text nodes while streaming.
- Anything started is stopped in `disconnectedCallback`, including an in-flight request (`AbortController`).
- The panel is a new constructable stylesheet and uses no inline styles, so strict CSP still works.
- Shown only when the site allows it and the visitor has not switched it off (new `chat` setting, default on).

### Core (`src/core/chat.ts`, no DOM)

- Trims what is sent: at most 20 messages, 2,000 characters each, oldest dropped first.
- Reads the reply with the limits in `core/limits.ts`: `withTimeout` for time and a byte cap (32 KB) on the
  reply, `queue` so only one chat request runs at a time. If `readLimited` cannot read incrementally, add a
  streaming variant there rather than calling `res.text()` on the response.
- Only `https:` and same-origin relative URLs are accepted for `chat-url`, reusing `safeHref`.
- The response is never parsed as HTML or JSON.

### Template (`src/cli/templates.ts`, planned in `init.ts` style as `planChat`)

Writes `api/chat.ts` for a Vercel project. It:

- calls the Anthropic Messages API with `fetch`, key from `ANTHROPIC_API_KEY`, model from `CHAT_MODEL`
  (default a small, cheap model, my call);
- checks `Origin` against `CHAT_ALLOWED_ORIGINS` and rejects others;
- caps message count, message length and `max_tokens`, and ignores any `system` field from the client;
- applies a per-IP rate limit. In-memory limits do not hold across serverless instances, so the template
  does a best-effort in-memory check and the printed instructions point to Vercel's firewall rate limiting
  for a real limit;
- uses a fixed system prompt carrying the pet's name and personality, set by the owner in the file.

The CLI never overwrites an existing file and prints names through `printable()` as it does elsewhere.

### Views: docked and dialog (added after the first build)

- The chat rests above the buddy by default (below it when there is no room above, a sheet along the bottom
  below 480 px). It is not modal: no backdrop, the page stays clickable.
- A header button opens the same window as a dialog over the page, and back. The conversation is kept.
- New setting `chatView` (`docked` or `dialog`, default `docked`), owned by the `chat` feature. The `chat-view`
  attribute sets the site default; a visitor's saved choice wins. Only those two values are accepted.
- Speech bubbles do not show while the chat is open (`Talker.canShow` and `canChat` check for it).

### Providers (changed after the first build)

The template was first written for Anthropic only, over plain `fetch`. The maintainer wants bring-your-own-token
to stay open, so the owner uses their provider's own SDK:

- `sprite-buddy chat --provider anthropic|openai|google|ai-sdk` (default `anthropic`). An unknown name is refused
  and nothing is written.
- One file, in two parts. The guards (origin, CORS, size caps, rate limit, the fixed system prompt, the 502 on
  failure) are the same for every provider. A single `reply(messages)` function, which yields the answer piece by
  piece, is the only part that differs, and the owner can edit or replace it.
- The package still has no runtime dependency: the SDKs belong to the owner's project, and the command prints
  `npm install <sdk>`. Keys are read by each SDK from its own environment variable; `CHAT_MODEL` names the model
  (Anthropic has a default, the others require it and say so in the server log).
- The first words of the answer are awaited before replying, so a wrong key or model is a clean 502; a failure
  after that ends the text cleanly. What the provider said goes to the server log, never to the visitor.
- Checked against the real SDKs: all four files are type-checked against them, and the Anthropic, OpenAI and
  Google files were run with the real SDKs over their real streaming formats. The AI SDK file is type-checked
  only, because its gateway protocol was not faked.

### Hosts, frameworks and static sites

- The chat is a web component attribute, so it works from a plain `<script>` tag and in any framework
  through the existing wrappers. No build step is needed.
- The contract is plain HTTP. Any backend can implement it. Only Vercel has a template now; other hosts
  (`chat --host netlify|cloudflare`) can follow without changing the element.
- A static host (GitHub Pages, plain HTML) has no functions. Its owner deploys the endpoint elsewhere and
  points `chat-url` at it. The docs say so.
- **CORS.** A cross-origin endpoint must send CORS headers, including for the preflight `OPTIONS`. The
  template builds them from the same `CHAT_ALLOWED_ORIGINS` list it already checks, and never answers `*`.
  A same-origin endpoint needs none.
- **CSP.** A site with a strict CSP must allow the endpoint in `connect-src`. The docs and the output of
  `chat` say so, with the exact directive for the given `chat-url`.

### Security

New rows in `SECURITY.md` for: the chat endpoint response (size, time, text only), the `chat-url` scheme
check, and the template's origin, size and rate limits. The Limits section states that a public endpoint
costs the owner money and that the template's limits are a floor, not a guarantee.

## Constraints

- No runtime dependencies. No `innerHTML`. Importing any entry on a server touches no browser globals
  (`npm run smoke` checks this).
- Coverage thresholds in `vitest.config.ts` are not lowered.
- `CHANGELOG.md` mentions the feature.

## Tests

- Unit: trimming, URL check, reply byte cap, timeout, abort on disconnect, hostile reply (script tags,
  control characters, huge body, never-ending stream) rendered as text.
- CLI: `chat` writes the file, refuses to overwrite, prints sanitised names. Hostile cases go next to
  the existing ones in `test/cli-output.test.ts` and `test/limits.test.ts`.
- e2e: panel opens, streams a mocked reply, and works in light and dark.

## Left to the builder

- Exact panel layout and copy, and the stylesheet.
- Whether `limits.ts` needs a streaming reader.
- The default model name and the wording of the system prompt.
- File layout of the template for non-Vercel hosts. Only Vercel is in scope now.

## Open questions

1. What should a visitor get from chatting that speech bubbles and search do not give them? The answer
   decides the system prompt and whether the pet can know about the site's pages.
2. Should the default model be named in the template, or left for the owner to fill in?
