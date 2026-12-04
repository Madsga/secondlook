import type { ReactNode } from 'react';
import styles from './Tag.module.css';

export interface TagProps {
  children: ReactNode;
  outlined?: boolean;
}

export function Tag({ children, outlined = true }: TagProps) {
  return <span className={`${styles.tag} ${outlined ? styles.outlined : ''}`}>{children}</span>;
}
