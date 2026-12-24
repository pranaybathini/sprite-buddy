---
title: Features and settings
description: Choose exactly what your visitors get and add settings of your own.
group: Make it yours
order: 6
---

A good guest does not rearrange your furniture. That is why the site owner decides which parts of Sprite Buddy exist. Visitors can then only switch between the choices you left on.

## Choosing what visitors get

The `features` attribute is a list of names. Leave it out and everything is on. Name only the parts you want and every other button and shortcut disappears. A value that a visitor saved earlier for a part you removed is ignored.

| Name | What it gives the visitor |
|---|---|
| `search` | The Ctrl or Cmd and K page search and its dock button |
| `talk` | Speech bubbles and the speech editor in the lab |
| `chat` | The chat button and the Chat switch (only with a `chat-url`, see [Chat](/docs/chat)) |
| `pets` | Choosing a buddy in the menu and in the lab |
| `upload` | Adding their own buddy in the lab (needs `pets`) |
| `size` | The S and M and L buttons |
| `wander` | The wander around switch |
| `look` | The watch the cursor switch |
| `hide` | Hiding the buddy with Alt and H |
| `corner` | Back to corner with Alt and C |
| `shortcuts` | The keyboard shortcuts list in the lab |

```html
<!-- almost nothing, only the buddy and a size choice -->
<sprite-buddy features="size"></sprite-buddy>
```

When nothing is left for the menu its button goes away. The dock goes away once no button is left. Give `<buddy-lab>` the same list so both agree.

## Adding settings of your own

Sometimes a visitor should be able to choose something that is specific to your app. You can register your own switches and choices from code. They appear in the buddy menu and on the settings page and are saved in the visitor's browser. Your code reads them back whenever it needs them.

```js
import { defineSetting, getSetting, onSetting } from 'sprite-buddy';

defineSetting({ id: 'confetti', label: 'Confetti when I save', type: 'toggle', default: true, icon: 'settings' });
defineSetting({
  id: 'voice',
  label: 'Voice',
  type: 'choice',
  choices: [
    { value: 'soft', label: 'Soft' },
    { value: 'loud', label: 'Loud' },
  ],
  default: 'soft',
});

onSetting('voice', (value) => speak(value));
if (getSetting('confetti')) launchConfetti();
```

The [settings example](/examples#settings) is a notes app that does exactly this, so you can open the menu and watch the values change.

## Good habits

`defineSetting` returns a function that removes the setting, so a framework can call it when a component goes away. In React that is `useEffect(() => defineSetting({ ... }), [])`. Defining the same `id` again replaces the old one and `setSetting(id, value)` changes a value from your own interface.

There are a few limits. An id is made of lower case letters and digits and dashes with at most 32 characters. A label can have 60 characters and a choice can have up to 8 options. A site can add 12 settings in total. A value outside what you defined is ignored, so a stored or edited value can never reach your code in a shape you did not expect.
