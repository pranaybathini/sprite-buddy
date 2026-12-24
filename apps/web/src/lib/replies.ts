/**
 * The prepared answers of the chats on this site. No model is involved: the question is compared with the words
 * each answer listens for, and the answer with the most hits wins. The visitor's words are never sent on,
 * stored or repeated.
 */
type Answer = {
  /** What it listens for: the start of a word, or a phrase when there is a space in it. */
  words: string[]
  /** Markdown. A link to a page of this site starts with a slash. */
  text: string
}

export type Voice = { answers: Answer[]; fallback: string }

const blip: Voice = {
  answers: [
    { words: ['hi', 'hello', 'hey', 'good morning', 'good evening', 'namaste'], text: 'Hello! Ask me how to install a buddy, what the chat can do, or how to draw a buddy of your own.' },
    { words: ['wow', 'cool', 'awesome', 'amazing', 'nice', 'cute', 'love', 'great'], text: 'That made my day!' },
    { words: ['thank', 'thanks', 'thx', 'cheers'], text: 'Any time!' },
    { words: ['bye', 'goodbye', 'see you', 'good night'], text: 'Bye! I will be in the corner if you need me.' },
    { words: ['joke', 'funny', 'make me laugh'], text: 'Why did the sprite never finish its book? It kept going back to the first frame.' },
    {
      words: ['real ai', 'an ai', 'you ai', 'chatgpt', 'llm', 'robot', 'a bot', 'human', 'real person', 'prepared', 'canned', 'who answers', 'are you real'],
      text: 'No AI here. Somebody wrote my answers in advance, and a small script picks the one that fits your question best.\n\nOn your own site you can do the same, or connect me to a real model. This post shows [how the prepared kind works](/blog/website-chatbot-without-ai).',
    },
    {
      words: ['what is sprite', 'what is this', 'what are you', 'who are you', 'what do you do', 'what can you do', 'sprite buddy', 'about'],
      text: 'I am a buddy from **Sprite Buddy**, a free npm package that puts a small animated companion on a website.\n\n- You can drag me around\n- I say lines the site owner wrote\n- I can search the pages\n- I can chat, like now\n\nHere is [the longer introduction](/docs/what-is-sprite-buddy).',
    },
    {
      words: ['install', 'set up', 'setup', 'get started', 'getting started', 'start', 'add you', 'add a buddy', 'add this to', 'put you on', 'npm', 'begin'],
      text: 'Two commands in your project folder:\n\n```bash\nnpm install sprite-buddy\nnpx sprite-buddy init\n```\n\nThe second one shows you the lines it wants to add and asks first. The [getting started guide](/docs/getting-started) walks through it.',
    },
    {
      words: ['react', 'next', 'nextjs', 'next.js', 'jsx', 'tsx'],
      text: 'Put this in your layout:\n\n```tsx\nimport { SpriteBuddy } from \'sprite-buddy/react\'\n\n<SpriteBuddy pets="/pets/index.json" />\n```\n\nIt is safe to render on the server. More in [Frameworks](/docs/frameworks).',
    },
    {
      words: ['html', 'script tag', 'cdn', 'wordpress', 'no build', 'static site', 'without npm'],
      text: 'A plain page needs one script and one element:\n\n```html\n<script type="module" src="https://unpkg.com/sprite-buddy@0.2.0/dist/browser.js"></script>\n<sprite-buddy></sprite-buddy>\n```\n\nThat is the whole thing. See [Getting started](/docs/getting-started).',
    },
    {
      words: ['astro', 'vite', 'vue', 'svelte', 'sveltekit', 'nuxt', 'angular', 'framework'],
      text: 'I am a web component, so I work in all of them. Import `sprite-buddy/element` once and write `<sprite-buddy>` in your layout. The exact lines are in [Frameworks](/docs/frameworks).',
    },
    {
      words: ['chat', 'chatbot', 'talk to', 'conversation', 'answer questions', 'this chat', 'reply', 'replies'],
      text: 'Yes, you can have this chat too. Run this and it writes the small function the chat needs:\n\n```bash\nnpx sprite-buddy chat\n```\n\nThen add `chat-url="/api/chat"` to the buddy. The [chat docs](/docs/chat) have every step.',
    },
    {
      words: ['gemini', 'openai', 'claude', 'anthropic', 'gpt', 'model', 'provider', 'ai sdk', 'llama', 'which ai'],
      text: 'You pick the model. The command can write the function for **Anthropic**, **OpenAI**, **Google** or the **Vercel AI SDK**, and you can edit it for any other.\n\nGemini has a free tier, so [this walkthrough](/blog/chat-with-your-buddy-using-gemini) uses it.',
    },
    {
      words: ['key', 'api key', 'secret', 'secure', 'security', 'safe', 'leak', 'expose', 'hack'],
      text: 'Your key stays on your server. I only talk to a function you run, and that function talks to the model. Nothing in the page ever holds the key. Here is [why that matters](/blog/keep-your-ai-api-key-out-of-the-browser).',
    },
    {
      words: ['price', 'pricing', 'cost', 'free', 'pay', 'paid', 'money', 'subscription', 'licence', 'license', 'commercial', 'mit'],
      text: 'The package is free under the MIT licence, for work projects too. If you connect the chat to a real model you pay that provider for what you use. The chat you are using now costs nothing, because the answers are prepared.',
    },
    {
      words: ['search', 'ctrl k', 'cmd k', 'command palette', 'find a page', 'palette', 'algolia'],
      text: 'Press **Ctrl K**, or **Cmd K** on a Mac. I search the pages of this site from a small file, with no search service behind it. You can have the same: [Page search](/docs/page-search).',
    },
    {
      words: ['speech', 'lines', 'bubble', 'say on', 'what you say', 'dialogue', 'voice'],
      text: 'You write a small JSON file with a few lines for each page:\n\n```json\n{ "/pricing": ["Not sure which plan? Start small."] }\n```\n\nI pick one when somebody opens that page. See [Speech lines](/docs/speech-lines).',
    },
    {
      words: ['my own', 'own buddy', 'own pet', 'draw', 'upload', 'custom character', 'custom pet', 'make a pet', 'make a buddy', 'create', 'spritesheet', 'sprite sheet'],
      text: 'A buddy is one image cut into frames, 192 by 208 pixels each. Draw nine rows, one for each animation, and it works.\n\n[Make your own buddy](/blog/make-your-own-pet) goes step by step. You can also [drop a sheet into the settings page](/lab) and try it right away.',
    },
    { words: ['codex', 'codex pet', 'chatgpt pet'], text: 'Pets made for Codex work as they are, with no conversion. Point the `add` command at the pet folder:\n\n```bash\nnpx sprite-buddy add ~/.codex/pets/<name>\n```\n\nThe [buddy format](/docs/pet-format) page explains why.' },
    {
      words: ['anime', 'hana', 'sora', 'luna', 'character', 'other buddies', 'ember', 'change buddy', 'switch', 'other pets', 'girl', 'chibi', 'live2d'],
      text: 'There are five of us here: **Blip**, **Ember**, **Hana**, **Sora** and **Luna**. Open the menu under me to swap, or meet everyone on the [settings page](/lab).\n\nHana, Sora and Luna are the anime ones. For now they live on this website only, and the package comes with Blip and Ember. [This post](/blog/anime-character-for-your-website) has more.',
    },
    {
      words: ['theme', 'theming', 'color', 'colour', 'css', 'style', 'brand', 'dark', 'icon', 'button', 'design', 'customize', 'customise', 'look like'],
      text: 'Colours are CSS properties, so you set them in your own stylesheet:\n\n```css\nsprite-buddy {\n  --buddy-accent: #be123c;\n}\n```\n\nThe buttons under me can have your icons and your words as well. It is all in [Theming](/docs/theming).',
    },
    {
      words: ['privacy', 'private', 'data', 'cookie', 'gdpr', 'track', 'store', 'stored', 'save my', 'record', 'collect'],
      text: 'What you choose here, like my size or your last searches, stays in your browser. Your chat messages go to a small function on this site that picks an answer and forgets them. They are not saved and they do not go to an AI company. More in [Privacy and CSP](/docs/privacy-and-csp).',
    },
    {
      words: ['size', 'kb', 'heavy', 'performance', 'slow', 'fast', 'speed', 'dependencies', 'dependency', 'lightweight', 'bundle', 'lighthouse'],
      text: 'About 41 KB gzipped for the one-file build, with no dependencies. With a bundler the chat part is a separate file that only loads when somebody opens it.',
    },
    {
      words: ['keyboard', 'accessible', 'accessibility', 'a11y', 'screen reader', 'shortcut', 'reduced motion', 'wcag'],
      text: 'Everything works without a mouse:\n\n- **Arrow keys** move me\n- **Alt H** hides me and brings me back\n- **Ctrl K** opens the search\n- **Escape** closes this chat\n\nI also keep still if your system asks for less motion. See [Keyboard and accessibility](/docs/keyboard-and-accessibility).',
    },
    {
      words: ['hide', 'go away', 'turn off', 'turn you off', 'disable', 'annoying', 'remove you', 'move you', 'close', 'drag', 'bigger', 'smaller'],
      text: 'Drag me wherever you like, or press **Alt H** and I am gone until you press it again. The menu under me changes my size. As a site owner you choose which of these your visitors get: [Features and settings](/docs/features-and-settings).',
    },
    {
      words: ['example', 'demo', 'playground', 'try it', 'preview', 'see it'],
      text: 'Two good places:\n\n- The [playground](/playground) lets you change every option and copy the code\n- The [examples](/examples) are seven small websites with a buddy on each',
    },
    { words: ['blog', 'read', 'article', 'post', 'tutorial', 'guide'], text: 'The [blog](/blog) has short posts that each explain one thing. If you want a chat like this one, start with [a website chatbot without AI](/blog/website-chatbot-without-ai).' },
    { words: ['who made', 'who built', 'who wrote', 'author', 'creator', 'pranay', 'behind this'], text: 'Pranay Bathini made me, as an open source project. The code is on [GitHub](https://github.com/pranaybathini/sprite-buddy).' },
    { words: ['bug', 'issue', 'problem', 'broken', 'not working', 'does not work', "doesn't work", 'error', 'help', 'support', 'contact', 'github', 'feature request'], text: 'Have a look at [Troubleshooting](/docs/troubleshooting) first, it covers the usual ones. If that does not fix it, please [open an issue](https://github.com/pranaybathini/sprite-buddy/issues) and say what you saw.' },
    { words: ['roadmap', 'next version', 'coming', 'future', 'planned', 'new in', 'changelog', 'latest version'], text: 'Version 0.2.0 brought this chat, a new search and buttons you can restyle. What comes after that is on the [roadmap](/roadmap).' },
  ],
  fallback:
    'I have no answer for that one. Mine are written in advance, and I know about installing, chat, search, drawing buddies, colours and privacy.\n\nThe [docs](/docs) cover everything else.',
}

