---
title: React and Next.js
description: Props and tips for the React wrappers.
group: Reference
order: 12
---

The React wrappers are thin. They render the same custom elements and pass your props down as attributes, so everything in [Attributes and methods](/docs/attributes) applies.

## Components

```tsx
import { SpriteBuddy, BuddyLab } from 'sprite-buddy/react';
```

`SpriteBuddy` is the floating companion and `BuddyLab` is the settings page.

## Props

| Prop | Type |
|---|---|
| `pets` | `string` |
| `pet` | `string` |
| `size` | `'S' \| 'M' \| 'L'` |
| `wander` | `boolean` |
| `theme` | `'light' \| 'dark'` |
| `lines` | `string` |
| `features` | `string` or a list of feature names |
| `sitemap` | `string` |
| `searchIndex` | `string` |
| `chatUrl` | `string` |
| `chatView` | `'docked' \| 'dialog'` |
| `chatGreeting` | `string` |
| `chatSuggestions` | `string` or a list of strings |
| `labUrl` | `string` |
| `hideOn` | `string` |
| `inline` | `boolean` |
| `onPetClick` and `onPetChange` and `onError` | callbacks |

## Using it in the Next.js App Router

Put `SpriteBuddy` in your root layout and it will work without you adding `use client`. The wrapper is already a client component, and it renders safely during the server pass.

```tsx
import { SpriteBuddy } from 'sprite-buddy/react';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}
        <SpriteBuddy pets="/pets/index.json" labUrl="/buddy-lab" />
      </body>
    </html>
  );
}
```

## Reading settings in a component

```tsx
import { useEffect, useState } from 'react';
import { defineSetting, getSetting, onSetting } from 'sprite-buddy';

export function Confetti() {
  const [on, setOn] = useState(true);
  useEffect(() => {
    const remove = defineSetting({ id: 'confetti', label: 'Confetti', type: 'toggle', default: true });
    setOn(Boolean(getSetting('confetti')));
    const stop = onSetting('confetti', (v) => setOn(Boolean(v)));
    return () => { stop?.(); remove(); };
  }, []);
  return on ? <span>🎉</span> : null;
}
```
