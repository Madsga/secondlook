import type { ReactNode } from 'react';
import styles from './StatTile.module.css';

export type Tone = 'sky' | 'orange' | 'lime' | 'mint' | 'pink' | 'periwinkle';

export interface StatTileProps {
  label: string;
  value: ReactNode;
  tone: Tone;
  sub?: string;
  /** md: 32/38 (queue sidebar), lg: 36/42 (detail) */
  size?: 'md' | 'lg';
}

export function StatTile({ label, value, tone, sub, size = 'lg' }: StatTileProps) {
  return (
    <div className={`${styles.tile} ${styles[tone]} ${styles[size]}`}>
      <div className={`${styles.label} label`}>{label}</div>
      <div className={styles.value}>{value}</div>
      {sub ? <div className={styles.sub}>{sub}</div> : null}
    </div>
  );
}
