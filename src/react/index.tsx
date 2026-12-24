import { createElement, useEffect, useRef, useSyncExternalStore, type CSSProperties, type ReactNode } from 'react';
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
  chatSuggestions?: string | readonly string[];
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
  /** Your words for the search button: its tooltip and accessible name. The keyboard hint stays. */
  searchLabel?: string;
  /** Your words for the chat button. */
  chatLabel?: string;
  /** Your words for the settings button. */
  settingsLabel?: string;
  /** Your words for the button that leads to `labUrl`. */
  labLabel?: string;
  /** Your own dock icons: an `<svg>` or `<img>` with `slot="icon-search"`, `icon-chat`, `icon-settings` or `icon-lab`. */
  children?: ReactNode;
  onPetClick?: (pet: Pet) => void;
}

export type BuddyLabProps = SharedProps;

const noChanges = () => () => {};
/** False on the server and while its HTML is taken over, true from then on. */
const useInBrowser = () =>
  useSyncExternalStore(
    noChanges,
    () => true,
    () => false,
  );

function useElement(tag: string, props: SpriteBuddyProps) {
  const ref = useRef<HTMLElement>(null);
  const inBrowser = useInBrowser();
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
    searchLabel,
    chatLabel,
    settingsLabel,
    labLabel,
    children,
  } = props;
  const features = typeof props.features === 'string' ? props.features : props.features?.join(' ');
  const attributes = {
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
    'chat-suggestions': typeof chatSuggestions === 'string' ? chatSuggestions : chatSuggestions?.join('|'),
    'search-label': searchLabel,
    'chat-label': chatLabel,
    'settings-label': settingsLabel,
    'lab-label': labLabel,
    wander: wander ? '' : undefined,
    inline: inline ? '' : undefined,
  };
  // until the script runs the browser does not know the element, and would show the icons in the page
  return createElement(tag, attributes, inBrowser ? children : undefined);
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
