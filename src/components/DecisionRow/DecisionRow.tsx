import { Link } from 'react-router-dom';
import type { Decision } from '../../data/types';
import { euro } from '../../lib/format';
import { ConfidenceTile } from '../ConfidenceTile/ConfidenceTile';
import { PixelIcon } from '../PixelIcon/PixelIcon';
import styles from './DecisionRow.module.css';

export interface DecisionRowProps {
  decision: Pick<Decision, 'id' | 'title' | 'reason' | 'amount' | 'confidence' | 'risk'>;
  to: string;
}

/** One link per row, so Tab stops once. */
export function DecisionRow({ decision, to }: DecisionRowProps) {
  return (
    <li className={styles.item}>
      <Link to={to} className={styles.row}>
        <ConfidenceTile value={decision.confidence} risk={decision.risk} />
        <span className={styles.text}>
          <span className={styles.title}>{decision.title}</span>
          <span className={styles.reason}>{decision.reason}</span>
        </span>
        <span className={styles.amount}>{euro(decision.amount)}</span>
        <PixelIcon name="arrow" className={styles.arrow} />
      </Link>
    </li>
  );
}
