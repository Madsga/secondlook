import { Link, Outlet, useLocation, useNavigate, useParams } from 'react-router-dom';
import { Button } from '../components/Button/Button';
import { CheckRow } from '../components/CheckRow/CheckRow';
import { Headline } from '../components/Headline/Headline';
import { PhotoPlaceholder } from '../components/PhotoPlaceholder/PhotoPlaceholder';
import { PixelIcon } from '../components/PixelIcon/PixelIcon';
import { StatTile, type Tone } from '../components/StatTile/StatTile';
import { Tag } from '../components/Tag/Tag';
import { useToast } from '../components/Toast/Toast';
import { copy } from '../copy';
import { useActions, useAppState } from '../data/context';
import { decisionById, reviewOf } from '../data/selectors';
import type { Decision, Risk } from '../data/types';
import { dateLabel, euro, time } from '../lib/format';
import { confidenceBand, TODAY } from '../lib/rules';
import { NotFound } from './NotFound';
import styles from './Pages.module.css';

const RISK_TONE: Record<Risk, Tone> = { high: 'orange', medium: 'lime', low: 'mint' };

export interface DetailOutletContext {
  decision: Decision;
}

export interface FromState {
  from?: 'audit';
  /** Set when the override sheet was opened from this page, so Cancel can go back */
  fromDetail?: boolean;
}

export function DetailPage() {
  const { id = '' } = useParams();
  const state = useAppState();
  const actions = useActions();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const fromAudit = (location.state as FromState | null)?.from === 'audit';

  const decision = decisionById(state, id);
  if (!decision) return <NotFound title={copy.notFoundTitle} />;

  const reviewed = decision.state !== 'pending';
  const review = reviewed ? reviewOf(state, decision.id) : undefined;
  const decidedDay = decision.decidedAt.slice(0, 10);

  function keep() {
    const auditId = actions.keepDecision(decision!.id);
    if (!auditId) return;
    navigate('/');
    toast({
      message: copy.keptToast,
      action: { label: copy.undo, onAction: () => actions.undo(auditId) },
    });
  }

  return (
    <div className={`${styles.page} ${styles.detail}`}>
      <div className={styles.detailHeader}>
        <Link to={fromAudit ? '/audit' : '/'} className={styles.back}>
          <PixelIcon name="arrow" flip />
          {fromAudit ? copy.backToAudit : copy.backToQueue}
        </Link>
        <Headline size="lg">{decision.title}</Headline>
        <div className={styles.tags}>
          <Tag>{copy.orderTag(decision.orderNo)}</Tag>
          <Tag>{decision.agent}</Tag>
          <Tag>
            {decidedDay === TODAY ? '' : `${dateLabel(decision.decidedAt, TODAY)}, `}
            {time(decision.decidedAt)}
          </Tag>
          <Tag>{copy.ruleTag(decision.ruleId)}</Tag>
        </div>
      </div>

      <div className={styles.statRow}>
        <StatTile tone="sky" label={copy.amount} value={euro(decision.amount)} />
        <StatTile
          tone={RISK_TONE[decision.risk]}
          label={copy.confidence}
          value={`${decision.confidence}%`}
          sub={confidenceBand(decision.confidence)}
        />
        <StatTile
          tone="pink"
          label={copy.risk}
          value={copy.riskValue[decision.risk]}
          sub={
            reviewed
              ? copy.reviewedVerb[decision.state].replace(/^./, (c) => c.toUpperCase())
              : copy.riskSub[decision.risk]
          }
        />
      </div>

      <div className={styles.detailColumns}>
        <div className={styles.col}>
          <section className={styles.card} aria-labelledby="why-label">
            <h2 id="why-label" className={`label ${styles.cardLabel}`}>
              {copy.whyLook}
            </h2>
            <p className={styles.reasonText}>{decision.agentAction}</p>
          </section>
          <section className={styles.checks} aria-labelledby="checks-label">
            <h2 id="checks-label" className={`label ${styles.checksLabel}`}>
              {copy.whatChecked}
            </h2>
            <ul>
              {decision.checks.map((c) => (
                <CheckRow key={c.name} check={c} />
              ))}
            </ul>
          </section>
        </div>

        <div className={styles.col}>
          <section className={styles.photoCard} aria-labelledby="photo-label">
            <div className={styles.photoHead}>
              <h2 id="photo-label" className="label">
                {copy.customerPhoto}
              </h2>
              <Tag>{copy.checkStatus[decision.photoStatus]}</Tag>
            </div>
            <PhotoPlaceholder
              src={decision.photoUrl}
              status={decision.photoStatus}
              alt={copy.photoAlt(decision.customer)}
            />
          </section>
          <div className={styles.grow} />
          {reviewed ? (
            <ReviewedLine decision={decision} review={review} />
          ) : (
            <div className={styles.actions}>
              <Button
                to="override"
                icon="arrow"
                state={{ ...(location.state as object | null), fromDetail: true }}
              >
                {copy.overrideDecision}
              </Button>
              <Button variant="secondary" onClick={keep}>
                {copy.keepDecision}
              </Button>
            </div>
          )}
        </div>
      </div>
      {!reviewed ? <Outlet context={{ decision } satisfies DetailOutletContext} /> : null}
    </div>
  );
}

function ReviewedLine({
  decision,
  review,
}: {
  decision: Decision;
  review: ReturnType<typeof reviewOf>;
}) {
  const verb = copy.reviewedVerb[decision.state];
  return (
    <div className={styles.reviewed} role="note">
      <span
        className={`${styles.reviewedMark} ${decision.state === 'overridden' ? styles.overridden : ''}`}
        aria-hidden="true"
      >
        <PixelIcon name={decision.state === 'overridden' ? 'bang' : 'check'} />
      </span>
      <span className={styles.reviewedText}>
        <span className={styles.reviewedStrong}>
          {review
            ? copy.reviewedLine(
                review.actor,
                verb,
                `${time(review.at)}${review.at.startsWith(TODAY) ? ' today' : ''}`,
              )
            : copy.reviewedLine('Someone', verb, 'an earlier time')}
        </span>
        {review?.outcome ? (
          <span>{copy.reviewedOutcome(copy.outcomes[review.outcome])}</span>
        ) : null}
        {review?.reason ? (
          <span className={styles.muted}>{copy.reviewedReason(review.reason)}</span>
        ) : null}
      </span>
    </div>
  );
}
