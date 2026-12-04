import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { ReasonField } from './ReasonField';

function Harness() {
  const [v, setV] = useState('');
  return (
    <>
      <ReasonField value={v} onChange={setV} min={10} max={140} />
      <button>next</button>
    </>
  );
}

describe('ReasonField', () => {
  it('counts live, validates on blur and clears the error once valid', async () => {
    render(<Harness />);
    const field = screen.getByLabelText('Reason · required');
    expect(screen.getByText('0 of 140')).toBeInTheDocument();
    await userEvent.type(field, 'Too short');
    expect(screen.getByText('9 of 140')).toBeInTheDocument();
    expect(field).not.toHaveAttribute('aria-invalid');
    await userEvent.click(screen.getByText('next'));
    expect(field).toHaveAttribute('aria-invalid', 'true');
    expect(field).toHaveAccessibleDescription(/Add a reason of at least 10 characters\./);
    await userEvent.type(field, '!');
    expect(field).not.toHaveAttribute('aria-invalid');
    expect(screen.queryByText(/at least 10/)).not.toBeInTheDocument();
  });

  it('explains when the reason is too long', async () => {
    render(
      <ReasonField value={'x'.repeat(141)} onChange={() => {}} min={10} max={140} showErrors />,
    );
    expect(screen.getByText('Keep it under 140 characters.')).toBeInTheDocument();
  });
});
