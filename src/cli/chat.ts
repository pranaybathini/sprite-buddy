import fs from 'node:fs';
import path from 'node:path';
import { assertWritable, printable } from './files';
import type { Project } from './project';
import { chatFunction } from './templates';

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

const NEXT_STEPS = `
Next:
  1. In your host's environment settings, set
       ANTHROPIC_API_KEY      your key
       CHAT_ALLOWED_ORIGINS   the sites allowed to chat, for example https://example.com (comma separated)
       CHAT_MODEL             optional, the model to use
  2. Add chat-url="/api/chat" to <sprite-buddy> (chatUrl="/api/chat" in React).
  3. If the page has a strict Content-Security-Policy and the function is on another site, allow it:
       connect-src https://your-function-host.example

The rate limit inside the function is best effort. Also turn on your host's rate limiting
(on Vercel: Firewall, then Rate Limiting), because anyone can call a public endpoint.`;

const OTHER_HOSTS = (framework: string) => `There is no chat template for ${framework} yet. Any server can do the job:
  - The buddy sends POST {"messages":[{"role":"user","content":"hi"}]} to the address in chat-url.
  - Answer 200 with the reply as streamed plain text.
  - Keep your API key on the server, check the Origin header, and limit message sizes.
Then add chat-url="<your address>" to <sprite-buddy>.`;

/** Writes the chat function for this project, never over a file that exists. */
export function runChat(project: Project, opts: { dryRun?: boolean; log: (line: string) => void }) {
  const { log, dryRun } = opts;
  const file = chatFile(project);
  if (!file) return log(OTHER_HOSTS(project.framework));
  const target = path.join(project.root, file);
  const shown = printable(file);
  if (fs.existsSync(target)) log(`  kept     ${shown}`);
  else {
    if (!dryRun) {
      assertWritable(project.root, target);
      fs.mkdirSync(path.dirname(target), { recursive: true });
      fs.writeFileSync(target, chatFunction, { flag: 'wx' });
    }
    log(dryRun ? `  Would create  ${shown}` : `  created  ${shown}`);
  }
  log(NEXT_STEPS);
}
