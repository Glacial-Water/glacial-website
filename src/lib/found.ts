// D385 / D398: the answer to "How did you find us?" (src/components/FoundField.astro) and its check.
// The answer is the picked option's own words ('' while nothing is picked). The check runs on every send, with or without the leads sheet.

/** The picked option for the group, or '' when nothing is picked. */
export function foundValue(name: string): string {
  const r = document.querySelector<HTMLInputElement>('input[name="' + name + '"]:checked');
  return r ? r.value : '';
}

/** Run `fn` whenever the visitor picks an option (the WhatsApp message and the slip follow the choice). */
export function onFound(name: string, fn: () => void) {
  document.querySelectorAll<HTMLInputElement>('input[name="' + name + '"]').forEach((r) => r.addEventListener('change', fn));
}

/**
 * Stops the send button until one option is picked: the browser's own "please select one" bubble shows on the first option and focus goes there.
 * Registered before the form's own click handlers, in the capture phase, so no send and no WhatsApp link opens without an answer.
 * `applies` lets a page switch the check off (Order's walk-in sends nothing and shows no form).
 */
export function guardFound(button: HTMLElement, name: string, applies: () => boolean = () => true) {
  button.addEventListener('click', (e) => {
    if (!applies() || foundValue(name) !== '') return;
    e.preventDefault();
    e.stopImmediatePropagation();
    const first = document.querySelector<HTMLInputElement>('input[name="' + name + '"]');
    if (first) { first.reportValidity(); first.focus(); }
  }, true);
}
