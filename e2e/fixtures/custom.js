import { defineSetting } from '/dist/browser.js';

defineSetting({
  id: 'voice',
  label: 'Voice',
  type: 'choice',
  choices: [
    { value: 'soft', label: 'Soft' },
    { value: 'loud', label: 'Loud' },
  ],
});
defineSetting({ id: 'tips', label: 'Show tips', type: 'toggle', default: true, icon: 'messageCircle' });
