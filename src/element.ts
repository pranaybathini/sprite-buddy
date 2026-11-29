/** Importing this module defines <sprite-buddy> and <buddy-lab>. */
import { register } from './elements/register';
import type { SpriteBuddyElement } from './elements/buddy';
import type { BuddyLabElement } from './elements/lab';

register();

export { register };
export type { BuddyEventMap } from './elements/events';
export { SpriteBuddyElement } from './elements/buddy';
export { BuddyLabElement } from './elements/lab';
export { setDefaultPets } from './elements/shared';

declare global {
  interface HTMLElementTagNameMap {
    'sprite-buddy': SpriteBuddyElement;
    'buddy-lab': BuddyLabElement;
  }
}
