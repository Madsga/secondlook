import { copy } from '../../copy';
import { PixelIcon } from '../PixelIcon/PixelIcon';
import styles from './Wordmark.module.css';

export function Wordmark() {
  return (
    <span className={styles.wordmark}>
      <PixelIcon name="eye" size={4} />
      <span className={styles.text}>{copy.appName}</span>
    </span>
  );
}
