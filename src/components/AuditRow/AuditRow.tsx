import { Link } from 'react-router-dom';
import { copy } from '../../copy';
import type { AuditEntry } from '../../data/types';
import { euro, time } from '../../lib/format';
import { Avatar } from '../Avatar/Avatar';
import styles from './AuditRow.module.css';

export interface AuditRowProps {
  entry: AuditEntry;
  initials: string;
  highlighted?: boolean;
  /** Decision rows link to the decision */
  to?: string;
  /** Router state passed with the link, e.g. where the reader came from */
  linkState?: unknown;
}

export function actionText(entry: AuditEntry): string {
  if (entry.action === 'bulk_approved') return copy.auditActions.bulk_approved(entry.count ?? 0);
  return copy.auditActions[entry.action];
}

export function AuditRow({ entry, initials, highlighted = false, to, linkState }: AuditRowProps) {
  const content = (
    <>
      <Avatar type={entry.actorType} initials={initials} />
      <span className={styles.text}>
        <span className={styles.line}>
          <span className={styles.actor}>{entry.actor}</span>{' '}
          <span className={styles.action}>{actionText(entry)}</span>{' '}
          <span className={styles.title}>{entry.decisionTitle}</span>
          {highlighted ? <span className={styles.newTag}>{copy.newTag}</span> : null}
        </span>
        {entry.reason ? <span className={styles.reason}>{entry.reason}</span> : null}
      </span>
      <span className={styles.meta}>
        <span className={styles.amount}>{euro(entry.amount)}</span>
        <span className={styles.time}>
          <time dateTime={entry.at}>{time(entry.at)}</time>
        </span>
      </span>
    </>
  );
  const cls = `${styles.row} ${highlighted ? styles.highlighted : ''}`;
  return (
    <li className={styles.item} data-entry-id={entry.id}>
      {to ? (
        <Link to={to} state={linkState} className={`${cls} ${styles.link}`}>
          {content}
        </Link>
      ) : (
        <div className={cls}>{content}</div>
      )}
    </li>
  );
}
