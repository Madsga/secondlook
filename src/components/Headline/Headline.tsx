import type { ReactNode } from 'react';
import styles from './Headline.module.css';

export interface HeadlineProps {
  level?: 1 | 2;
  /** display 56/60 (queue, audit), xl 48/52 (bulk), lg 44/48 (detail) */
  size: 'display' | 'xl' | 'lg';
  id?: string;
  children: ReactNode;
}

export function Headline({ level = 1, size, id, children }: HeadlineProps) {
  const Tag = level === 1 ? 'h1' : 'h2';
  return (
    <Tag id={id} className={`${styles.headline} ${styles[size]}`} tabIndex={-1}>
      {children}
    </Tag>
  );
}
