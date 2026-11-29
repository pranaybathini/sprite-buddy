import { listCustomPets } from './custom';
import { loadPet, loadPetList } from './load';
import type { Pet } from './types';

/** A pet that can be picked: either one the site ships or one the visitor added. */
export interface CatalogItem {
  id: string;
  name: string;
  custom: boolean;
  /** URL of this pet's own speech lines, when it has them. */
  lines: string | null;
  load(): Promise<Pet>;
}

const cache = new Map<string, Promise<Pet>>();

/** Loads each pet once per page, forgetting failures so they can be tried again. */
function cached(src: string) {
  let hit = cache.get(src);
  if (!hit) {
    cache.set(src, (hit = loadPet(src)));
    hit.catch(() => cache.delete(src));
  }
  return hit;
}

/**
 * The site's pets followed by the visitor's. `error` is set when the site list failed,
 * and the visitor's own pets are still returned.
 */
export async function loadCatalog(src: string): Promise<{ items: CatalogItem[]; error?: unknown }> {
  const own = listCustomPets();
  let error: unknown;
  const site = await loadPetList(src).catch((e: unknown) => ((error = e), []));
  return {
    error,
    items: [
      ...site.map((e) => ({
        id: e.id,
        name: e.name,
        custom: false,
        lines: e.lines ?? null,
        load: () => cached(e.src),
      })),
      ...(await own).map((p) => ({
        id: p.id,
        name: p.name,
        custom: true,
        lines: null,
        load: () => Promise.resolve(p),
      })),
    ],
  };
}

/** The visitor's choice, else the site's choice, else the first pet. */
export function pickPet(items: CatalogItem[], ...wanted: (string | null | undefined)[]) {
  for (const id of wanted) {
    const hit = items.find((i) => i.id === id);
    if (hit) return hit;
  }
  return items[0];
}
