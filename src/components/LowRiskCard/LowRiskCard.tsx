import { useId } from 'react';
import { copy } from '../../copy';
import { euro } from '../../lib/format';
import { Button } from '../Button/Button';
import { PixelIcon } from '../PixelIcon/PixelIcon';
import { Tag } from '../Tag/Tag';
import styles from './LowRiskCard.module.css';

export interface LowRiskCardProps {
  count: number;
  amount: number;
  heldBack: number;
  ruleId: string;
  to: string;
}

export function LowRiskCard({ count, amount, heldBack, ruleId, to }: LowRiskCardProps) {
  const id = useId();
  return (
    <section className={styles.card} aria-labelledby={id}>
      <div className={styles.top}>
        <Tag>{copy.ruleTag(ruleId)}</Tag>
        <PixelIcon name="check" size={4} />
      </div>
      <h2 id={id} className={styles.heading}>
        <span className={styles.count}>{count}</span>
        <span className={styles.summary}>
          <span className="visually-hidden"> </span>
          {count === 1 ? copy.lowCardSummaryOne(euro(amount)) : copy.lowCardSummary(euro(amount))}
        </span>
      </h2>
      {count > 0 ? (
        <>
          <p className={styles.body}>{copy.lowCardBody(heldBack)}</p>
          <div className={styles.spacer} />
          <Button to={to} icon="arrow">
            {copy.reviewAsGroup}
          </Button>
        </>
      ) : (
        <p className={styles.body}>{copy.lowCardEmpty}</p>
      )}
    </section>
  );
}
