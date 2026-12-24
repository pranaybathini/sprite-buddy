// Run with `npm test`. Node reads the TypeScript file itself.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import test from 'node:test'
import { answerTo, VOICES } from './replies.ts'

const root = path.join(import.meta.dirname, '../..')

const asked = {
  'How do I install you?': 'npm install sprite-buddy',
  'how to add this to my next.js site': 'sprite-buddy/react',
  'Can my site have this chat?': 'npx sprite-buddy chat',
  'Are you a real AI?': 'No AI here',
  'Show me the anime buddies': 'Hana',
  'Can I use Hana on my site?': 'this website only',
  'can i use gemini': 'Gemini',
  'is my api key safe': 'stays on your server',
  'how much does it cost': 'MIT',
  'Is it free?': 'MIT',
  'do you store my data': 'not saved',
  'how do i hide you': 'Alt H',
  'how do I draw my own buddy': '192 by 208',
  'does it work with codex pets': '~/.codex/pets',
  'can i change the colours': '--buddy-accent',
  'how big is it in KB': '41 KB',
  'does it work with a screen reader': 'Escape',
  'Tell me about search': 'Ctrl K',
  'plain html page': '<script type="module"',
  'does it work in Vue': 'web component',
  'it is not working': 'Troubleshooting',
  'who made this': 'Pranay Bathini',
  hi: 'Hello!',
  thanks: 'Any time!',
}
for (const [question, part] of Object.entries(asked)) {
  test(`"${question}" gets the answer about it`, () => assert.ok(answerTo(question).includes(part), answerTo(question)))
}

test('a question nobody prepared for says so', () => {
  for (const q of ['What is the capital of France?', 'asdf', '???', '日本語は？']) assert.equal(answerTo(q), VOICES.blip.fallback)
  assert.equal(answerTo('What is the weather on Mars like?', { ...VOICES.ada, answers: VOICES.ada.answers.slice(0, 2) }), VOICES.ada.fallback)
})

test("Ada's buddy knows Ada", () => {
  assert.match(answerTo('What has Ada built?', VOICES.ada), /Tidemark/)
  assert.match(answerTo('Is she available?', VOICES.ada), /ada@example\.com/)
  assert.match(answerTo('Where is Ada based?', VOICES.ada), /Lagos/)
})

test('the bakery knows its hours, allergies and cakes', () => {
  assert.match(answerTo('When are you open?', VOICES.bakery), /8 to 6/)
  assert.match(answerTo('Is anything vegan?', VOICES.bakery), /seeded loaf is vegan/)
  assert.match(answerTo('I have a nut allergy', VOICES.bakery), /may contain traces/)
  assert.match(answerTo('Can I order a cake?', VOICES.bakery), /two days/)
  assert.match(answerTo('how much is a croissant', VOICES.bakery), /2\.10/)
  assert.equal(answerTo('Who won the match?', VOICES.bakery), VOICES.bakery.fallback)
})

test('the coffee roaster picks beans', () => {
  assert.match(answerTo('A flat white', VOICES.coffee), /Ember blend/)
  assert.match(answerTo('Black, from a filter', VOICES.coffee), /Morning light/)
  assert.match(answerTo('something strong for espresso', VOICES.coffee), /Night shift/)
  assert.match(answerTo('When do you ship?', VOICES.coffee), /Wednesday/)
  assert.match(answerTo('how much is it', VOICES.coffee), /\$16/)
})

test('the invoicing app explains itself', () => {
  assert.match(answerTo('An invoice is overdue', VOICES.ledgerly), /INV-1043/)
  assert.match(answerTo('Who can see billing?', VOICES.ledgerly), /Members cannot/)
  assert.match(answerTo('What is unpaid?', VOICES.ledgerly), /7,380/)
  assert.match(answerTo('how do I create a new invoice', VOICES.ledgerly), /New invoice/)
  assert.match(answerTo('Tell me about team', VOICES.ledgerly), /Mina/)
})

test('every link in an answer leads to a page that exists', () => {
  const pages = new Set(['/', '/lab', '/docs', '/blog', '/roadmap', '/examples', '/playground'])
  for (const kind of ['docs', 'blog']) for (const f of fs.readdirSync(path.join(root, 'content', kind))) pages.add(`/${kind}/${f.replace(/\.md$/, '')}`)
  for (const { answers, fallback } of Object.values(VOICES))
    for (const text of [...answers.map((a) => a.text), fallback])
      for (const [, to] of text.matchAll(/\]\(([^)]+)\)/g)) assert.ok(/^https:\/\/github\.com\//.test(to) || pages.has(to), `no such page: ${to}`)
})
