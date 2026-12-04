import { useId } from 'react';
import { copy } from '../../copy';
import type { Decision } from '../../data/types';
import { euro } from '../../lib/format';
import { PixelIcon } from '../PixelIcon/PixelIcon';
import styles from './ReadyList.module.css';

export const READY_PREVIEW = 4;

export interface ReadyListProps {
  items: Array<Pick<Decision, 'id' | 'title' | 'amount'>>;
  total: number;
  expanded: boolean;
  onExpandedChange: (expanded: boolean) => void;
}

export function ReadyList({ items, total, expanded, onExpandedChange }: ReadyListProps) {
  const labelId = useId();
  const listId = useId();
  const shown = expanded ? items : items.slice(0, READY_PREVIEW);
  return (
    <section className={styles.section} aria-labelledby={labelId}>
      <h2 id={labelId} className="label label-on-bg">
        {copy.includedLabel(shown.length, total)}
      </h2>
      <div className={styles.box}>
        <ul id={listId}>
          {shown.map((d) => (
            <li key={d.id} className={styles.row}>
              <span className={styles.check}>
                <PixelIcon name="check" size={3} />
              </span>
              <span className={styles.title}>{d.title}</span>
              <span className={styles.amount}>{euro(d.amount)}</span>
            </li>
          ))}
        </ul>
        {items.length > READY_PREVIEW ? (
          <button
            type="button"
            className={styles.more}
            aria-expanded={expanded}
            aria-controls={listId}
            onClick={() => onExpandedChange(!expanded)}
          >
            {expanded ? copy.showFewer : copy.showAll(total)}
          </button>
        ) : null}
      </div>
    </section>
  );
}
