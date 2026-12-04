import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { Switch } from './Switch';

function Harness() {
  const [on, setOn] = useState(false);
  return <Switch checked={on} onChange={setOn} label="Return approved: Vik Sport" />;
}

describe('Switch', () => {
  it('starts off and toggles with Space', async () => {
    render(<Harness />);
    const sw = screen.getByRole('switch', { name: 'Return approved: Vik Sport' });
    expect(sw).toHaveAttribute('aria-checked', 'false');
    sw.focus();
    await userEvent.keyboard(' ');
    expect(sw).toHaveAttribute('aria-checked', 'true');
    await userEvent.click(sw);
    expect(sw).toHaveAttribute('aria-checked', 'false');
  });

  it('can be disabled', () => {
    render(<Switch checked={false} onChange={() => {}} label="x" disabled />);
    expect(screen.getByRole('switch')).toBeDisabled();
  });
});