/** The buddy on the made up portfolio of the examples page. */
const ada: Voice = {
  answers: [
    { words: ['hi', 'hello', 'hey'], text: 'Hello! Ask me about Ada and her work.' },
    { words: ['thank', 'thanks', 'cool', 'nice', 'wow', 'love', 'great'], text: 'I will tell her you said that!' },
    { words: ['who', 'about', 'ada', 'background', 'experience', 'where', 'based', 'live'], text: 'Ada is a product engineer in **Lagos**. She started as a mechanical engineer and has spent eight years shipping small tools that people keep using.' },
    { words: ['work', 'project', 'portfolio', 'built', 'made', 'show me', 'see', 'best'], text: 'Three to look at:\n\n- **Tidemark**, a tide and weather planner for small boats\n- **Hearth**, shared shopping lists that fit on a fridge\n- **Longform**, a writing app that hides every button until you pause\n\nI would start with Tidemark.' },
    { words: ['tidemark', 'boat', 'tide', 'weather'], text: 'Tidemark is from 2025. It plans trips for small boats around the tide and the weather. It is my favourite.' },
    { words: ['hearth', 'shopping', 'list', 'fridge'], text: 'Hearth is from 2024. It is a shopping list for the whole house, small enough to live on the fridge door.' },
    { words: ['longform', 'writing', 'write'], text: 'Longform is from 2023. Every button disappears while you write and comes back when you stop.' },
    { words: ['hire', 'available', 'freelance', 'job', 'contact', 'email', 'mail', 'reach', 'talk to', 'rate', 'price', 'cost'], text: 'The best way is to write to her at `ada@example.com`. She reads every message.' },
    { words: ['ai', 'bot', 'real', 'chatgpt', 'human', 'sprite', 'install'], text: 'Ada is made up and so is this website, and my answers were written in advance. The buddy is real though, and you can [put one on your own site](/docs/getting-started).' },
  ],
  fallback: 'I only know about Ada, her projects and how to reach her. Try asking what she has built.',
}

