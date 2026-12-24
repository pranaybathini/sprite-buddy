// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { renderMarkdown } from '../src/elements/markdown';

const render = (text: string) => {
  const box = document.createElement('div');
  box.append(...renderMarkdown(text));
  return box;
};

describe('renderMarkdown', () => {
  it('shows plain text as one paragraph and keeps single line breaks', () => {
    const box = render('first\nsecond');
    expect(box.querySelectorAll('p')).toHaveLength(1);
    expect(box.textContent).toBe('first\nsecond');
  });

  it('splits paragraphs on a blank line', () => {
    expect(render('one\n\ntwo').querySelectorAll('p')).toHaveLength(2);
  });

  it('marks bold, italic and inline code', () => {
    const box = render('a **bold** and *slanted* and `code` word');
    expect(box.querySelector('strong')?.textContent).toBe('bold');
    expect(box.querySelector('em')?.textContent).toBe('slanted');
    expect(box.querySelector('code')?.textContent).toBe('code');
    expect(box.textContent).toBe('a bold and slanted and code word');
  });

  it('draws a fenced block as code with a copy button, and keeps its text exactly', () => {
    const box = render('Try this:\n\n```js\nconst a = 1;\n  b();\n```\n\nDone.');
    const block = box.querySelector('pre code')!;
    expect(block.textContent).toBe('const a = 1;\n  b();');
    expect(box.querySelector('pre .copy')).toBeTruthy();
    expect(box.querySelectorAll('p')).toHaveLength(2);
  });

  it('copies the code when the button is pressed', async () => {
    const written: string[] = [];
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: async (t: string) => void written.push(t) },
      configurable: true,
    });
    const box = render('```\nnpm i x\n```');
    box.querySelector<HTMLButtonElement>('.copy')!.click();
    await Promise.resolve();
    expect(written).toEqual(['npm i x']);
  });

  it('does not break when copying is not allowed', () => {
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: async () => {
          throw new Error('no');
        },
      },
      configurable: true,
    });
    expect(() => render('```\nx\n```').querySelector<HTMLButtonElement>('.copy')!.click()).not.toThrow();
  });

  it('makes lists', () => {
    const box = render('- one\n- two\n\n1. first\n2. second');
    expect(box.querySelectorAll('ul li')).toHaveLength(2);
    expect(box.querySelectorAll('ol li')).toHaveLength(2);
  });

  it('keeps counting when a blank line or a nested list comes between the items', () => {
    const starts = (text: string) => [...render(text).querySelectorAll('ol')].map((list) => list.start);
    expect(starts('1. one\n\n2. two\n\n3. three')).toEqual([1, 2, 3]);
    expect(starts('1. one\n   - more\n2. two')).toEqual([1, 2]);
  });

  it('keeps the brackets that belong to an address', () => {
    const href = (text: string) => render(text).querySelector('a')!.getAttribute('href');
    const page = 'https://example.com/Mercury_(planet)';
    expect(href(`see [this](${page}) now`)).toBe(page);
    expect(href(`see ${page}.`)).toBe(page);
    expect(href(`(see ${page})`)).toBe(page);
    expect(href('(see https://example.com/x)')).toBe('https://example.com/x');
  });

  it('opens web links safely in a new tab', () => {
    const link = render('see [the docs](https://example.com/a?b=1) now').querySelector('a')!;
    expect(link.textContent).toBe('the docs');
    expect(link.getAttribute('href')).toBe('https://example.com/a?b=1');
    expect(link.getAttribute('target')).toBe('_blank');
    expect(link.getAttribute('rel')).toBe('noopener noreferrer nofollow');
  });

  it('links a bare address without its trailing punctuation', () => {
    const link = render('go to https://example.com/x, then rest').querySelector('a')!;
    expect(link.getAttribute('href')).toBe('https://example.com/x');
    expect(link.textContent).toBe('https://example.com/x');
  });

  it.each(['javascript:alert(1)', 'data:text/html,hi', 'vbscript:x', '//evil.test', '/relative', 'ftp://x.test'])(
    'never makes a link out of %s',
    (target) => {
      const box = render(`[click](${target})`);
      expect(box.querySelector('a')).toBeNull();
      expect(box.textContent).toBe(`[click](${target})`);
    },
  );

  it('shows the real address when the words of a link name another site', () => {
    const label = (text: string) => render(text).querySelector('a')!.textContent;
    expect(label('[https://bank.test/login](https://evil.test/login)')).toBe('https://evil.test/login');
    expect(label('[www.bank.test](https://evil.test/)')).toBe('https://evil.test/');
    expect(label('[https://bank.test](https://bank.test/login)')).toBe('https://bank.test');
    expect(label('[Node.js](https://nodejs.org/)')).toBe('Node.js');
  });

  it('drops characters that make text read backwards', () => {
    expect(render('go to \u202Etset.live\u202C now \u2066x\u2069').textContent).toBe('go to tset.live now x');
  });

  it('never turns markup into elements', () => {
    const box = render('<img src=x onerror=alert(1)> <script>alert(1)</script> **<b>x</b>**');
    expect(box.querySelector('img,script,b')).toBeNull();
    expect(box.textContent).toContain('<img src=x onerror=alert(1)>');
  });

  it('leaves an unfinished marker as text, as happens while a reply is still arriving', () => {
    expect(render('half **bold').textContent).toBe('half **bold');
    expect(render('half `code').textContent).toBe('half `code');
    expect(render('```js\nopen block').querySelector('pre code')?.textContent).toBe('open block');
  });

  it('stays fast on input made to be slow', () => {
    const start = performance.now();
    for (const text of [
      '*'.repeat(30_000),
      '['.repeat(30_000),
      '`'.repeat(30_000),
      '[a](' + 'b'.repeat(30_000),
      '**a'.repeat(10_000),
      '[a](https://a.b/('.repeat(1800) + ')',
      'https://a.b/' + ')'.repeat(30_000),
    ])
      render(text);
    expect(performance.now() - start).toBeLessThan(1500);
  });
});
