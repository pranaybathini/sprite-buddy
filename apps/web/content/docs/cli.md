---
title: Command line
description: Every command the sprite-buddy tool understands.
group: Pets
order: 10
---

The package ships a command line tool so you rarely edit pet files by hand. Run each command from the root folder of your project.

## init

```bash
npx sprite-buddy init
```

Detects your framework and copies the sample pet and makes a settings page. It adds the buddy to your layout after showing you the lines and asking. It never overwrites a file and `--dry-run` shows the plan without doing it.

## add

```bash
npx sprite-buddy add ~/.codex/pets/<name>
npx sprite-buddy add node_modules/sprite-buddy/assets/ember
```

Copies a pet folder into `public/pets/` and lists it in `index.json`. If you install `sharp` with `npm install -D sharp` it also shrinks the sheet and records the frame counts, so browsers load the pet faster.

## list and remove

```bash
npx sprite-buddy list
npx sprite-buddy remove <id>
```

`list` shows the pets that are registered and `remove` takes one out.

## inspect

```bash
npx sprite-buddy inspect ~/.codex/pets/<name>
```

Checks a pet folder without copying it. This is the quickest way to find out why a pet looks wrong.

## Options

| Option | What it does |
|---|---|
| `--dir` | Where the pets folder lives |
| `--cwd` | Run as if you were in another folder |
| `--force` | Replace a pet that already exists |
| `--dry-run` | Show what would happen and change nothing |