/** The buddy in the made up bakery of the examples page. */
const bakery: Voice = {
  answers: [
    { words: ['hi', 'hello', 'hey', 'good morning'], text: 'Hello! What can I get you?' },
    { words: ['thank', 'thanks', 'cool', 'nice', 'great', 'yum'], text: 'See you at the counter!' },
    { words: ['hour', 'open', 'close', 'closing', 'when', 'today', 'sunday', 'monday', 'weekend'], text: 'We are open **8 to 6, Tuesday to Sunday**. Mondays are for sleeping in.' },
    { words: ['vegan', 'nuts', 'allerg', 'gluten', 'milk', 'dairy', 'eggs', 'ingredient'], text: '- The seeded loaf is vegan\n- The croissants and knots contain butter and egg\n- Our kitchen uses nuts, so everything may contain traces\n\nWe have no gluten free bread.' },
    { words: ['cake', 'birthday', 'wedding', 'order', 'custom', 'notice'], text: 'Yes! Cakes start at 28 and need two days. Call us on `555 0142` and tell us the date, the size and what to write on top.' },
    { words: ['price', 'cost', 'much', 'how much', 'pay', 'card', 'cash'], text: 'A seeded loaf is 4.20, a croissant 2.10 and a cinnamon knot 2.60. We take cards and cash.' },
    { words: ['where', 'address', 'parking', 'find you', 'phone', 'call', 'contact', 'deliver'], text: 'We are on the corner of Mill Lane, next to the post office. The phone number is `555 0142`. We do not deliver yet.' },
    { words: ['bread', 'loaf', 'croissant', 'cinnamon', 'recommend', 'best', 'fresh'], text: 'Take the seeded loaf if there is one left. It comes out of the oven at eight and is usually gone by noon.' },
    { words: ['ai', 'bot', 'real', 'chatgpt', 'human', 'sprite', 'install'], text: 'This bakery is made up and my answers are a prepared list, with no AI. You can [build the same chat](/blog/website-chatbot-without-ai) for your own site.' },
  ],
  fallback: 'I do not know that one. Ask me about opening hours, allergies, prices or ordering a cake.',
}

export const VOICES = { blip, ada, bakery }

const plain = (text: string) => ` ${text.toLowerCase().replace(/[’‘]/g, "'").replace(/[^\p{L}\p{N}'.]+/gu, ' ').replace(/\.(?=\s|$)/g, '').trim()} `

/** How well an answer fits. A longer word says more than a short one, and a phrase about as much as a long word. */
function fit(question: string, { words }: Answer) {
  let score = 0
  for (const word of words) {
    // short words have to match as a whole, or "hi" would be found in "hide"
    const found = question.includes(word.includes(' ') || word.length < 5 ? ` ${word} ` : ` ${word}`)
    if (found) score += word.includes(' ') ? 8 : 3 + Math.min(word.length, 7)
  }
  return score
}

/** The prepared answer for a question, in Markdown. */
export function answerTo(question: string, voice: Voice = blip): string {
  const asked = plain(question)
  let best = ''
  let most = 0
  for (const answer of voice.answers) {
    const score = fit(asked, answer)
    if (score > most) [best, most] = [answer.text, score]
  }
  return best || voice.fallback
}
