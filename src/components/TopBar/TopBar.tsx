import { Link, useLocation } from 'react-router-dom';
import { copy } from '../../copy';
import type { User } from '../../data/types';
import { PixelIcon } from '../PixelIcon/PixelIcon';
import { Wordmark } from '../Wordmark/Wordmark';
import styles from './TopBar.module.css';

export interface TopBarProps {
  unreviewedCount: number;
  user: User;
}

export function TopBar({ unreviewedCount, user }: TopBarProps) {
  const { pathname } = useLocation();
  // Detail, override and bulk pages belong to the review queue section.
  const auditActive = pathname.startsWith('/audit');
  const queueActive = !auditActive && pathname !== '/404';
  const navClass = (active: boolean) => `${styles.navLink} ${active ? styles.active : ''}`;
  return (
    <header className={styles.bar}>
      <Link to="/" className={styles.home} aria-label={`${copy.appName}, ${copy.navQueue}`}>
        <Wordmark />
      </Link>
      <nav aria-label={copy.primaryNav} className={styles.nav}>
        <Link
          to="/"
          className={navClass(queueActive)}
          aria-current={queueActive ? (pathname === '/' ? 'page' : 'true') : undefined}
        >
          <span className={styles.navIcon} aria-hidden="true">
            <PixelIcon name="eye" size={3} />
          </span>
          <span className={styles.navText}>{copy.navQueue}</span>
        </Link>
        <Link
          to="/audit"
          className={navClass(auditActive)}
          aria-current={auditActive ? 'page' : undefined}
        >
          <span className={styles.navIcon} aria-hidden="true">
            <PixelIcon name="check" size={3} />
          </span>
          <span className={styles.navText}>{copy.navAudit}</span>
        </Link>
      </nav>
      <span className={styles.user}>
        {user.name} · {user.team}
      </span>
      <Link to="/" className={`${styles.queue} on-dark`}>
        <span>{copy.queueButton}</span> <span className={styles.badge}>{unreviewedCount}</span>
        <span className="visually-hidden"> {copy.queueBadgeSuffix(unreviewedCount)}</span>
      </Link>
    </header>
  );
}
