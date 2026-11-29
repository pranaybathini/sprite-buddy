import { createElement, useEffect, useRef, type CSSProperties } from 'react';
import 'sprite-buddy/element';
import type { Pet } from '../core/types';
import type { BuddyEventMap } from '../elements/events';

interface SharedProps {
  /** A pet list (index.json), a pet folder or a pet.json URL. Default `/pets/index.json`. */
  pets?: string;
  /** Id of the pet to start with. */
  pet?: string;
  size?: 'S' | 'M' | 'L';
  wander?: boolean;
  theme?: 'light' | 'dark';
  className?: string;
  style?: CSSProperties;
  onPetChange?: (pet: Pet) => void;
  onError?: (error: unknown) => void;
}

export interface SpriteBuddyProps extends SharedProps {
  /** URL of a JSON file with speech lines by path pattern. */
  lines?: string;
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
  const { pets, pet, size, wander, theme, className, style, lines, labUrl, hideOn, inline } = props;
  return createElement(tag, {
    ref,
    suppressHydrationWarning: true,
    pets,
    pet,
    size,
    theme,
    lines,
    style,
    class: className,
    'lab-url': labUrl,
    'hide-on': hideOn,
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
