import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline/promises';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { SheetError } from '../core/analyze';
import { PET_STATES } from '../core/types';
import { printable, readJson, stripControls } from './files';
import { runChat } from './chat';
import { runInit } from './init';
import { addPet, findSharp, readList, readPet, removePet } from './pets';
import { detectProject } from './project';

const HELP = `sprite-buddy <command>

  init                 Set up this project: sample pet, settings page and the buddy
  add <pet-folder>     Copy a pet into your site and list it in pets/index.json
  list                 Show the pets on your site
  remove <id>          Remove a pet from your site
  inspect <pet-folder> Check a pet folder without copying it
  chat                 Add the function that lets the buddy chat (Vercel, plain sites, Next.js)

Options
  --cwd <dir>          Project folder (default: current folder)
  --dir <dir>          Pets folder (default: public/pets, or pets for a plain site)
  --provider <name>    For chat: anthropic (default), openai, google or ai-sdk
  --force              Replace a pet or a chat function that already exists
  --yes, -y            Make the suggested edits without asking
  --dry-run            Show what would happen and write nothing
  --version, -v        Print the version

A pet folder holds pet.json and spritesheet.webp, for example ~/.codex/pets/<name>`;

// dist/cli.js sits one level below the package root
const packageRoot = path.dirname(path.dirname(fileURLToPath(import.meta.url)));

export interface Io {
  log: (line: string) => void;
  confirm: (question: string) => Promise<boolean>;
}

const terminal: Io = {
  // names from the project can reach these lines, so nothing printed may carry a terminal command
  log: (line) => console.log(stripControls(line)),
  async confirm(question) {
    if (!process.stdin.isTTY) return false;
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
    try {
      return /^(y|yes)?$/i.test((await rl.question(`${stripControls(question)} [Y/n] `)).trim());
    } finally {
      rl.close();
    }
  },
};

/** Runs one command. Expected problems are thrown as `SheetError`. */
export async function run(args: string[], io: Io = terminal, assets = packageRoot) {
  const { values, positionals } = parseArgs({
    args,
    allowPositionals: true,
    options: {
      cwd: { type: 'string' },
      dir: { type: 'string' },
      provider: { type: 'string' },
      force: { type: 'boolean' },
      yes: { type: 'boolean', short: 'y' },
      'dry-run': { type: 'boolean' },
      help: { type: 'boolean', short: 'h' },
      version: { type: 'boolean', short: 'v' },
    },
  });
  if (values.version) return io.log(String(readJson(path.join(assets, 'package.json')).version));
  const [command, target, ...extra] = positionals;
  if (!command || values.help) return io.log(HELP);
  if (extra.length || (command === 'chat' && target))
    throw new SheetError(`Unexpected argument "${extra[0] ?? target}".`);

  const root = path.resolve(values.cwd ?? '.');
  if (!fs.existsSync(root)) throw new SheetError(`No such folder: ${root}`);
  const project = detectProject(root);
  const petsDir = path.resolve(root, values.dir ?? path.join(project.publicDir, 'pets'));
  const need = (what: string) => {
    if (!target) throw new SheetError(`Missing ${what}. Run sprite-buddy --help.`);
    return target;
  };

  switch (command) {
    case 'init': {
      await runInit(project, {
        packageRoot: assets,
        dryRun: values['dry-run'],
        log: io.log,
        confirm: (question) => (values.yes ? Promise.resolve(true) : io.confirm(question)),
      });
      break;
    }
    case 'chat': {
      runChat(project, {
        provider: values.provider,
        force: values.force,
        dryRun: values['dry-run'],
        log: io.log,
      });
      break;
    }
    case 'add': {
      const pet = await addPet(need('<pet-folder>'), { root, petsDir, force: values.force, dryRun: values['dry-run'] });
      io.log(
        `${values['dry-run'] ? 'Would add' : 'Added'} ${pet.name} (${pet.id}) to ${path.relative(root, pet.dir)} (${Math.round(pet.bytes / 1024)} KB)`,
      );
      if (!pet.optimised) io.log('Tip: install sharp (npm install -D sharp) to shrink sheets as they are added.');
      break;
    }
    case 'list': {
      const pets = readList(petsDir);
      io.log(
        pets.length
          ? pets.map((p) => `${printable(p.id)}	${printable(String(p.name))}`).join('\n')
          : `No pets in ${petsDir}. Run sprite-buddy init or sprite-buddy add <pet-folder>.`,
      );
      break;
    }
    case 'remove': {
      const id = need('<id>');
      if (values['dry-run']) return io.log(`Would remove ${id}`);
      removePet(id, { root, petsDir });
      io.log(`Removed ${id}`);
      break;
    }
    case 'inspect': {
      const pet = await readPet(need('<pet-folder>'), await findSharp());
      io.log(
        `${pet.name} (${pet.id}): ${pet.info.width}x${pet.info.height} ${pet.info.type}, version ${pet.rowCount === 11 ? 2 : 1}`,
      );
      io.log(
        pet.rows
          ? PET_STATES.map((s) => `${s} ${pet.rows![s].frames}`).join(', ')
          : 'The size is correct. Install sharp to count the frames in each animation.',
      );
      break;
    }
    default:
      throw new SheetError(`Unknown command "${command}". Run sprite-buddy --help.`);
  }
}
