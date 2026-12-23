import { createElement, useEffect, useRef, type CSSProperties } from 'react';
import 'sprite-buddy/element';
import type { Pet } from '../core/types';
import type { BuddyEventMap } from '../elements/events';
import type { FeatureName } from '../elements/shared';

interface SharedProps {
  /** A pet list (index.json), a pet folder or a pet.json URL. Default `/pets/index.json`. */
  pets?: string;
  /** Id of the pet to start with. */
  pet?: string;
  size?: 'S' | 'M' | 'L';
  wander?: boolean;
  theme?: 'light' | 'dark';
  /** URL of a JSON file with speech lines by path pattern. */
  lines?: string;
  /**
   * What the site offers, as names or a space separated string. Leave it out for everything; an empty
   * list switches every part off.
   */
  features?: string | readonly FeatureName[];
  /** A sitemap whose pages are offered in the page search and the speech editor. */
  sitemap?: string;
  /** URL of a JSON list of search results made by your server or build. */
  searchIndex?: string;
  /** Where chats are sent. Without it there is no chat. See the README for the endpoint. */
  chatUrl?: string;
  /** How the chat starts: resting next to the buddy, or as a dialog. A visitor's own choice wins. */
  chatView?: 'docked' | 'dialog';
  /** What the buddy says first in the chat. */
  chatGreeting?: string;
  /** Short questions offered under the greeting, as a list or separated by `|`. */
  chatSuggestions?: string | string[];
  className?: string;
  style?: CSSProperties;
  onPetChange?: (pet: Pet) => void;
  onError?: (error: unknown) => void;
}

export interface SpriteBuddyProps extends SharedProps {
  /** Link to your settings page, shown in the quick menu. */
  labUrl?: string;
  /** Comma separated path patterns where the buddy stays away, e.g. `/checkout*`. */
  hideOn?: string;
  /** Place the pet in the page flow instead of floating in the corner. */
  inline?: boolean;
  onPetClick?: (pet: Pet) => void;
}

export type BuddyLabProps = SharedProps;

function useElement(tag: string, props: SpriteBuddyProps) {
  const ref = useRef<HTMLElement>(null);
  const handlers = useRef(props);
  handlers.current = props;
  useEffect(() => {
    const el = ref.current!;
    const listeners: { [K in keyof BuddyEventMap]: (e: BuddyEventMap[K]) => void } = {
      'buddy-click': (e) => handlers.current.onPetClick?.(e.detail.pet),
      'buddy-change': (e) => handlers.current.onPetChange?.(e.detail.pet),
      'buddy-error': (e) => handlers.current.onError?.(e.detail.error),
    };
    const entries = Object.entries(listeners) as [string, EventListener][];
    for (const [name, fn] of entries) el.addEventListener(name, fn);
    return () => {
      for (const [name, fn] of entries) el.removeEventListener(name, fn);
    };
  }, []);
  const {
    pets,
    pet,
    size,
    wander,
    theme,
    className,
    style,
    lines,
    labUrl,
    hideOn,
    inline,
    sitemap,
    searchIndex,
    chatUrl,
    chatView,
    chatGreeting,
    chatSuggestions,
  } = props;
  const features = typeof props.features === 'string' ? props.features : props.features?.join(' ');
  return createElement(tag, {
    ref,
    suppressHydrationWarning: true,
    pets,
    pet,
    size,
    theme,
    lines,
    features,
    sitemap,
    style,
    class: className,
    'lab-url': labUrl,
    'hide-on': hideOn,
    'search-index': searchIndex,
    'chat-url': chatUrl,
    'chat-view': chatView,
    'chat-greeting': chatGreeting,
    'chat-suggestions': Array.isArray(chatSuggestions) ? chatSuggestions.join('|') : chatSuggestions,
    wander: wander ? '' : undefined,
    inline: inline ? '' : undefined,
  });
}

/** The floating companion. Safe to render on the server. */
export function SpriteBuddy(props: SpriteBuddyProps) {
  return useElement('sprite-buddy', props);
}

/** The visitor's settings page. Safe to render on the server. */
export function BuddyLab(props: BuddyLabProps) {
  return useElement('buddy-lab', props);
}

export type { Pet, PetState } from '../core/types';
