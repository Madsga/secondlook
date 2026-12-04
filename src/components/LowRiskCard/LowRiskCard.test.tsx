import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { LowRiskCard } from './LowRiskCard';

describe('LowRiskCard', () => {
  it('shows the group and links to bulk approval', () => {
    render(
      <MemoryRouter>
        <LowRiskCard count={38} amount={3940} heldBack={3} ruleId="R-04" to="/bulk" />
      </MemoryRouter>,
    );
    expect(
      screen.getByRole('heading', { name: /38\s*standard returns, low risk, €3,940/ }),
    ).toBeInTheDocument();
    expect(screen.getByText(/3 of them look different and are held back/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Review as a group' })).toHaveAttribute(
      'href',
      '/bulk',
    );
  });

  it('has an empty state with no action', () => {
    render(
      <MemoryRouter>
        <LowRiskCard count={0} amount={0} heldBack={0} ruleId="R-04" to="/bulk" />
      </MemoryRouter>,
    );
    expect(screen.getByText('No low-risk decisions waiting.')).toBeInTheDocument();
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });
});
