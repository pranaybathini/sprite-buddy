// The search of this site reads public/search-index.json, which is written by hand to keep its hints short.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import test from 'node:test'

const root = path.join(import.meta.dirname, '../..')
const { entries } = JSON.parse(fs.readFileSync(path.join(root, 'public/search-index.json'), 'utf8'))
const listed = entries.map((entry) => entry.path)
const written = ['docs', 'blog'].flatMap((kind) => fs.readdirSync(path.join(root, 'content', kind)).map((file) => `/${kind}/${file.replace(/\.md$/, '')}`))

test('the search finds every doc and every post', () => assert.deepEqual(written.filter((page) => !listed.includes(page)), []))

test('every result leads to a page that exists, once', () => {
  const pages = new Set([...written, '/playground', '/examples', '/lab', '/roadmap', '/blog'])
  assert.deepEqual(listed.filter((page) => !pages.has(page)), [])
  assert.equal(new Set(listed).size, listed.length)
})
