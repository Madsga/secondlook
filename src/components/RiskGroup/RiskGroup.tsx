import { useId, type ReactNode } from 'react';
import { copy } from '../../copy';
import type { Risk } from '../../data/types';
import { euro } from '../../lib/format';
import styles from './RiskGroup.module.css';

export interface RiskGroupProps {
  risk: Exclude<Risk, 'low'>;
  count: number;
  amount: number;
  children: ReactNode;
}

export function RiskGroup({ risk, count, amount, children }: RiskGroupProps) {
  const id = useId();
  return (
    <section aria-labelledby={id} className={styles.group}>
      <h2 id={id} className={styles.labelRow}>
        <span className={`${styles.square} ${styles[risk]}`} aria-hidden="true" />
        <span className="label label-on-bg">
          {copy.groupLabel(copy.riskLabel[risk], count, euro(amount))}
        </span>
      </h2>
      {children}
    </section>
  );
}
