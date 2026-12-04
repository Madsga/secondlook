import { copy } from '../../copy';
import type { CheckStatus } from '../../data/types';
import styles from './PhotoPlaceholder.module.css';

export interface PhotoPlaceholderProps {
  src?: string;
  status: CheckStatus;
  alt: string;
}

const STATUS_NOTE: Record<CheckStatus, string> = {
  unclear: 'damage not visible',
  warning: 'dark photo',
  passed: 'matches the claim',
};

/** Shows a real image when given one; otherwise a coloured placeholder from the boards. */
export function PhotoPlaceholder({ src, status, alt }: PhotoPlaceholderProps) {
  if (src) {
    return <img src={src} alt={alt} className={styles.photo} />;
  }
  return (
    <div
      className={styles.photo}
      role="img"
      aria-label={`${alt}. ${copy.photoPlaceholder(STATUS_NOTE[status])}`}
    >
      <span className={styles.shapeA} />
      <span className={styles.shapeB} />
      <span className={styles.caption} aria-hidden="true">
        {copy.photoPlaceholder(STATUS_NOTE[status])}
      </span>
    </div>
  );
}
