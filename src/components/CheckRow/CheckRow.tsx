import { copy } from '../../copy';
import type { Check } from '../../data/types';
import { PixelIcon } from '../PixelIcon/PixelIcon';
import styles from './CheckRow.module.css';

export interface CheckRowProps {
  check: Check;
}

export function CheckRow({ check }: CheckRowProps) {
  const statusWord = copy.checkStatus[check.status];
  return (
    <li className={`${styles.row} ${styles[check.status]}`}>
      <span className={styles.icon}>
        {check.status === 'passed' ? (
          <PixelIcon name="check" size={3} />
        ) : (
          <PixelIcon name="bang" size={3} />
        )}
      </span>
      <span className={styles.name}>{check.name}</span>
      <span className={styles.pill}>
        {check.label !== statusWord ? (
          <span className="visually-hidden">{statusWord}: </span>
        ) : null}
        {check.label}
      </span>
    </li>
  );
}
