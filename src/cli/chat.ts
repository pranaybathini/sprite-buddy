import fs from 'node:fs';
import path from 'node:path';
import { SheetError } from '../core/analyze';
import { CHAT_PROVIDERS, chatFunction, providerSetup, type ChatProvider } from './chat-template';
import { assertWritable, printable } from './files';
import type { Project } from './project';

/** Where the function goes, or null for a framework this command has no template for. */
function chatFile(project: Project) {
  switch (project.framework) {
    case 'next-app':
      return path.posix.join(project.sourceDir, 'api/chat/route.ts');
    case 'html':
    case 'vite':
      return 'api/chat.ts';
    default:
      return null;
  }
}

const nextSteps = (provider: ChatProvider, file: string) => {
  const { install, env, note } = providerSetup(provider);
  const others = CHAT_PROVIDERS.filter((p) => p !== provider).join(', ');
  return `
Next:
  1. Install the SDK the function uses:
       ${install}
  2. In your host's environment settings, set
${env.map((line) => `       ${line}`).join('\n')}
       CHAT_ALLOWED_ORIGINS   the sites allowed to chat, for example https://example.com (comma separated)
  3. Add chat-url="/api/chat" to <sprite-buddy> (chatUrl="/api/chat" in React).
  4. If the page has a strict Content-Security-Policy and the function is on another site, allow it:
       connect-src https://your-function-host.example
  5. On Vercel, add this to vercel.json. Without it a visitor who leaves does not stop the model:
       { "functions": { "${file}": { "supportsCancellation": true } } }

Prefer another provider? Run again with --provider (${others}), or edit the reply function in the file:
it only has to yield the answer piece by piece.

The rate limit inside the function is best effort. Also turn on your host's rate limiting
(on Vercel: Firewall, then Rate Limiting), because anyone can call a public endpoint.${note ? `\n\n${note}` : ''}`;
};

const OTHER_HOSTS = (framework: string) => `There is no chat template for ${framework} yet. Any server can do the job:
  - The buddy sends POST {"messages":[{"role":"user","content":"hi"}]} to the address in chat-url.
  - Answer 200 with the reply as streamed plain text.
  - Keep your API key on the server, check the Origin header, and limit message sizes.
Then add chat-url="<your address>" to <sprite-buddy>.`;

/** The provider named with `--provider`, Anthropic when none is named. */
function chosenProvider(name: string | undefined): ChatProvider {
  if (name === undefined) return 'anthropic';
  const found = CHAT_PROVIDERS.find((p) => p === name);
  if (!found)
    throw new SheetError(`Unknown provider "${printable(name)}". Choose one of: ${CHAT_PROVIDERS.join(', ')}.`);
  return found;
}

/** Refuses a target with a file where one of its folders should be, which could only fail half way. */
function assertFolders(root: string, file: string) {
  for (let folder = path.posix.dirname(file); folder !== '.'; folder = path.posix.dirname(folder)) {
    const place = path.join(root, folder);
    if (fs.existsSync(place) && !fs.statSync(place).isDirectory())
      throw new SheetError(`Cannot create ${printable(file)}: ${printable(folder)} is a file, not a folder.`);
  }
}

/** Writes the chat function for this project, never over a file that exists. */
export function runChat(project: Project, opts: { provider?: string; dryRun?: boolean; log: (line: string) => void }) {
  const { log, dryRun } = opts;
  const provider = chosenProvider(opts.provider);
  const file = chatFile(project);
  if (!file) return log(OTHER_HOSTS(project.framework));
  const target = path.join(project.root, file);
  const shown = printable(file);
  if (fs.existsSync(target)) log(`  kept     ${shown}`);
  else {
    assertFolders(project.root, file);
    if (!dryRun) {
      assertWritable(project.root, target);
      fs.mkdirSync(path.dirname(target), { recursive: true });
      fs.writeFileSync(target, chatFunction(provider), { flag: 'wx' });
    }
    log(dryRun ? `  Would create  ${shown}` : `  created  ${shown}`);
  }
  log(nextSteps(provider, shown));
}
