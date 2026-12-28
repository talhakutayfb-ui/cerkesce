/**
 * @file src/lib/smartKeyboardUtils.ts
 * @description AG-DICT-UI-UNIFICATION-073 — `<input>` ve `<textarea>` için
 * imleç konumu koruyan (cursor-preserving) düzenleme yardımcıları.
 */

export function insertTextAtRange(
  current: string,
  text: string,
  start: number,
  end: number,
): { value: string; cursor: number } {
  const safeStart = Math.max(0, Math.min(start, current.length));
  const safeEnd = Math.max(safeStart, Math.min(end, current.length));
  const value = current.slice(0, safeStart) + text + current.slice(safeEnd);
  return { value, cursor: safeStart + text.length };
}

export function deleteTextAtRange(
  current: string,
  start: number,
  end: number,
): { value: string; cursor: number; changed: boolean } {
  const safeStart = Math.max(0, Math.min(start, current.length));
  const safeEnd = Math.max(safeStart, Math.min(end, current.length));

  if (safeStart !== safeEnd) {
    return {
      value: current.slice(0, safeStart) + current.slice(safeEnd),
      cursor: safeStart,
      changed: true,
    };
  }
  if (safeStart > 0) {
    return {
      value: current.slice(0, safeStart - 1) + current.slice(safeStart),
      cursor: safeStart - 1,
      changed: true,
    };
  }
  return { value: current, cursor: 0, changed: false };
}

/**
 * React kontrollü `<input>` ve `<textarea>` öğelerinde native value setter ile
 * değeri günceller, `input` / `change` olaylarını tetikler ve imleç konumunu geri yükler.
 */
export function applyNativeElementValue(
  el: HTMLInputElement | HTMLTextAreaElement,
  nextValue: string,
  nextCursor: number,
): void {
  const view = el.ownerDocument?.defaultView ?? (typeof window !== 'undefined' ? window : null);
  const proto =
    view && el instanceof view.HTMLTextAreaElement
      ? view.HTMLTextAreaElement.prototype
      : view && el instanceof view.HTMLInputElement
        ? view.HTMLInputElement.prototype
        : null;

  const nativeSetter = proto ? Object.getOwnPropertyDescriptor(proto, 'value')?.set : undefined;
  if (nativeSetter) {
    nativeSetter.call(el, nextValue);
  } else {
    el.value = nextValue;
  }

  const EventCtor = view?.Event ?? Event;
  el.dispatchEvent(new EventCtor('input', { bubbles: true }));
  el.dispatchEvent(new EventCtor('change', { bubbles: true }));

  el.focus();
  const clamped = Math.max(0, Math.min(nextCursor, nextValue.length));
  try {
    el.setSelectionRange(clamped, clamped);
  } catch {
    // Desteklemeyen input tiplerinde sessizce geç
  }

  if (view && typeof view.requestAnimationFrame === 'function') {
    view.requestAnimationFrame(() => {
      try {
        el.setSelectionRange(clamped, clamped);
      } catch {
        // Element unmount olmuşsa yoksay
      }
    });
  }
}
