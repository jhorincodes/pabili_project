import { kindFor, playSfx, prepareSfx } from './sfx';

/**
 * Soft click sounds for buttons, dropdowns and checkboxes.
 * One listener on the whole document, so no component needs to know about sound.
 */
export function initClickSounds() {
  prepareSfx();
  document.addEventListener(
    'click',
    (e) => {
      const el = e.target.closest('button, [role="button"], select, input[type="checkbox"], a');
      if (!el || el.disabled) return;
      playSfx(kindFor(el));
    },
    true,
  );
}
