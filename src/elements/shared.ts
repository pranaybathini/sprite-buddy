import { loadCatalog, pickPet, type CatalogItem } from '../core/catalog';
import { onCustomPets } from '../core/custom';
import { queue } from '../core/limits';
import type { SearchEntry } from '../core/own-search';
import { fetchSearchIndex } from '../core/search-index';
import { spriteStyle } from '../core/player';
import { getSettings, type Settings } from '../core/settings';
import { Base, h, idle } from './dom';

// a long list must not start hundreds of loads at once
const loads = queue(4);

let defaultPets = '/pets/index.json';
/** Changes where pets come from when an element has no `pets` attribute. */
export function setDefaultPets(url: string) {
  defaultPets = url;
}

/** What both elements need: the site's defaults, the pet list and still previews. */
export class BuddyBase extends Base {
  protected catalog: CatalogItem[] = [];
  private unsubscribePets?: () => void;
  private catalogToken = 0;

  protected get siteDefaults(): Partial<Settings> {
    const size = this.getAttribute('size')?.toUpperCase();
    return {
      ...(size === 'S' || size === 'M' || size === 'L' ? { size } : {}),
      ...(this.hasAttribute('wander') ? { wander: true } : {}),
    };
  }

  /**
   * Whether a part of the buddy is available at all. The `features` attribute lists what to keep, for
   * example `features="talk"`; without it everything is on. A site that leaves a part out gets none of
   * it: no buttons, no shortcut and no settings for it.
   */
  protected feature(name: 'search' | 'talk') {
    const list = this.getAttribute('features');
    return list === null || list.split(/[\s,]+/).includes(name);
  }

  /** The site's own search list, if the `search-index` attribute names one. */
  protected async siteIndex(): Promise<SearchEntry[]> {
    const url = this.getAttribute('search-index');
    if (!url) return [];
    try {
      return await fetchSearchIndex(url);
    } catch (e) {
      this.fail(e);
      return [];
    }
  }

  protected get settings() {
    return getSettings(this.siteDefaults);
  }

  /** The pet to show now. */
  protected get chosen() {
    return pickPet(this.catalog, this.settings.pet, this.getAttribute('pet'));
  }

  protected emit(name: string, detail: unknown) {
    this.dispatchEvent(new CustomEvent(name, { detail, bubbles: true, composed: true }));
  }

  protected fail(error: unknown) {
    console.warn(`[sprite-buddy] ${error instanceof Error ? error.message : String(error)}`);
    this.emit('buddy-error', { error });
  }

  /** Loads the list now and again whenever the visitor adds or removes a pet. */
  protected watchCatalog(then: () => void) {
    const run = async () => {
      const token = ++this.catalogToken;
      const { items, error } = await loadCatalog(this.getAttribute('pets') || defaultPets);
      if (token !== this.catalogToken || !this.isConnected) return;
      this.catalog = items;
      if (error) this.fail(error);
      then();
    };
    this.unsubscribePets?.();
    this.unsubscribePets = onCustomPets(() => void run());
    void run();
  }

  protected unwatchCatalog() {
    this.catalogToken++;
    this.unsubscribePets?.();
    this.unsubscribePets = undefined;
  }

  /** A still preview of a pet that fills in once its sheet has loaded. */
  protected thumb(item: CatalogItem, width: number) {
    const el = h('span', { 'aria-hidden': 'true' });
    el.style.cssText = `display:block;width:${width}px;height:${Math.round((width * 208) / 192)}px`;
    idle(
      () =>
        void loads(() => item.load()).then(
          (pet) => Object.assign(el.style, spriteStyle(pet, 'idle', width)),
          (e) => this.fail(e),
        ),
    );
    return el;
  }
}
