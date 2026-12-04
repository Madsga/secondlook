import { useId, useState } from 'react';
import { DecisionRow } from '../components/DecisionRow/DecisionRow';
import { EmptyState } from '../components/EmptyState/EmptyState';
import { Headline } from '../components/Headline/Headline';
import { LowRiskCard } from '../components/LowRiskCard/LowRiskCard';
import { RiskGroup } from '../components/RiskGroup/RiskGroup';
import { StatTile } from '../components/StatTile/StatTile';
import { copy } from '../copy';
import { useAppState } from '../data/context';
import {
  agentDecisionsToday,
  agreement,
  bulkCandidates,
  groupTotals,
  overridesToday,
  unreviewed,
} from '../data/selectors';
import { LOW_RISK_RULE } from '../lib/rules';
import styles from './Pages.module.css';

const MEDIUM_PREVIEW = 2;

export function QueuePage() {
  const state = useAppState();
  const [mediumExpanded, setMediumExpanded] = useState(false);
  const mediumListId = useId();

  const high = unreviewed(state, 'high');
  const medium = unreviewed(state, 'medium');
  const highTotals = groupTotals(state, 'high');
  const mediumTotals = groupTotals(state, 'medium');
  const lowTotals = groupTotals(state, 'low');
  const { heldBack } = bulkCandidates(state);
  const n = high.length;
  const agreed = agreement(state);
  const shownMedium = mediumExpanded ? medium : medium.slice(0, MEDIUM_PREVIEW);
  const hiddenMedium = medium.length - MEDIUM_PREVIEW;

  return (
    <div className={`${styles.page} ${styles.queue}`}>
      <div className={styles.hero}>
        <div className={styles.heroMain}>
          <Headline size="display">
            {n === 0 ? (
              copy.queueHeadline(0)
            ) : (
              <>
                {copy.queueHeadlineLine1(n)}
                <br />
                {copy.queueHeadlineLine2}
              </>
            )}
          </Headline>
          <p className={`${styles.heroNote} ${styles.heroNoteBelow}`}>
            {copy.queueIntro(agentDecisionsToday(state), n)}
          </p>
        </div>
      </div>

      <div className={styles.queueColumns}>
        <div className={styles.groups}>
          {n === 0 ? (
            <EmptyState title={copy.highEmpty} action={{ label: copy.seeAudit, to: '/audit' }} />
          ) : (
            <RiskGroup risk="high" count={highTotals.count} amount={highTotals.amount}>
              <ul className={styles.list}>
                {high.map((d) => (
                  <DecisionRow key={d.id} decision={d} to={`/decision/${d.id}`} />
                ))}
              </ul>
            </RiskGroup>
          )}

          {medium.length > 0 ? (
            <RiskGroup risk="medium" count={mediumTotals.count} amount={mediumTotals.amount}>
              <div className={styles.list}>
                <ul id={mediumListId}>
                  {shownMedium.map((d) => (
                    <DecisionRow key={d.id} decision={d} to={`/decision/${d.id}`} />
                  ))}
                </ul>
                {hiddenMedium > 0 ? (
                  <button
                    type="button"
                    className={styles.moreButton}
                    aria-expanded={mediumExpanded}
                    aria-controls={mediumListId}
                    onClick={() => setMediumExpanded((v) => !v)}
                  >
                    {mediumExpanded ? copy.showFewer : copy.showMore(hiddenMedium)}
                  </button>
                ) : null}
              </div>
            </RiskGroup>
          ) : null}
        </div>

        <aside
          className={n > 0 ? `${styles.side} ${styles.sideAligned}` : styles.side}
          aria-label="Low risk and today’s stats"
        >
          <LowRiskCard
            count={lowTotals.count}
            amount={lowTotals.amount}
            heldBack={heldBack.length}
            ruleId={LOW_RISK_RULE}
            to="/bulk"
          />
          <div className={styles.tiles}>
            <StatTile
              size="md"
              tone="periwinkle"
              label={copy.agreedWithAgent}
              value={agreed === null ? copy.noReviewsYet : `${agreed}%`}
            />
            <StatTile
              size="md"
              tone="pink"
              label={copy.overridesToday}
              value={overridesToday(state)}
            />
          </div>
        </aside>
      </div>
    </div>
  );
}
