// Node 22+ defines its own `localStorage` global that hides the one jsdom provides.
const dom = (globalThis as { jsdom?: { window: Window } }).jsdom;
if (dom) Object.defineProperty(globalThis, 'localStorage', { value: dom.window.localStorage, configurable: true });
