import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { FilterChips } from './FilterChips';

const options = [
  { value: 'everyone', label: 'Everyone' },
  { value: 'people', label: 'People' },
  { value: 'agent', label: 'Agent' },
] as const;

function Harness() {
  const [v, setV] = useState<'everyone' | 'people' | 'agent'>('everyone');
  return <FilterChips options={options} value={v} onChange={setV} label="Show entries by" />;
}

it('is a single-select group', async () => {
  render(<Harness />);
  expect(screen.getByRole('group', { name: 'Show entries by' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Everyone' })).toHaveAttribute('aria-pressed', 'true');
  await userEvent.click(screen.getByRole('button', { name: 'Agent' }));
  expect(screen.getByRole('button', { name: 'Agent' })).toHaveAttribute('aria-pressed', 'true');
  expect(screen.getByRole('button', { name: 'Everyone' })).toHaveAttribute('aria-pressed', 'false');
});
