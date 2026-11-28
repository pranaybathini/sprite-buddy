/** The single file build for a script tag. It falls back to the sample pet shipped beside it. */
import { setDefaultPets } from './elements/shared';
import './element';

setDefaultPets(new URL('../assets/blip/', import.meta.url).href);

export * from './element';
