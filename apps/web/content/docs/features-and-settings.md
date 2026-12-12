---
title: Features and settings
description: Choose what visitors get and register settings of your own.
order: 6
---

## Choose what visitors get

The `features` attribute lists what the site offers. Leave it out and everything is on. Name only what you want and the rest has no buttons and no shortcut and no setting. A value a visitor saved earlier for a part you left out is ignored.

| Name | What it gives the visitor |
|---|---|
| `search` | The Ctrl or Cmd and K page search and its dock button |
| `talk` | Speech bubbles and the speech editor in the lab |
| `pets` | Choosing a pet in the menu and in the lab |
| `upload` | Adding their own pet in the lab (needs `pets`) |
| `size` | The S, M and L buttons |
| `wander` | The wander around switch |
| `look` | The watch the cursor switch |
| `hide` | Hiding the buddy with Alt and H |
| `corner` | Back to corner with Alt and C |
| `shortcuts` | The keyboard shortcuts list in the lab |

```html
<!-- almost nothing, only the buddy and a size choice -->
<sprite-buddy features="size"></sprite-buddy>
```

When nothing is left for the menu its button goes away and the dock goes away when no button is left. Give `<buddy-lab>` the same `features` as your buddy.

## Add settings of your own

Register your own switches and choices from code. They appear in the buddy's menu and in `<buddy-lab>` and are saved in the visitor's browser and cleared by reset settings. Your code reads them back.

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

`defineSetting` returns a function that removes the setting, so a framework can call it when a component goes away. In React that is `useEffect(() => defineSetting({ ... }), [])`. Defining the same `id` again replaces it, and `setSetting(id, value)` changes a value from your own UI.

Limits apply. An id is lower case letters and digits and dashes (32 at most). Labels are 60 characters and a choice has up to 8 options and a site can add 12 settings. A value outside what you defined is ignored, so a stored or edited value can never reach your code. See it working in the [settings example](/examples#settings).
