import type { ActorType } from '../../data/types';
import styles from './Avatar.module.css';

export interface AvatarProps {
  type: ActorType;
  initials: string;
}

/** Decorative: the actor's name is always written next to it. */
export function Avatar({ type, initials }: AvatarProps) {
  return (
    <span
      className={`${styles.avatar} ${type === 'agent' ? styles.agent : styles.person}`}
      aria-hidden="true"
    >
      {initials}
    </span>
  );
}
