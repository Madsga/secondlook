import type { ReactNode } from 'react';
import { copy } from '../../copy';
import type { User } from '../../data/types';
import { TopBar } from '../TopBar/TopBar';
import styles from './AppShell.module.css';

export interface AppShellProps {
  unreviewedCount: number;
  user: User;
  onResetDemo: () => void;
  /** Queue and audit pages use more top padding than the others */
  spacious?: boolean;
  children: ReactNode;
}

export function AppShell({
  unreviewedCount,
  user,
  onResetDemo,
  spacious = false,
  children,
}: AppShellProps) {
  return (
    <div className={styles.shell}>
      <a href="#main" className={styles.skip}>
        {copy.skipToContent}
      </a>
      <div className={styles.frame}>
        <TopBar unreviewedCount={unreviewedCount} user={user} />
        <main
          id="main"
          tabIndex={-1}
          className={`${styles.main} ${spacious ? styles.spacious : ''}`}
        >
          {children}
        </main>
        <footer className={styles.footer}>
          <span>{copy.conceptLabel}</span>
          <button type="button" className={styles.reset} onClick={onResetDemo}>
            {copy.resetDemo}
          </button>
        </footer>
      </div>
    </div>
  );
}
