import { removeCustomPet, renameCustomPet } from '../core/custom';
import { h } from './dom';

const CONFIRM_MS = 4000;

export interface OwnPetHost {
  announce(message: string): void;
  failed(error: unknown): void;
}

/** Rename and remove controls for a visitor's own pet. Removing needs a second press. */
export function ownPetControls(id: string, name: string, host: OwnPetHost) {
  const row = h('div', { class: 'manage' });
  const rename = h('button', { class: 'btn', type: 'button', 'aria-label': `Rename ${name}` }, 'Rename');
  const remove = h('button', { class: 'btn danger', type: 'button', 'aria-label': `Remove ${name}` }, 'Remove');

  rename.addEventListener('click', () => {
    const field = h('input', { type: 'text', maxlength: 48, 'aria-label': `New name for ${name}` });
    field.value = name;
    let done = false;
    const finish = (save: boolean) => {
      if (done) return;
      done = true;
      row.replaceChildren(rename, remove);
      const next = field.value.trim();
      if (save && next && next !== name) renameCustomPet(id, next).catch((e: unknown) => host.failed(e));
    };
    field.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' && e.key !== 'Escape') return;
      e.preventDefault();
      finish(e.key === 'Enter');
      rename.focus();
    });
    field.addEventListener('blur', () => finish(true));
    row.replaceChildren(field);
    field.select();
  });

  // Safari moves focus nowhere when a button is clicked, so blur alone cannot cancel a confirmation
  let patience: ReturnType<typeof setTimeout> | undefined;
  const disarm = () => {
    clearTimeout(patience);
    remove.removeAttribute('data-armed');
    remove.textContent = 'Remove';
  };
  remove.addEventListener('click', () => {
    if (!remove.hasAttribute('data-armed')) {
      remove.setAttribute('data-armed', '');
      remove.textContent = 'Confirm';
      patience = setTimeout(disarm, CONFIRM_MS);
      return;
    }
    disarm();
    removeCustomPet(id).then(
      () => host.announce(`${name} was removed.`),
      (e: unknown) => host.failed(e),
    );
  });
  remove.addEventListener('keydown', (e) => e.key === 'Escape' && disarm());
  remove.addEventListener('blur', (e) => e.relatedTarget && disarm());
  row.append(rename, remove);
  return row;
}
