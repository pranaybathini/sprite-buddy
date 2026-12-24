import { h, icon } from './dom';

/** Replies are capped well below this already; the cap keeps a hostile one from costing more to draw. */
const MAX_CHARS = 32_768;
const MAX_URL = 2048;
/** Characters that turn the direction of the text after them, so an address can be made to read as another one. */
const TURNS = /[\u202A-\u202E\u2066-\u2069]/g;
const MAX_DEPTH = 2;
const SENTENCE_END = new Set(['.', ',', ';', ':', '!', '?', ')', "'", '"']);

/** A web address that is safe to open in a new tab: http or https, no password in it. */
function webAddress(raw: string): string | undefined {
  if (!raw || raw.length > MAX_URL) return;
  try {
    const url = new URL(raw);
    if ((url.protocol === 'https:' || url.protocol === 'http:') && !url.username && !url.password) return url.href;
  } catch {
    // not an address
  }
}

/** Whether the words of a link are themselves an address, and one on another site than the link leads to. */
function namesAnotherSite(label: string, href: string) {
  const words = label.trim();
  const named = /^https?:\/\//i.test(words) ? words : /^www\./i.test(words) ? `https://${words}` : '';
  const address = webAddress(named);
  return !!named && (!address || new URL(address).host !== new URL(href).host);
}

function anchor(href: string, label: string) {
  const words = namesAnotherSite(label, href) ? href : label;
  return h('a', { href, target: '_blank', rel: 'noopener noreferrer nofollow' }, words);
}

/**
 * The first place `needle` appears at or after `from`, remembering the answer. Looking for the same
 * marker from many starting points then costs one scan in total, which keeps odd input fast.
 */
function finder(text: string, needle: string) {
  let at = -2;
  return (from: number) => {
    if (at === -1 || at >= from) return at;
    return (at = text.indexOf(needle, from));
  };
}

/** Where an address that ends at the bracket at `end` really ends, when it has brackets of its own. */
function pastBrackets(text: string, from: number, end: number) {
  let open = 0;
  for (let i = from; i < text.length && i - from <= MAX_URL && !/\s/.test(text[i]); i++) {
    if (text[i] === '(') open++;
    else if (text[i] === ')' && open-- === 0) return i;
  }
  return end;
}

/** The end of a bare address, without the punctuation of the sentence around it. */
function trimAddress(text: string, from: number, end: number) {
  let extra = 0;
  for (let i = from; i < end; i++) extra += text[i] === ')' ? 1 : text[i] === '(' ? -1 : 0;
  while (end > from && SENTENCE_END.has(text[end - 1])) {
    // a bracket that was opened inside the address belongs to it
    if (text[end - 1] === ')' && extra-- <= 0) break;
    end--;
  }
  return end;
}

/** Bold, italic, code, links and bare addresses inside one line or paragraph. Anything unfinished stays text. */
function inline(text: string, depth = 0): Node[] {
  const nodes: Node[] = [];
  const nextTick = finder(text, '`');
  const nextBold = finder(text, '**');
  const nextStar = finder(text, '*');
  const nextJoin = finder(text, '](');
  const nextClose = finder(text, ')');
  let plain = '';
  const flush = () => {
    if (plain) nodes.push(document.createTextNode(plain));
    plain = '';
  };
  let i = 0;
  while (i < text.length) {
    const c = text[i];
    if (c === '`') {
      const end = nextTick(i + 1);
      if (end > i + 1) {
        flush();
        nodes.push(h('code', {}, text.slice(i + 1, end)));
        i = end + 1;
        continue;
      }
    } else if (c === '*' && depth < MAX_DEPTH) {
      const bold = text[i + 1] === '*';
      const end = bold ? nextBold(i + 2) : nextStar(i + 1);
      const start = i + (bold ? 2 : 1);
      if (end > start && text[start] !== ' ') {
        flush();
        nodes.push(h(bold ? 'strong' : 'em', {}, ...inline(text.slice(start, end), depth + 1)));
        i = end + (bold ? 2 : 1);
        continue;
      }
    } else if (c === '[') {
      const join = nextJoin(i + 1);
      const close = join > 0 ? nextClose(join + 2) : -1;
      const end = close > 0 ? pastBrackets(text, join + 2, close) : -1;
      const href = end > 0 ? webAddress(text.slice(join + 2, end)) : undefined;
      if (href && join > i + 1 && !text.slice(i + 1, join).includes('[')) {
        flush();
        nodes.push(anchor(href, text.slice(i + 1, join)));
        i = end + 1;
        continue;
      }
    } else if (c === 'h' && (i === 0 || /\s/.test(text[i - 1])) && /^https?:\/\//.test(text.slice(i, i + 8))) {
      let end = i;
      while (end < text.length && !/\s/.test(text[end])) end++;
      end = trimAddress(text, i, end);
      const href = webAddress(text.slice(i, end));
      if (href) {
        flush();
        nodes.push(anchor(href, text.slice(i, end)));
        i = end;
        continue;
      }
    }
    plain += c;
    i++;
  }
  flush();
  return nodes;
}

function codeBlock(code: string) {
  const copy = h('button', { class: 'copy', type: 'button', 'aria-label': 'Copy code' }, icon('copy', 14));
  copy.addEventListener('click', () => {
    try {
      void navigator.clipboard.writeText(code).then(
        () => {
          copy.replaceChildren(icon('check', 14));
          setTimeout(() => copy.replaceChildren(icon('copy', 14)), 1400);
        },
        () => {},
      );
    } catch {
      // copying is not allowed here
    }
  });
  return h('pre', {}, copy, h('code', {}, code));
}

const bullet = (line: string) => /^\s{0,3}[-*] /.test(line);
const numbered = (line: string) => /^\s{0,3}\d{1,3}[.)] /.test(line);
const fence = (line: string) => line.trimStart().startsWith('```');
const item = (line: string, ordered: boolean) => line.replace(ordered ? /^\s{0,3}\d{1,3}[.)] / : /^\s{0,3}[-*] /, '');

/**
 * Turns a reply into safe page content: paragraphs, lists, code blocks, bold, italic, code and web links.
 * It only ever builds text nodes and a few fixed elements, so nothing the model writes becomes markup.
 */
export function renderMarkdown(source: string): Node[] {
  const lines = source.slice(0, MAX_CHARS).replace(TURNS, '').split('\n');
  const out: Node[] = [];
  let paragraph: string[] = [];
  const endParagraph = () => {
    if (paragraph.length) out.push(h('p', {}, ...inline(paragraph.join('\n'))));
    paragraph = [];
  };
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (fence(line)) {
      endParagraph();
      const body: string[] = [];
      for (i++; i < lines.length && !fence(lines[i]); i++) body.push(lines[i]);
      out.push(codeBlock(body.join('\n')));
    } else if (bullet(line) || numbered(line)) {
      endParagraph();
      const ordered = numbered(line);
      const items: Node[] = [];
      for (; i < lines.length && (ordered ? numbered(lines[i]) : bullet(lines[i])); i++)
        items.push(h('li', {}, ...inline(item(lines[i], ordered))));
      i--;
      // a list that goes on after something else keeps its count
      out.push(ordered ? h('ol', { start: parseInt(line, 10) }, ...items) : h('ul', {}, ...items));
    } else if (!line.trim()) endParagraph();
    else paragraph.push(line);
  }
  endParagraph();
  return out;
}
