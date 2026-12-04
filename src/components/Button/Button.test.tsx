import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { Button } from './Button';

describe('Button', () => {
  it('fires onClick from the keyboard', async () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Override decision</Button>);
    const btn = screen.getByRole('button', { name: 'Override decision' });
    btn.focus();
    await userEvent.keyboard('{Enter}');
    expect(onClick).toHaveBeenCalledOnce();
  });

  it('is a link when given a destination', () => {
    render(
      <MemoryRouter>
        <Button to="/bulk" icon="arrow">
          Review as a group
        </Button>
      </MemoryRouter>,
    );
    expect(screen.getByRole('link', { name: 'Review as a group' })).toHaveAttribute(
      'href',
      '/bulk',
    );
  });

  it('can be disabled', () => {
    render(
      <Button variant="danger" disabled>
        Override decision
      </Button>,
    );
    expect(screen.getByRole('button', { name: 'Override decision' })).toBeDisabled();
  });
});
