import type { Pet } from '../core/types';

/** The events both elements fire, by name. */
export interface BuddyEventMap {
  'buddy-click': CustomEvent<{ pet: Pet }>;
  'buddy-change': CustomEvent<{ pet: Pet }>;
  'buddy-error': CustomEvent<{ error: unknown }>;
}
