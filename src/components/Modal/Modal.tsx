import { useEffect, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import styles from './Modal.module.css';

export interface ModalProps {
  labelledBy: string;
  onClose: () => void;
  children: ReactNode;
  /** Element to focus when the modal closes; defaults to whatever had focus when it opened */
  returnFocusTo?: () => HTMLElement | null;
}

const FOCUSABLE =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** Radio groups are one Tab stop: when a radio in a group is checked, skip its unchecked siblings. */
function focusables(root: HTMLElement): HTMLElement[] {
  const all = [...root.querySelectorAll<HTMLElement>(FOCUSABLE)];
  return all.filter((el) => {
    if (!(el instanceof HTMLInputElement) || el.type !== 'radio' || el.checked) return true;
    return !all.some(
      (o) => o instanceof HTMLInputElement && o.type === 'radio' && o.name === el.name && o.checked,
    );
  });
}

/**
 * A modal sheet: role="dialog", focus moves inside on open, is trapped while open,
 * and returns to the trigger on close. Esc and a backdrop click close it.
 * The app root is made inert while the sheet is open.
 */
export function Modal({ labelledBy, onClose, children, returnFocusTo }: ModalProps) {
  const sheetRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const returnRef = useRef(returnFocusTo);
  returnRef.current = returnFocusTo;

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    const sheet = sheetRef.current;
    const first = sheet ? focusables(sheet)[0] : undefined;
    (first ?? sheet)?.focus();

    const root = document.getElementById('root');
    root?.setAttribute('inert', '');
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      root?.removeAttribute('inert');
      document.body.style.overflow = prevOverflow;
      const target = returnRef.current?.() ?? opener;
      // Wait a frame so the trigger is interactive again after inert is lifted.
      requestAnimationFrame(() => target?.focus());
    };
  }, []);

  function onKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
    if (e.key === 'Escape') {
      e.stopPropagation();
      onCloseRef.current();
      return;
    }
    if (e.key !== 'Tab' || !sheetRef.current) return;
    const items = focusables(sheetRef.current);
    if (items.length === 0) {
      e.preventDefault();
      return;
    }
    const firstEl = items[0]!;
    const lastEl = items[items.length - 1]!;
    if (e.shiftKey && document.activeElement === firstEl) {
      e.preventDefault();
      lastEl.focus();
    } else if (!e.shiftKey && document.activeElement === lastEl) {
      e.preventDefault();
      firstEl.focus();
    }
  }

  return createPortal(
    <div className={styles.layer} onKeyDown={onKeyDown}>
      <div className={styles.backdrop} onClick={() => onCloseRef.current()} aria-hidden="true" />
      <div
        ref={sheetRef}
        className={styles.sheet}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        tabIndex={-1}
      >
        {children}
      </div>
    </div>,
    document.body,
  );
}
