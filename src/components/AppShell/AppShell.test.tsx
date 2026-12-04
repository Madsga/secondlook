import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { AppShell } from './AppShell';

it('has a skip link first, one header, one main and a reset action', async () => {
  const onReset = vi.fn();
  render(
    <MemoryRouter>
      <AppShell
        unreviewedCount={4}
        user={{ name: 'Sara Lund', team: 'Returns', initials: 'SL' }}
        onResetDemo={onReset}
      >
        <p>content</p>
      </AppShell>
    </MemoryRouter>,
  );
  await userEvent.tab();
  expect(screen.getByRole('link', { name: 'Skip to content' })).toHaveFocus();
  expect(screen.getAllByRole('banner')).toHaveLength(1);
  expect(screen.getAllByRole('main')).toHaveLength(1);
  await userEvent.click(screen.getByRole('button', { name: 'Reset demo data' }));
  expect(onReset).toHaveBeenCalledOnce();
});
