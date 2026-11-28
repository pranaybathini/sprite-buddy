# sprite-buddy

Put a [Codex pet](https://developers.openai.com/codex) on any website. Point it at a pet folder
(`pet.json` + `spritesheet.webp`) and it plays the right animation row. No build step for your pets,
no manifest to hand-write.

- **Web component**: `<sprite-buddy src="/pets/fern">`, works in any framework or none
- **React**: `<SpriteBuddy pet="/pets/fern" state="wave" />`
- **Vanilla**: `new PetPlayer(element, pet)`
- **CLI**: `npx sprite-buddy add ~/.codex/pets/fern` optimizes and copies a pet into `public/pets/`
- Honors `prefers-reduced-motion`, ~3 KB of JS, no runtime dependencies

## Install

```sh
npm install sprite-buddy
```

## Use

```html
<script type="module">import 'sprite-buddy/element';</script>
<sprite-buddy src="/pets/fern" state="idle" width="96"></sprite-buddy>
```

```js
document.querySelector('sprite-buddy').play('wave');
```

```tsx
import { SpriteBuddy } from 'sprite-buddy/react';

<SpriteBuddy pet="/pets/fern" state="running" width={128} />
```

```ts
import { loadPet, PetPlayer } from 'sprite-buddy';

const pet = await loadPet('/pets/fern');
const player = new PetPlayer(document.getElementById('buddy')!, pet, { width: 96 });
player.setState('jump');
```

### States

`idle`, `runRight`, `runLeft`, `wave`, `jump` (plays once), `failed`, `waiting`, `running`, `review`.
Sheets are 1536 px wide and 9 rows (v1) or 11 rows (v2) of 208 px. Extra v2 rows are ignored for now.

### CLI

```sh
npx sprite-buddy inspect ~/.codex/pets/fern     # validate + frames per animation
npx sprite-buddy add ~/.codex/pets/fern         # -> public/pets/fern/{pet.json,spritesheet.webp}
```

## Pets and licensing

The code is MIT. **Pets are not included** except `assets/blip`, an original sample made for this
repo. Pets based on existing characters belong to their rights holders, so bring your own and check
that you may use them on your site.

## Develop

```sh
npm install
npm run sample      # regenerate assets/blip
npm test && npm run build
```
