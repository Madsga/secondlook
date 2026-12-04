import { useState } from 'react';
import { useLocation, useNavigate, useOutletContext } from 'react-router-dom';
import { Button } from '../components/Button/Button';
import { ChoiceGroup } from '../components/ChoiceGroup/ChoiceGroup';
import { Modal } from '../components/Modal/Modal';
import { ReasonField, reasonError } from '../components/ReasonField/ReasonField';
import { Tag } from '../components/Tag/Tag';
import { useToast } from '../components/Toast/Toast';
import { copy } from '../copy';
import { useActions } from '../data/context';
import type { OverrideOutcome } from '../data/types';
import { REASON_MAX, REASON_MIN } from '../lib/rules';
import type { DetailOutletContext, FromState } from './DetailPage';
import styles from './Pages.module.css';

const OPTIONS: ReadonlyArray<{ value: OverrideOutcome; label: string }> = [
  { value: 'reject', label: copy.outcomes.reject },
  { value: 'partial_refund', label: copy.outcomes.partial_refund },
  { value: 'request_photo', label: copy.outcomes.request_photo },
];

/** Rendered over the detail page through its <Outlet />, so the browser back button closes it. */
export function OverrideSheet() {
  const { decision } = useOutletContext<DetailOutletContext>();
  const actions = useActions();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [outcome, setOutcome] = useState<OverrideOutcome | null>(null);
  const [reason, setReason] = useState('');

  const valid = outcome !== null && reasonError(reason, REASON_MIN, REASON_MAX) === null;

  function close() {
    const st = location.state as FromState | null;
    if (st?.fromDetail) navigate(-1);
    else
      navigate(`/decision/${decision.id}`, {
        replace: true,
        state: st?.from ? { from: st.from } : null,
      });
  }

  function confirm(e: React.FormEvent) {
    e.preventDefault();
    if (!valid || outcome === null) return;
    const auditId = actions.overrideDecision(decision.id, outcome, reason);
    if (!auditId) return;
    navigate('/');
    toast({
      message: copy.overriddenToast,
      action: { label: copy.undo, onAction: () => actions.undo(auditId) },
    });
  }

  return (
    <Modal labelledBy="override-title" onClose={close}>
      <form onSubmit={confirm} noValidate>
        <div className={styles.sheetHead}>
          <h2 id="override-title" className={styles.sheetTitle}>
            {copy.overrideTitle}
          </h2>
          <Tag>{copy.savedToAudit}</Tag>
        </div>
        <div className={styles.sheetBody}>
          <p className={styles.sheetSub}>{decision.title}</p>
          <ChoiceGroup
            options={OPTIONS}
            value={outcome}
            onChange={setOutcome}
            legend={copy.newOutcome}
          />
          <ReasonField value={reason} onChange={setReason} min={REASON_MIN} max={REASON_MAX} />
          <div className={`${styles.footer} ${styles.footerSheet}`}>
            <Button variant="secondary" onClick={close} className={styles.flex1}>
              {copy.cancel}
            </Button>
            <Button
              variant="danger"
              type="submit"
              disabled={!valid}
              className={styles.flex14}
              aria-describedby={valid ? undefined : 'override-hint'}
            >
              {copy.overrideDecision}
            </Button>
          </div>
          {!valid ? (
            <p id="override-hint" className="visually-hidden">
              {copy.overrideDisabledHint}
            </p>
          ) : null}
        </div>
      </form>
    </Modal>
  );
}
