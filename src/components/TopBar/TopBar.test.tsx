import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { TopBar } from './TopBar';

const user = { name: 'Sara Lund', team: 'Returns, Nordic Aftersales', initials: 'SL' };

describe('TopBar', () => {
  it('marks the active link and shows the unreviewed count', () => {
    render(
      <MemoryRouter initialEntries={['/audit']}>
        <TopBar unreviewedCount={48} user={user} />
      </MemoryRouter>,
    );
    expect(screen.getByRole('link', { name: 'Audit trail' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(screen.getByRole('link', { name: 'Review queue' })).not.toHaveAttribute('aria-current');
    expect(
      screen.getByRole('link', { name: /^Queue\s+48\s*unreviewed decisions$/ }),
    ).toBeInTheDocument();
    expect(screen.getByText('Sara Lund · Returns, Nordic Aftersales')).toBeInTheDocument();
  });
});
