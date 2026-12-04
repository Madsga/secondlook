import type { Risk } from '../../data/types';
import styles from './ConfidenceTile.module.css';

export interface ConfidenceTileProps {
  value: number;
  risk: Risk;
}

export function ConfidenceTile({ value, risk }: ConfidenceTileProps) {
  return (
    <span className={`${styles.tile} ${styles[risk]}`}>
      <span className="visually-hidden">Confidence </span>
      {Math.round(value)}%
    </span>
  );
}
