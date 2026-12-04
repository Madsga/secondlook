import { useId } from 'react';
import { copy } from '../../copy';
import type { Decision } from '../../data/types';
import { euro } from '../../lib/format';
import { PixelIcon } from '../PixelIcon/PixelIcon';
import { Switch } from '../Switch/Switch';
import styles from './ExceptionRow.module.css';

export interface ExceptionRowProps {
  decision: Pick<Decision, 'id' | 'title' | 'amount' | 'exception' | 'reason'>;
  included: boolean;
  onToggle: (included: boolean) => void;
}

export function ExceptionRow({ decision, included, onToggle }: ExceptionRowProps) {
  const titleId = useId();
  const reasonId = useId();
  return (
    <li className={`${styles.row} ${included ? styles.included : ''}`}>
      <span className={styles.icon}>
        <PixelIcon name="bang" />
      </span>
      <span className={styles.text}>
        <span id={titleId} className={styles.title}>
          {decision.title}
        </span>
        <span id={reasonId} className={styles.reason}>
          {decision.exception?.text ?? decision.reason}
          {' · '}
          <span className={styles.state}>{included ? copy.exceptionOn : copy.exceptionOff}</span>
        </span>
      </span>
      <span className={styles.amount}>{euro(decision.amount)}</span>
      <Switch checked={included} onChange={onToggle} labelledBy={titleId} describedBy={reasonId} />
    </li>
  );
}
