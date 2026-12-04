import { useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { AuditRow } from '../components/AuditRow/AuditRow';
import { EmptyState } from '../components/EmptyState/EmptyState';
import { FilterChips } from '../components/FilterChips/FilterChips';
import { Headline } from '../components/Headline/Headline';
import { copy } from '../copy';
import { useAppState, useFreshEntries } from '../data/context';
import { filteredAudit, type AuditFilter } from '../data/selectors';
import type { AuditEntry } from '../data/types';
import { auditToCsv, downloadCsv } from '../lib/csv';
import { TODAY } from '../lib/rules';
import styles from './Pages.module.css';

export const AUDIT_PAGE_SIZE = 7;
export const HIGHLIGHT_MS = 2000;

const FILTERS = [
  { value: 'everyone', label: copy.filters.everyone },
  { value: 'people', label: copy.filters.people },
  { value: 'agent', label: copy.filters.agent },
] as const;

export function AuditPage() {
  const state = useAppState();
  const location = useLocation();
  const fresh = useFreshEntries();
  const [filter, setFilter] = useState<AuditFilter>('everyone');
  const [pages, setPages] = useState(1);

  // Entries written since the audit page was last shown, plus one passed by navigation (bulk approve).
  const navHighlight = (location.state as { highlight?: string } | null)?.highlight;
  const [highlighted] = useState<string[]>(() =>
    [...new Set([...(navHighlight ? [navHighlight] : []), ...fresh.ids])].filter((id) =>
      state.audit.some((e) => e.id === id),
    ),
  );
  const [highlightOn, setHighlightOn] = useState(highlighted.length > 0);
  const { markSeen } = fresh;

  useEffect(() => {
    if (highlighted.length === 0) return;
    markSeen(highlighted);
    const t = setTimeout(() => setHighlightOn(false), HIGHLIGHT_MS);
    return () => clearTimeout(t);
  }, [highlighted, markSeen]);

  const entries = filteredAudit(state, filter);
  const visible = entries.slice(0, pages * AUDIT_PAGE_SIZE);
  const initialsFor = useMemo(
    () => (e: AuditEntry) =>
      e.actorType === 'agent'
        ? copy.agentInitials
        : e.actor === state.user.name
          ? state.user.initials
          : e.actor
              .split(' ')
              .map((p) => p[0])
              .join('')
              .slice(0, 2),
    [state.user],
  );

  function changeFilter(f: AuditFilter) {
    setFilter(f);
    setPages(1);
  }

  return (
    <div className={`${styles.page} ${styles.audit}`}>
      <div className={styles.hero}>
        <div className={styles.heroMain}>
          <Headline size="display">{copy.auditTitle}</Headline>
        </div>
        <p className={styles.heroNote}>{copy.auditNote}</p>
      </div>

      <div className={styles.filterRow}>
        <FilterChips
          options={FILTERS}
          value={filter}
          onChange={changeFilter}
          label={copy.filterLabel}
        />
        <button
          type="button"
          className={styles.export}
          disabled={entries.length === 0}
          onClick={() =>
            downloadCsv(`second-look-audit-${TODAY}-${filter}.csv`, auditToCsv(entries))
          }
        >
          {copy.exportCsv}
        </button>
      </div>

      <div className="visually-hidden" aria-live="polite">
        {highlightOn ? copy.newEntries(highlighted.length) : ''}
      </div>

      <section aria-labelledby="audit-list-label" className={styles.listSection}>
        <h2
          id="audit-list-label"
          className={`label label-on-bg ${styles.auditLabel}`}
          aria-live="polite"
        >
          {copy.auditListLabel(visible.length, entries.length)}
        </h2>
        {entries.length === 0 ? (
          <EmptyState title={copy.auditEmpty} body={copy.auditEmptyBody} level={3} />
        ) : (
          <div className={styles.list}>
            <ul>
              {visible.map((e) => (
                <AuditRow
                  key={e.id}
                  entry={e}
                  initials={initialsFor(e)}
                  highlighted={highlightOn && highlighted.includes(e.id)}
                  to={e.decisionId ? `/decision/${e.decisionId}` : undefined}
                  linkState={{ from: 'audit' }}
                />
              ))}
            </ul>
            {visible.length < entries.length ? (
              <button
                type="button"
                className={styles.loadMore}
                onClick={() => setPages((p) => p + 1)}
              >
                {copy.loadMore}
              </button>
            ) : null}
          </div>
        )}
      </section>
    </div>
  );
}
