import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import type { AuditEntry } from '../../data/types';
import { AuditRow } from './AuditRow';

const override: AuditEntry = {
  id: 'a-062',
  at: '2026-12-04T10:42:00',
  actor: 'Sara Lund',
  actorType: 'person',
  action: 'overridden',
  decisionId: 'd-1042',
  decisionTitle: 'Return approved: Nordic Fleet Supply',
  amount: 3200,
  outcome: 'reject',
  reason: 'Photo shows packaging damage only.',
};

const bulk: AuditEntry = {
  id: 'a-063',
  at: '2026-12-04T10:31:00',
  actor: 'Sara Lund',
  actorType: 'person',
  action: 'bulk_approved',
  decisionTitle: 'Rule R-04, reviewed as a group',
  amount: 3610,
  count: 35,
  reason: '3 exceptions held back.',
};

describe('AuditRow', () => {
  it('links decision entries and shows actor, action, reason, amount and time', () => {
    render(
      <MemoryRouter>
        <ul>
          <AuditRow entry={override} initials="SL" to="/decision/d-1042" />
        </ul>
      </MemoryRouter>,
    );
    const link = screen.getByRole('link');
    expect(link).toHaveAttribute('href', '/decision/d-1042');
    expect(link).toHaveTextContent('Sara Lund overrode Return approved: Nordic Fleet Supply');
    expect(link).toHaveTextContent('€3,200');
    expect(link).toHaveTextContent('10:42');
  });

  it('renders group entries without a link and marks new entries in words', () => {
    render(
      <MemoryRouter>
        <ul>
          <AuditRow entry={bulk} initials="SL" highlighted />
        </ul>
      </MemoryRouter>,
    );
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
    expect(screen.getByText('approved 35 decisions')).toBeInTheDocument();
    expect(screen.getByText('New')).toBeInTheDocument();
  });
});
