import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { Modal } from './Modal';

function Harness() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button onClick={() => setOpen(true)}>Override decision</button>
      {open ? (
        <Modal labelledBy="t" onClose={() => setOpen(false)}>
          <h2 id="t">Override this decision</h2>
          <button>First</button>
          <button onClick={() => setOpen(false)}>Cancel</button>
        </Modal>
      ) : null}
    </>
  );
}

describe('Modal', () => {
  it('is a labelled dialog that traps focus and closes on Esc', async () => {
    render(<Harness />);
    const trigger = screen.getByRole('button', { name: 'Override decision' });
    await userEvent.click(trigger);
    const dialog = screen.getByRole('dialog', { name: 'Override this decision' });
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(screen.getByRole('button', { name: 'First' })).toHaveFocus();
    await userEvent.tab();
    expect(screen.getByRole('button', { name: 'Cancel' })).toHaveFocus();
    await userEvent.tab();
    expect(screen.getByRole('button', { name: 'First' })).toHaveFocus();
    await userEvent.tab({ shift: true });
    expect(screen.getByRole('button', { name: 'Cancel' })).toHaveFocus();
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    await new Promise((r) => requestAnimationFrame(() => r(null)));
    expect(trigger).toHaveFocus();
  });
});
