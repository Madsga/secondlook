import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { ChoiceGroup } from './ChoiceGroup';

const options = [
  { value: 'reject', label: 'Reject the return' },
  { value: 'partial_refund', label: 'Approve with a partial refund' },
  { value: 'request_photo', label: 'Ask the customer for a new photo' },
] as const;

function Harness() {
  const [v, setV] = useState<string | null>(null);
  return <ChoiceGroup options={options} value={v} onChange={setV} legend="New outcome" />;
}

it('is a radio group with nothing selected, operable by keyboard', async () => {
  render(<Harness />);
  expect(screen.getByRole('group', { name: 'New outcome' })).toBeInTheDocument();
  const radios = screen.getAllByRole('radio');
  expect(radios).toHaveLength(3);
  radios.forEach((r) => expect(r).not.toBeChecked());
  await userEvent.click(screen.getByLabelText('Approve with a partial refund'));
  expect(screen.getByRole('radio', { name: 'Approve with a partial refund' })).toBeChecked();
  await userEvent.keyboard('{ArrowDown}');
  expect(screen.getByRole('radio', { name: 'Ask the customer for a new photo' })).toBeChecked();
});
