// Node 22+ defines its own `localStorage` global that hides the one jsdom provides.
const dom = (globalThis as { jsdom?: { window: Window } }).jsdom;
if (dom) Object.defineProperty(globalThis, 'localStorage', { value: dom.window.localStorage, configurable: true });

// jsdom's Blob cannot be read with promises, which every supported browser can do
if (typeof Blob !== 'undefined' && typeof window !== 'undefined' && !('arrayBuffer' in Blob.prototype)) {
  const read = <T>(blob: Blob, how: 'readAsArrayBuffer' | 'readAsText') =>
    new Promise<T>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as T);
      reader.onerror = () => reject(new Error('Could not read the blob.'));
      reader[how](blob);
    });
  Object.assign(Blob.prototype, {
    arrayBuffer(this: Blob) {
      return read<ArrayBuffer>(this, 'readAsArrayBuffer');
    },
    text(this: Blob) {
      return read<string>(this, 'readAsText');
    },
  });
}

// jsdom draws no pseudo-elements and logs an error when asked about one
if (typeof window !== 'undefined') {
  const styleOf = window.getComputedStyle.bind(window);
  window.getComputedStyle = (el) => styleOf(el);
}
