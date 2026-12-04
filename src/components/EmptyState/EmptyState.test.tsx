import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { EmptyState } from './EmptyState';

it('shows a title, body and a recovery link', () => {
  render(
    <MemoryRouter>
      <EmptyState
        title="No low-risk decisions waiting."
        body="All done."
        action={{ label: 'Go to the review queue', to: '/' }}
      />
    </MemoryRouter>,
  );
  expect(
    screen.getByRole('heading', { name: 'No low-risk decisions waiting.' }),
  ).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Go to the review queue' })).toHaveAttribute('href', '/');
});
