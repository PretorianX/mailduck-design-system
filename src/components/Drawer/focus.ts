const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'textarea:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',');

export function getFocusableElements(root: HTMLElement): HTMLElement[] {
  return Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
    (element) => element.tabIndex !== -1 && !element.hasAttribute('disabled'),
  );
}

const OUTSIDE_DIALOG_SELECTOR =
  '[role="dialog"][aria-modal="true"], [role="alertdialog"]';

function isFocusInOutsideDialog(panel: HTMLElement): boolean {
  const active = document.activeElement;
  if (!(active instanceof Element)) return false;
  const dialog = active.closest(OUTSIDE_DIALOG_SELECTOR);
  return Boolean(dialog && dialog !== panel && !panel.contains(dialog));
}

export function trapTabKey(
  event: KeyboardEvent,
  panel: HTMLElement,
): void {
  if (event.key !== 'Tab') return;
  if (isFocusInOutsideDialog(panel)) return;

  const focusable = getFocusableElements(panel);
  if (focusable.length === 0) {
    event.preventDefault();
    panel.focus();
    return;
  }

  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  const active = document.activeElement;
  const outside = !(active instanceof Node) || !panel.contains(active);

  if (event.shiftKey) {
    if (outside || active === first || active === panel) {
      event.preventDefault();
      last.focus();
    }
    return;
  }

  if (outside || active === last) {
    event.preventDefault();
    first.focus();
  }
}
