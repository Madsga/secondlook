import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { ReadyList } from './ReadyList';

const items = Array.from({ length: 35 }, (_, i) => ({
  id: `d-${i}`,
  title: `Return approved: Customer ${i}`,
  amount: 100,
}));

function Harness() {
  const [expanded, setExpanded] = useState(false);
  return <ReadyList items={items} total={35} expanded={expanded} onExpandedChange={setExpanded} />;
}

it('shows 4 of 35 honestly and expands to all', async () => {
  render(<Harness />);
  expect(
    screen.getByRole('heading', { name: 'In this approval · showing 4 of 35' }),
  ).toBeInTheDocument();
  expect(screen.getAllByRole('listitem')).toHaveLength(4);
  const more = screen.getByRole('button', { name: 'Show all 35' });
  expect(more).toHaveAttribute('aria-expanded', 'false');
  await userEvent.click(more);
  expect(screen.getAllByRole('listitem')).toHaveLength(35);
  expect(
    screen.getByRole('heading', { name: 'In this approval · showing 35 of 35' }),
  ).toBeInTheDocument();
});
