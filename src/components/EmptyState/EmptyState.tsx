import { Link } from 'react-router-dom';
import { PixelIcon } from '../PixelIcon/PixelIcon';
import styles from './EmptyState.module.css';

export interface EmptyStateProps {
  title: string;
  body?: string;
  action?: { label: string; to: string };
  /** Heading level of the title, so the page outline stays in order */
  level?: 2 | 3;
}

export function EmptyState({ title, body, action, level = 2 }: EmptyStateProps) {
  const H = level === 2 ? 'h2' : 'h3';
  return (
    <div className={styles.empty}>
      <span className={styles.icon}>
        <PixelIcon name="check" size={4} />
      </span>
      <div className={styles.text}>
        <H className={styles.title}>{title}</H>
        {body ? <p className={styles.body}>{body}</p> : null}
        {action ? (
          <Link to={action.to} className={styles.action}>
            {action.label}
            <PixelIcon name="arrow" />
          </Link>
        ) : null}
      </div>
    </div>
  );
}
