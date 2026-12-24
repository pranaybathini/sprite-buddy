---
title: Command line
description: Every command the sprite-buddy tool understands.
group: Buddies
order: 10
---

The package ships a command line tool so you rarely edit buddy files by hand. Run each command from the root folder of your project.

## init

```bash
npx sprite-buddy init
```

Detects your framework and copies the sample buddy and makes a settings page. It adds the buddy to your layout after showing you the lines and asking. It never overwrites a file and `--dry-run` shows the plan without doing it.

## add

```bash
npx sprite-buddy add ~/.codex/pets/<name>
npx sprite-buddy add node_modules/sprite-buddy/assets/ember
```

Copies a buddy folder into `public/pets/` and lists it in `index.json`. If you install `sharp` with `npm install -D sharp` it also shrinks the sheet and records the frame counts, so browsers load the buddy faster.

## list and remove

```bash
npx sprite-buddy list
npx sprite-buddy remove <id>
```

`list` shows the buddies that are registered and `remove` takes one out.

## inspect

```bash
npx sprite-buddy inspect ~/.codex/pets/<name>
```

Checks a buddy folder without copying it. This is the quickest way to find out why a buddy looks wrong.

## chat

```bash
npx sprite-buddy chat --provider google
```

Writes the function that powers the [chat](/docs/chat): `api/chat.ts` for a plain or Vite site, `app/api/chat/route.ts` for the Next.js App Router (`route.js` when the project has no TypeScript). It prints what to install and which variables to set. `--provider` is `anthropic` (the default), `openai`, `google` or `ai-sdk`. A file that exists is kept unless you add `--force`, which writes it again and loses the edits you made to it.

## Options

| Option | What it does |
|---|---|
| `--dir` | Where the buddies folder lives |
| `--cwd` | Run as if you were in another folder |
| `--force` | Replace a buddy or a chat function that already exists |
| `--yes` | Answer yes to the questions `init` asks |
| `--provider` | Which model provider `chat` writes the function for |
| `--dry-run` | Show what would happen and change nothing |
