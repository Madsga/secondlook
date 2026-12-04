import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '../components/Button/Button';
import { EmptyState } from '../components/EmptyState/EmptyState';
import { ExceptionRow } from '../components/ExceptionRow/ExceptionRow';
import { Headline } from '../components/Headline/Headline';
import { PixelIcon } from '../components/PixelIcon/PixelIcon';
import { ReadyList } from '../components/ReadyList/ReadyList';
import { useToast } from '../components/Toast/Toast';
import { copy } from '../copy';
import { useActions, useAppState } from '../data/context';
import { bulkCandidates, totalsOf } from '../data/selectors';
import { euro } from '../lib/format';
import { LOW_RISK_RULE } from '../lib/rules';
import styles from './Pages.module.css';

export function BulkPage() {
  const state = useAppState();
  const actions = useActions();
  const toast = useToast();
  const navigate = useNavigate();
  // Switches default to off and reset whenever the page is opened again (local state).
  const [included, setIncluded] = useState<string[]>([]);
  const [expanded, setExpanded] = useState(false);

  const { ready, heldBack } = bulkCandidates(state);
  const total = ready.length + heldBack.length;
  const optedIn = heldBack.filter((d) => included.includes(d.id));
  const stillHeld = heldBack.filter((d) => !included.includes(d.id));
  const approving = totalsOf([...ready, ...optedIn]);
  const holding = totalsOf(stillHeld);
  const allIncluded = heldBack.length > 0 && stillHeld.length === 0;

  function toggle(id: string, on: boolean) {
    setIncluded((xs) => (on ? [...xs, id] : xs.filter((x) => x !== id)));
  }

  function approve() {
    const auditId = actions.bulkApprove(optedIn.map((d) => d.id));
    if (!auditId) return;
    navigate('/audit', { state: { highlight: auditId } });
    toast({
      message: copy.approvedToast(approving.count),
      action: { label: copy.undo, onAction: () => actions.undo(auditId) },
    });
  }

  const back = (
    <Link to="/" className={styles.back}>
      <PixelIcon name="arrow" flip />
      {copy.backToQueue}
    </Link>
  );

  if (total === 0) {
    return (
      <div className={`${styles.page} ${styles.bulk}`}>
        <div className={styles.heroMain}>
          {back}
          <Headline size="xl">{copy.bulkTitle}</Headline>
        </div>
        <EmptyState
          title={copy.bulkEmpty}
          body={copy.bulkEmptyBody}
          action={{ label: copy.goToQueue, to: '/' }}
        />
      </div>
    );
  }

  return (
    <div className={`${styles.page} ${styles.bulk}`}>
      <div className={styles.hero}>
        <div className={styles.heroMain}>
          {back}
          <Headline size="xl">{copy.bulkTitle}</Headline>
        </div>
        <p className={`${styles.heroNote} ${styles.heroNoteSmall}`} aria-live="polite">
          {allIncluded
            ? copy.bulkAllIncluded(total)
            : copy.bulkNote(total, heldBack.length, LOW_RISK_RULE)}
        </p>
      </div>

      <div className={styles.summary}>
        <div className={`${styles.summaryTile} ${styles.summaryMint}`}>
          <span className={styles.summaryCount}>{approving.count}</span>
          <div>
            <div className={styles.summaryLabel}>{copy.readyToApprove}</div>
            <div className={styles.summaryAmount}>{euro(approving.amount)}</div>
          </div>
        </div>
        <div className={`${styles.summaryTile} ${styles.summaryLime}`}>
          <span className={styles.summaryCount}>{holding.count}</span>
          <div>
            <div className={styles.summaryLabel}>{copy.heldBack}</div>
            <div className={styles.summaryAmount}>{euro(holding.amount)}</div>
          </div>
        </div>
      </div>

      {heldBack.length > 0 ? (
        <section className={styles.listSection} aria-labelledby="exceptions-label">
          <h2 id="exceptions-label" className="label label-on-bg">
            {copy.exceptionsLabel}
          </h2>
          <ul className={styles.list}>
            {heldBack.map((d) => (
              <ExceptionRow
                key={d.id}
                decision={d}
                included={included.includes(d.id)}
                onToggle={(on) => toggle(d.id, on)}
              />
            ))}
          </ul>
        </section>
      ) : null}

      <ReadyList
        items={[...ready, ...optedIn]}
        total={approving.count}
        expanded={expanded}
        onExpandedChange={setExpanded}
      />

      <div className={styles.footer}>
        <Button variant="secondary" to="/" className={styles.flex1}>
          {copy.cancel}
        </Button>
        <Button
          icon="arrow"
          onClick={approve}
          disabled={approving.count === 0}
          className={styles.flex2}
        >
          {copy.approveButton(approving.count, euro(approving.amount))}
        </Button>
      </div>
    </div>
  );
}
