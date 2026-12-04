import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { copy } from '../../copy';
import styles from './Toast.module.css';

export const TOAST_MS = 6000;

export interface ToastInput {
  message: string;
  action?: { label: string; onAction: () => void };
}

interface ToastItem extends ToastInput {
  key: number;
}

const ToastContext = createContext<((t: ToastInput) => void) | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<ToastItem | null>(null);
  const keyRef = useRef(0);

  const show = useCallback((t: ToastInput) => {
    keyRef.current += 1;
    setToast({ ...t, key: keyRef.current });
  }, []);

  return (
    <ToastContext.Provider value={show}>
      {children}
      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </ToastContext.Provider>
  );
}

export function useToast(): (t: ToastInput) => void {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used inside ToastProvider');
  return ctx;
}

export interface ToastProps {
  toast: ToastItem | null;
  onDismiss: () => void;
}

/** The live region is always rendered so screen readers pick up new messages. */
export function Toast({ toast, onDismiss }: ToastProps) {
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (!toast || paused) return;
    const t = setTimeout(onDismiss, TOAST_MS);
    return () => clearTimeout(t);
  }, [toast, paused, onDismiss]);

  const body = useMemo(() => {
    if (!toast) return null;
    return (
      <div
        className={`${styles.toast} on-dark`}
        key={toast.key}
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={() => setPaused(false)}
      >
        <span className={styles.message}>{toast.message}</span>
        {toast.action ? (
          <button
            type="button"
            className={styles.action}
            onClick={() => {
              toast.action?.onAction();
              onDismiss();
            }}
          >
            {toast.action.label}
          </button>
        ) : null}
        <button
          type="button"
          className={styles.close}
          onClick={onDismiss}
          aria-label={copy.dismiss}
        >
          <span aria-hidden="true">×</span>
        </button>
      </div>
    );
  }, [toast, onDismiss]);

  return (
    <div role="status" aria-live="polite" className={styles.region}>
      {body}
    </div>
  );
}
