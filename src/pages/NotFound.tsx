import { EmptyState } from '../components/EmptyState/EmptyState';
import { Headline } from '../components/Headline/Headline';
import { copy } from '../copy';
import styles from './Pages.module.css';

export function NotFound({ title = 'We can’t find that page.' }: { title?: string }) {
  return (
    <div className={styles.stack}>
      <Headline size="lg">{title}</Headline>
      <EmptyState title={copy.notFoundBody} action={{ label: copy.goToQueue, to: '/' }} />
    </div>
  );
}
