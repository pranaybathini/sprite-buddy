import { SpriteBuddyElement } from './buddy';
import { BuddyLabElement } from './lab';

/** Defines <sprite-buddy> and <buddy-lab>. Safe to call more than once and on the server. */
export function register() {
  if (typeof customElements === 'undefined') return;
  if (!customElements.get('sprite-buddy')) customElements.define('sprite-buddy', SpriteBuddyElement);
  if (!customElements.get('buddy-lab')) customElements.define('buddy-lab', BuddyLabElement);
}
